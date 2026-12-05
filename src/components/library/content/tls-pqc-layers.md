> **Quick answer:** A P-384 certificate is not post-quantum. ML-KEM protects the session key exchange, ML-DSA protects signatures and authentication, and the certificate curve is a separate classical choice. Test the three properties independently.

Most TLS migration mistakes come from treating “post-quantum” as one switch. It is not. A service can negotiate a PQ key exchange while presenting a classical certificate, or present an ML-DSA certificate while still using a classical key exchange. Both statements can be true at the same time.

## The three properties

| Property | What it protects | Quantum risk | Current options |
|---|---|---|---|
| **Key exchange** | The session key | Harvest-now-decrypt-later | `X25519MLKEM768`, `SecP384r1MLKEM1024`, `SecP256r1MLKEM768` |
| **Certificate signature and key** | Server identity | Forgery if signatures break | RSA, ECDSA P-256/P-384, ML-DSA in private PKI |
| **Symmetric encryption** | The data in the session | Grover reduces margin | AES-256-GCM, ChaCha20-Poly1305 |

A TLS 1.3 connection uses all three. A change to one does not change the others.

## P-384 is classical

P-384 is an elliptic curve with roughly 192-bit classical security. It is a stronger classical option than P-256, and it is useful while you prepare for PQ authentication. It is not quantum-safe.

A P-384 certificate says:

- The server’s public key uses P-384.
- The certificate chain uses ECDSA signatures.
- The key exchange and cipher are whatever the TLS handshake negotiates.

It does not say the key exchange is ML-KEM, and it does not say the certificate signature is ML-DSA.

## ML-KEM is key exchange

ML-KEM is a key-encapsulation mechanism. In TLS 1.3 it appears in hybrid groups such as `X25519MLKEM768`: the session secret combines X25519 and ML-KEM-768. If one component falls, the other still protects the session.

The group is not a certificate. A client can negotiate `X25519MLKEM768` with a classical RSA or ECDSA certificate. That is a valid and common state.

## ML-DSA is authentication

ML-DSA is a signature scheme. It can sign a certificate, an SSH host key, an SSH user key or a code artifact. In TLS it changes the certificate signature and the certificate public key; it does not replace the key exchange.

The first place most teams can use ML-DSA is a **private PKI** where they control the trust anchor. Public WebPKI ML-DSA certificates are not generally available yet.

## Migration order

1. **Key exchange first.** It protects traffic that an attacker can record today and decrypt later. Enable a hybrid group and keep a classical fallback.
2. **Authentication next.** Move certificates, SSH host keys and user keys to ML-DSA where the trust path is controlled. This is a signature migration, not an encryption migration.
3. **Data at rest and code signing later.** These are separate controls with separate inventories.
4. **Public certificate trust last.** It depends on CA/Browser Forum policy, CA issuance and browser trust stores.

## Test each property

### Key exchange

```bash
openssl s_client -connect example.com:443 \
  -servername example.com \
  -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -E 'Negotiated TLS1.3 group|Cipher is'
```

Expected:

```text
Negotiated TLS1.3 group: X25519MLKEM768
```

The product’s `quantum` check records the same property from the selected agent.

### Certificate signature and key

```bash
openssl s_client -connect example.com:443 \
  -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -text \
  | grep -E 'Signature Algorithm|Public Key Algorithm|NIST CURVE|ASN1 OID'
```

Expected for a P-384 certificate:

```text
ASN1 OID: secp384r1
NIST CURVE: P-384
```

Expected for a private ML-DSA certificate:

```text
Signature Algorithm: ML-DSA-65
Public Key Algorithm: ML-DSA-65
```

The product’s `quantumcert` check records the certificate property separately.

### Authentication at the TLS layer

For a private ML-DSA certificate and a client that supports it:

```bash
openssl s_client -connect service.example.com:443 \
  -servername service.example.com \
  -CAfile ca.crt -tls1_3 </dev/null 2>&1 \
  | grep -E 'Peer signature type|Verify return code'
```

Expected:

```text
Peer signature type: mldsa65
Verify return code: 0 (ok)
```

### SSH

SSH is not TLS. Test its key exchange and authentication separately:

```bash
ssh -Q kex | grep -i mlkem
ssh -Q key | grep -i mldsa
ssh -vv user@host 2>&1 | grep -E 'kex: algorithm|kex: host key algorithm'
```

A modern OpenSSH connection can show `mlkem768x25519-sha256` for KEX and `ssh-mldsa44-ed25519` for host or user authentication. Those are two different migrations.

## A practical matrix

| Service | Key exchange | Certificate | Authentication |
|---|---|---|---|
| nginx on OpenSSL 3.5 | `X25519MLKEM768` or `SecP384r1MLKEM1024` | P-384 public cert; ML-DSA private cert | Certificate signature |
| Postfix/Dovecot | Depends on linked OpenSSL and curve settings | P-384 public cert | Certificate signature |
| OpenSSH 10.6p2 | `mlkem768x25519-sha256` | Not an X.509 certificate | `ssh-mldsa44-ed25519` host/user key |
| Cloudflare origin | `X25519MLKEM768` if the origin offers it | ML-DSA possible on the origin hop | COTS/AOP |
| Public browser edge | Often hybrid ML-KEM | Cloudflare-managed, usually classical | Cloudflare/CA |

## Common confusions

- **“We have a P-384 certificate, so we are post-quantum.”** No. P-384 is a stronger classical curve.
- **“We negotiated ML-KEM, so the certificate is PQ.”** No. Key exchange and certificate signatures are separate.
- **“We have an ML-DSA certificate, so the session is PQ.”** The authentication is PQ; the key exchange may still be classical.
- **“The public CA will issue ML-DSA when we ask.”** Not yet. Use private PKI for ML-DSA today.
- **“SSH ML-DSA and TLS ML-DSA are the same key.”** They are different protocols and formats, even when both use ML-DSA.
- **“Hybrid means the PQ part is optional.”** A hybrid group combines both; the connection keeps the strongest shared component, and a classical fallback is a separate group.

## What not to claim

Say: “The tested connection negotiated `X25519MLKEM768` from the EU agent on this date.”

Say: “The certificate served on this host uses ECDSA P-384.”

Do not say: “The service is quantum-safe.” One check covers one connection and one property. It does not prove every host, client, cipher, certificate or data store.

## What to do next

- If the key exchange is classical, start with the per-system KEX guide.
- If the certificate is the concern, separate public trust from private PKI.
- If authentication is the concern, use ML-DSA where you control the trust anchor.
- If the data is already recorded, remember that KEX migration protects future sessions; it cannot re-protect ciphertext already captured.

## Next

- [OpenSSL](/library/quantum-secure/openssl/)
- [Certificate lifecycle](/library/quantum-secure/certificates/)
- [Move a Let’s Encrypt certificate to P-384](/library/quantum-secure/p384-letsencrypt/)
- [ML-DSA private PKI with OpenSSL 3.5](/library/quantum-secure/openssl-mldsa-pki/)
