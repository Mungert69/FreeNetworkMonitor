> **Quick answer:** Code signing uses signatures, not a TLS key exchange. Inventory the signing keys and trust stores; a TLS check does not cover artifact signatures.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Code signing. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Inventory the signing keys, algorithms and trust stores. Code signing uses ML-DSA or SLH-DSA in the PQ target, not a TLS group. A TLS check does not validate an artifact signature. Treat signing as a separate migration workstream.

## Verify it

Use the signing tool to verify the artifact and the trust store. Use `quantumcert` only for TLS certificates, not code-signing certificates. Record the signer and the artifact hash.

## Failure example

A team treats a hybrid TLS check as proof that a signed installer is PQ-ready. It is not. The TLS session and the artifact signature are separate. Test the signature with the signing tool.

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

- [Certificates](/library/quantum-secure/certificates/)
- [Openssl](/library/quantum-secure/openssl/)
- [Evidence](/library/quantum-secure/evidence/)
