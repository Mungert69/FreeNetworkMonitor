> **Quick answer:** Cloudflare can present or validate ML-DSA certificates on the Cloudflare-to-origin hop through Authenticated Origin Pulls and Custom Origin Trust Store. This is private origin authentication, not a public browser certificate. The visitor-to-Cloudflare certificate remains Cloudflare-managed and is a separate TLS connection.

Cloudflare’s edge and origin are two TLS connections. The browser sees Cloudflare’s edge certificate; the origin sees Cloudflare’s TLS client. ML-DSA on the origin hop changes the second connection only.

## What this guide covers

This guide covers ML-DSA on the Cloudflare-to-origin connection: Custom Origin Trust Store (COTS), Authenticated Origin Pulls (AOP), the origin nginx configuration and the checks that prove it. It does not cover the browser-to-Cloudflare certificate, ML-KEM key exchange, data at rest or public WebPKI issuance.

## Two different features

| Feature | Direction | What it proves |
|---|---|---|
| **COTS** — Custom Origin Trust Store | Cloudflare validates the origin server certificate | The origin is the server Cloudflare expects |
| **AOP** — Authenticated Origin Pulls | Cloudflare presents a client certificate to the origin | The caller is Cloudflare, not an arbitrary client |
| Together | Mutual TLS on the origin hop | Both directions use the configured ML-DSA identity |

COTS is about the **origin’s** certificate. AOP is about the **client certificate Cloudflare presents**. They can be used independently or together.

## Prerequisites

- Cloudflare’s current documentation lists ML-DSA support for COTS and AOP; confirm plan and feature availability in your account. COTS may require Advanced Certificate Manager, and AOP’s global scope was not part of the first rollout.
- The origin TLS stack must support ML-DSA. OpenSSL 3.5+ is the practical baseline.
- The origin must negotiate TLS 1.3 for the ML-DSA signature path.
- The SSL/TLS mode must be **Full (strict)** for COTS validation.
- The origin should prefer `X25519MLKEM768` for key exchange if you also want PQ KEX on that hop.

## Build the private ML-DSA identities

Use the private PKI guide for the full commands. The short version:

```bash
openssl genpkey -algorithm ML-DSA-65 -out ca.key
openssl req -x509 -new -key ca.key \
  -subj "/CN=Example ML-DSA Origin Root" \
  -days 3650 -out ca.crt

openssl genpkey -algorithm ML-DSA-65 -out origin.key
openssl req -new -key origin.key \
  -subj "/CN=origin.example.com" \
  -out origin.csr

printf 'subjectAltName=DNS:origin.example.com\n' > origin.ext
openssl x509 -req -in origin.csr \
  -CA ca.crt -CAkey ca.key -CAcreateserial \
  -days 365 -out origin.crt -extfile origin.ext
```

For AOP, generate a **separate client** certificate and key that Cloudflare will present to the origin. Do not reuse the origin server key.

```bash
openssl genpkey -algorithm ML-DSA-65 -out cloudflare-client.key
openssl req -new -key cloudflare-client.key \
  -subj "/CN=cloudflare-origin-pull" \
  -out cloudflare-client.csr
openssl x509 -req -in cloudflare-client.csr \
  -CA ca.crt -CAkey ca.key -CAcreateserial \
  -days 365 -out cloudflare-client.crt
```

## Configure the origin

COTS only — present the ML-DSA origin certificate:

```nginx
server {
    listen 443 ssl;
    server_name origin.example.com;

    ssl_protocols TLSv1.3;
    ssl_certificate     /etc/ssl/mldsa/origin.crt;
    ssl_certificate_key /etc/ssl/mldsa/origin.key;

    ssl_conf_command Groups "X25519MLKEM768:SecP384r1MLKEM1024:secp384r1";
}
```

AOP — also verify Cloudflare’s client certificate:

```nginx
    ssl_client_certificate /etc/ssl/mldsa/cloudflare-client-ca.crt;
    ssl_verify_client on;
```

The client CA file is the CA that signed the certificate Cloudflare presents. Keep the server certificate chain and the client trust chain separate.

## Upload the right material

- **COTS:** upload the ML-DSA **CA** to the Custom Origin Trust Store so Cloudflare trusts origin certificates that chain to it.
- **AOP:** upload the ML-DSA **client certificate and private key** to Cloudflare for the zone or hostname that connects to the origin.
- Keep a copy of the previous classical CA/cert and the previous SSL mode so you can roll back.
- If you upload only ML-DSA roots to COTS, Cloudflare stops trusting the classical roots you removed. That is a deliberate downgrade of the trust set, not a side effect to ignore.

## Test the origin, not the browser

From a host that can reach the origin:

```bash
openssl s_client -connect origin.example.com:443 \
  -servername origin.example.com \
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

For the key-exchange group, Cloudflare’s documentation uses BoringSSL’s `bssl`:

```bash
bssl client -connect origin.example.com:443 -curves X25519MLKEM768
```

Confirm the ECDHE curve is `X25519MLKEM768`. A classical group means the origin did not negotiate the hybrid KEX; check the origin’s group list.

For AOP, the origin must verify Cloudflare’s client certificate. Check the origin log for a successful client-certificate verification and for a failure when the client certificate is absent.

## Test the public edge separately

```bash
openssl s_client -connect www.example.com:443 \
  -servername www.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -text \
  | grep -E 'Signature Algorithm|NIST CURVE|ASN1 OID'
```

This is Cloudflare’s edge certificate, not your origin certificate. It may be ECDSA or RSA and is managed by Cloudflare. Do not use the origin test to claim the browser-to-edge certificate is ML-DSA.

## What can go wrong

- SSL/TLS mode is Full, not Full (strict); COTS does not validate the origin.
- The origin still serves the old certificate after the upload.
- nginx links an older OpenSSL and cannot load the ML-DSA key.
- The origin offers only TLS 1.2; the ML-DSA path needs TLS 1.3.
- The AOP client CA on the origin does not match the certificate Cloudflare presents.
- COTS trusts only the ML-DSA CA, and a classical origin certificate now fails.
- The test hits the edge, not the origin, and measures the wrong certificate.
- Plan or feature availability differs from the documentation.

## Rollback

Keep the previous origin certificate, key, CA and SSL mode. To roll back:

1. Restore the previous origin certificate and key.
2. Restore the previous COTS trust store, or switch back to the previous SSL mode if COTS was the change.
3. Restore or disable the AOP client certificate.
4. Reload nginx and test the origin.
5. Verify the public edge is still serving the expected certificate.

## Limits

- Cloudflare-to-origin only; not the browser-to-edge certificate.
- Private trust, not public WebPKI.
- Authentication, not key exchange.
- Feature and plan availability vary.
- One origin hostname and one test path at a time.
- A successful origin test does not prove every hostname or every zone uses the same policy.

## Next

- [ML-DSA private PKI with OpenSSL 3.5](/library/quantum-secure/openssl-mldsa-pki/)
- [Cloudflare](/library/quantum-secure/cloudflare/)
- [P-384, ML-KEM and ML-DSA are three different properties](/library/quantum-secure/tls-pqc-layers/)
