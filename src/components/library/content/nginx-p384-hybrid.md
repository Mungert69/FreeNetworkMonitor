> **Quick answer:** Set the TLS group list at the `http` level so every nginx HTTPS server inherits it, keep `X25519MLKEM768` first for compatibility, and put `SecP384r1MLKEM1024` ahead of `SecP256r1MLKEM768`. The certificate curve and the key-exchange group are separate; a P-384 certificate does not select a P-384 group.

nginx passes the group list to its linked OpenSSL. On OpenSSL 3.5 the available hybrid groups are `SecP256r1MLKEM768`, `X25519MLKEM768` and `SecP384r1MLKEM1024`. There is no standard `SecP384r1MLKEM768` in this build.

## What this guide covers

This guide covers nginx TLS group ordering and P-384 certificate compatibility. It does not cover certificate issuance; use the Let’s Encrypt P-384 guide for that. It does not cover data at rest, code signing or QKD.

## Certificate versus key exchange

| Property | Set by | Does P-384 affect it? |
|---|---|---|
| Certificate signature and key | The certificate | Yes, the leaf uses P-384 |
| TLS 1.3 key exchange | `ssl_conf_command Groups` | No, independent |
| Symmetric encryption | TLS cipher suite | No |

A client can negotiate `X25519MLKEM768` while the server presents a P-384 certificate. That is normal. The group protects the session secret; the certificate proves the server identity.

## Check the build and supported groups

```bash
nginx -V 2>&1 | tr ' ' '\n' | grep -i openssl
ldd "$(command -v nginx)" | grep -E 'ssl|crypto'
openssl version
openssl list -tls-groups | tr ':' '\n' | grep -iE 'mlkem|secp|x25519'
```

You want a hybrid group list such as:

```text
SecP256r1MLKEM768
X25519MLKEM768
SecP384r1MLKEM1024
```

If nginx links an OpenSSL older than 3.5, the group names will not be available. Upgrade the library and the nginx package together.

## Set the order at the http level

Use one directive in the `http` block so every HTTPS server inherits it:

```nginx
http {
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    ssl_conf_command Groups
      "X25519MLKEM768:SecP384r1MLKEM1024:SecP256r1MLKEM768:mlkem512:mlkem768:mlkem1024:X25519:X448:secp256r1:secp384r1";
}
```

The order expresses the server preference:

1. `X25519MLKEM768` — the most widely deployed PQ hybrid.
2. `SecP384r1MLKEM1024` — P-384 classical component plus ML-KEM-1024.
3. `SecP256r1MLKEM768` — P-256 plus ML-KEM-768.
4. Pure ML-KEM and classical fallbacks.

The `stream` block needs its own directive because it does not inherit the `http` group list:

```nginx
stream {
    ssl_protocols TLSv1.3 TLSv1.2;
    ssl_conf_command Groups
      "X25519MLKEM768:SecP384r1MLKEM1024:SecP256r1MLKEM768:mlkem512:mlkem768:mlkem1024:X25519:X448:secp256r1:secp384r1";
}
```

Per-server `ssl_conf_command Groups` lines override the `http` value. Audit them with:

```bash
sudo nginx -T | grep -nE 'ssl_conf_command Groups|server_name|listen 443'
```

A server block without a Groups directive inherits the `http` value. Before the `http` directive was added, the apex/default block used OpenSSL’s default groups, which did not include `SecP384r1MLKEM1024` in the tested build.

## Why not P-384 with ML-KEM-768?

OpenSSL 3.5.9 exposes:

```text
SecP256r1MLKEM768
X25519MLKEM768
SecP384r1MLKEM1024
```

There is no `SecP384r1MLKEM768`. The Open Quantum Safe provider in some client stacks exposes `p384_mlkem768` with a private/experimental codepoint, but nginx uses the system OpenSSL provider. Do not add an unknown name to `ssl_conf_command Groups`; nginx will fail its configuration test or the listener will not offer it.

The closest standard option is `SecP384r1MLKEM1024`. It gives a P-384 classical component and ML-KEM-1024.

## Keep or remove the P-256 fallback

`secp256r1` and `SecP256r1MLKEM768` are fallbacks, not the default. Modern clients negotiate `X25519MLKEM768` first.

Keep them if you need compatibility with clients that do not support X25519 or P-384. Remove them only if a policy requires no P-256 at all, and test the client base first. Removing the fallback does not make the certificate more post-quantum.

## Verify every listener

Default negotiation:

```bash
openssl s_client -connect 127.0.0.1:443 \
  -servername example.com </dev/null 2>/dev/null \
  | grep -E 'Negotiated TLS1.3 group|Cipher is|Protocol'
```

Expected default:

```text
Negotiated TLS1.3 group: X25519MLKEM768
```

Force the P-384 hybrid:

```bash
openssl s_client -connect 127.0.0.1:443 \
  -servername example.com \
  -groups SecP384r1MLKEM1024 </dev/null 2>/dev/null \
  | grep -E 'Negotiated TLS1.3 group|Cipher is|alert|error'
```

Expected:

```text
Negotiated TLS1.3 group: SecP384r1MLKEM1024
```

Repeat for each TLS listener, including stream ports such as 8883, 55671 and 55672. A certificate check on 443 does not prove the stream block.

## Certificate check

```bash
openssl s_client -connect 127.0.0.1:443 \
  -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -text \
  | grep -E 'NIST CURVE|ASN1 OID'
```

Expected for a P-384 leaf:

```text
ASN1 OID: secp384r1
NIST CURVE: P-384
```

## What can go wrong

- A server block sets its own `ssl_conf_command Groups` and omits the P-384 hybrid.
- The `http` block has no Groups directive and the default OpenSSL list does not include the group you expect.
- nginx links an older OpenSSL inside a container even though the host shell is 3.5.
- The CDN terminates TLS, so testing the public hostname measures the edge, not the origin.
- A client offering only P-256 falls back to the P-256 hybrid or classical group.
- An unknown group name makes `nginx -t` fail; do not add `SecP384r1MLKEM768`.

## Rollback

Back up the nginx files before editing:

```bash
sudo cp -a /etc/nginx/nginx.conf /root/nginx.conf.bak-$(date +%F)
sudo cp -a /etc/nginx/conf.d /root/nginx-conf.d.bak-$(date +%F)
```

Restore the previous group list, then:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

Verify the previous default group is back before closing the change.

## Limits

- Server preference cannot force a group the client does not offer.
- One connection and one listener per test.
- The negotiated group is evidence for that client and that path.
- A P-384 certificate is classical; it is not post-quantum.
- A clean group check does not prove every virtual host or backend is configured the same way.

## Next

- [nginx](/library/quantum-secure/nginx/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Move a Let’s Encrypt certificate to P-384](/library/quantum-secure/p384-letsencrypt/)
