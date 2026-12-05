> **Quick answer:** Shorter certificate lifetimes and PQ migration both depend on inventory and automation. Monitor expiry, chain, hostname and the served certificate.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for certificate lifecycle. It does not cover data at rest, code signing or QKD.

## Fix it

Inventory every public hostname and its owner. Check the certificate trust, expiry, chain and hostname match. Confirm the certificate served by the edge and the origin separately. Do not treat a valid certificate as proof of a PQ key exchange.

## Verify it

Use `https` for trust and expiry, OpenSSL for chain and protocol detail, and `quantumcert` for the certificate property. Alert at 30, 14 and 7 days. Test renewal in staging before production.

## Failure example

A certificate is renewed at the CDN, but the origin still serves the old chain. The public check passes and the origin fails. Inventory both endpoints, not only the hostname your browser uses.

## Automate it

- Use a Command Processor to collect the version, linked TLS library and effective configuration.
- Use an AgentFlow to inventory the host, add the `quantum` and `quantumcert` checks and produce a report.
- Use a Connect to repeat the check and alert on regression.

## Limits

- One target, one port and one agent per check.
- The agent's algorithm set matters.
- Key exchange and certificate signatures are separate.
- No data-at-rest or QKD coverage.
- A clean check does not prove every service or virtual host is configured.

## Next

- [P-384, ML-KEM and ML-DSA are three different properties](/library/quantum-secure/tls-pqc-layers/)
- [ML-DSA private PKI with OpenSSL 3.5](/library/quantum-secure/openssl-mldsa-pki/)
- [Move a Let’s Encrypt certificate to P-384](/library/quantum-secure/p384-letsencrypt/)
- [Openssl](/library/quantum-secure/openssl/)
- [Cloudflare](/library/quantum-secure/cloudflare/)
- [Nginx](/library/quantum-secure/nginx/)
