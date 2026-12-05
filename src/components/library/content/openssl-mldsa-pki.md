> **Quick answer:** OpenSSL 3.5 can generate ML-DSA-44, ML-DSA-65 and ML-DSA-87 keys and certificates. Use it for private PKI, internal mTLS or controlled origins, not as a drop-in public web certificate: public CAs do not issue ML-DSA WebPKI certificates yet, and browser trust is limited to private or enterprise roots.

This guide builds a small ML-DSA certificate authority and leaf, verifies the chain, and completes a TLS 1.3 handshake. It is the authentication half of a private post-quantum deployment; key exchange is separate.

## What this guide covers

This guide covers ML-DSA certificate generation and TLS 1.3 server authentication with OpenSSL 3.5+. It does not cover public WebPKI issuance, ACME, ML-KEM key exchange, data at rest or code signing.

ML-DSA is a signature algorithm. It does not replace ML-KEM, and it does not encrypt the session.

## Check OpenSSL support

```bash
openssl version
openssl list -signature-algorithms | grep -i mldsa
```

Expected names:

```text
ML-DSA-44
ML-DSA-65
ML-DSA-87
```

OpenSSL 3.5.9 on Debian 13 has the default provider implementation. An older OpenSSL 3.0 or 3.2 build will not have these names.

## Build a private ML-DSA CA

```bash
mkdir -p /etc/ssl/mldsa
cd /etc/ssl/mldsa

openssl genpkey -algorithm ML-DSA-65 -out ca.key
openssl req -x509 -new -key ca.key \
  -subj "/CN=Example ML-DSA Root" \
  -days 3650 -out ca.crt
```

`ML-DSA-65` is a practical default. `ML-DSA-44` is smaller and faster; `ML-DSA-87` is the largest. Pick the level your policy requires, not the largest number by habit.

Restrict the CA key:

```bash
chmod 600 ca.key
```

## Issue a leaf certificate

```bash
openssl genpkey -algorithm ML-DSA-65 -out leaf.key
openssl req -new -key leaf.key \
  -subj "/CN=service.example.com" \
  -out leaf.csr

printf 'subjectAltName=DNS:service.example.com\n' > leaf.ext

openssl x509 -req -in leaf.csr \
  -CA ca.crt -CAkey ca.key -CAcreateserial \
  -days 365 -out leaf.crt -extfile leaf.ext
```

Verify the chain:

```bash
openssl verify -CAfile ca.crt leaf.crt
```

Expected:

```text
leaf.crt: OK
```

Check the algorithms:

```bash
openssl x509 -in leaf.crt -noout -text \
  | grep -E 'Public Key Algorithm|Signature Algorithm|NIST CURVE|ASN1 OID'
```

Expected:

```text
Signature Algorithm: ML-DSA-65
Public Key Algorithm: ML-DSA-65
```

## Test a TLS 1.3 handshake

Start a temporary server:

```bash
openssl s_server \
  -accept 127.0.0.1:9443 \
  -cert leaf.crt \
  -key leaf.key \
  -tls1_3
```

From another terminal:

```bash
openssl s_client \
  -connect 127.0.0.1:9443 \
  -servername service.example.com \
  -CAfile ca.crt \
  -tls1_3 </dev/null 2>&1 \
  | grep -E 'Peer signature type|Verify return code|Cipher is|Protocol'
```

Expected:

```text
Peer signature type: mldsa65
Verify return code: 0 (ok)
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
```

That output proves the **certificate signature** is ML-DSA. The key-exchange group is a separate result; check it with `-groups X25519MLKEM768` if you want both properties.

## Use it with nginx

The nginx build must link OpenSSL 3.5+.

```nginx
server {
    listen 443 ssl;
    server_name service.example.com;

    ssl_protocols TLSv1.3;
    ssl_certificate     /etc/ssl/mldsa/leaf.crt;
    ssl_certificate_key /etc/ssl/mldsa/leaf.key;

    # Keep the hybrid KEX available too
    ssl_conf_command Groups "X25519MLKEM768:SecP384r1MLKEM1024:secp384r1";
}
```

If the chain includes an intermediate, put the leaf first in `ssl_certificate` and the issuers after it. Test with `nginx -t` and reload.

## Distribute the trust anchor

A private ML-DSA CA is only useful where the client trusts it.

Linux:

```bash
sudo cp ca.crt /usr/local/share/ca-certificates/example-mldsa-root.crt
sudo update-ca-certificates
```

Java:

```bash
keytool -importcert -noprompt \
  -alias example-mldsa-root \
  -file ca.crt \
  -keystore "$JAVA_HOME/lib/security/cacerts"
```

Applications with their own trust store need the CA added there. Browsers generally require an enterprise/private trust configuration; do not assume a normal public trust store will accept an ML-DSA root.

## Public versus private trust

As of December 2026:

- Let’s Encrypt issues **P-256 and P-384 ECDSA** and **RSA 2048/3072/4096** end-entity certificates.
- Let’s Encrypt’s ML-DSA/Merkle Tree Certificate work targets **early February 2027**, with no guaranteed date.
- The CA/Browser Forum has not approved ML-DSA for publicly trusted TLS certificates.
- Chrome’s ML-DSA support is aimed at **private PKI/user-added roots**, not the public WebPKI.

So an ML-DSA certificate is a private/controlled trust deployment today. A browser padlock on the public web still depends on a classical public certificate.

## Cloudflare origin authentication

Cloudflare supports ML-DSA on the **edge-to-origin** hop through Custom Origin Trust Store and Authenticated Origin Pulls. That does not make the browser-to-edge certificate ML-DSA. See [Cloudflare ML-DSA origin authentication](/library/quantum-secure/cloudflare-mldsa-origin/).

## What can go wrong

- The client does not advertise ML-DSA signature algorithms; the handshake fails or falls back to a classical certificate.
- The server offers only TLS 1.2; ML-DSA certificate authentication is a TLS 1.3 path in this setup.
- The client trust store does not contain the private ML-DSA CA.
- The leaf is missing the correct SAN or the chain order is wrong.
- nginx links an older OpenSSL than the shell `openssl`.
- The certificate is ML-DSA but the key exchange is classical; that is expected, not a failure.
- The certificate is larger than a classical one; allow for the handshake size and any middlebox limits.

## Rollback

Keep the previous ECDSA or RSA certificate and key. To roll back, restore the old `ssl_certificate` and `ssl_certificate_key` paths, run `nginx -t`, reload, and test the previous chain. Do not delete the private CA until every client trust store has been updated.

## Limits

- Private PKI only; not public WebPKI.
- One certificate chain and one client trust path per test.
- ML-DSA is authentication, not key exchange.
- The test does not cover data at rest, code signing or firmware validation.
- A successful local handshake is not proof that every client trusts the CA.

## Next

- [Cloudflare ML-DSA origin authentication](/library/quantum-secure/cloudflare-mldsa-origin/)
- [P-384, ML-KEM and ML-DSA are three different properties](/library/quantum-secure/tls-pqc-layers/)
- [Move a Let’s Encrypt certificate to P-384](/library/quantum-secure/p384-letsencrypt/)
