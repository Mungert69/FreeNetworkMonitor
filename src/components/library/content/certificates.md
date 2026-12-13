> **Quick answer:** Shorter certificate lifetimes and PQ migration both depend on inventory and automation. Monitor expiry, chain, hostname and the served certificate.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for the certificate lifecycle. It does not cover data at rest, code signing or QKD. A valid certificate is not proof of a post-quantum key exchange.

## Inventory every endpoint

Record each public hostname, owner, certificate, CA, expiry and the edge/origin split. Include internal CAs and private trust stores. A browser check covers only the hostname you opened.

## Check the served certificate

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates
```

Check trust, expiry, chain and hostname. Repeat for the origin if the edge and origin are separate.

## Check the key exchange

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

A P-384 certificate is a stronger classical curve, not a post-quantum algorithm. A hybrid group is separate from the certificate signature.

## Automate renewal and alerts

Alert at 30, 14 and 7 days. Test renewal in staging. Use ACME or your CA’s automation, and confirm the served chain from an external agent after renewal.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Trusted, valid chain, hybrid group | The tested endpoint meets both properties | Keep the checks recurring |
| Trusted, valid chain, classical group | Certificate is fine; key exchange is not | Fix the TLS group |
| Expiring soon | Renewal is due | Automate/renew |
| Chain/hostname mismatch | Trust problem | Fix the certificate |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| CDN renewed, origin did not | Separate certificates | Check both endpoints |
| Certificate valid, group classical | Separate properties | Test the group |
| Renewal fails | ACME/CA issue | Check the renewal log |
| Old chain served | Deploy hook did not reload | Reload the service |

## Automate it

- Use a Command Processor to collect the certificate and served chain.
- Use an AgentFlow to inventory hostnames and expiry dates.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Certificate and key exchange are separate.
- Edge and origin can use different certificates.
- A clean check does not prove every hostname or private CA.

## Sources

- [CA/Browser Forum ballots](https://cabforum.org/working-groups/server/baseline-requirements/)
- [Let’s Encrypt documentation](https://letsencrypt.org/docs/)
- [OpenSSL x509](https://docs.openssl.org/master/man1/openssl-x509/)

## Next

- [P-384, ML-KEM and ML-DSA are three different properties](/library/quantum-secure/tls-pqc-layers/)
- [ML-DSA private PKI with OpenSSL 3.5](/library/quantum-secure/openssl-mldsa-pki/)
- [Move a Let’s Encrypt certificate to P-384](/library/quantum-secure/p384-letsencrypt/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Cloudflare](/library/quantum-secure/cloudflare/)
- [Nginx](/library/quantum-secure/nginx/)
