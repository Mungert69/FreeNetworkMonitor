> **Quick answer:** S3-compatible endpoints use TLS, but the data-at-rest encryption is a separate control. Check the endpoint certificate and state the boundary.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Object storage. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the object-storage endpoint TLS, the certificate and the client SDK. Data-at-rest encryption and key management are separate from the TLS session. A bucket policy or KMS key is not covered by a TLS check.

## Verify it

Use `openssl s_client` against the endpoint and add the host on `quantum`/`quantumcert` from an agent that can reach it. Record the endpoint and region.

## Failure example

The endpoint is hybrid, but the bucket uses provider-managed encryption with no PQ plan. The TLS result is green and the data-at-rest control is separate. Do not conflate them.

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

- [Aws](/library/quantum-secure/aws/)
- [Azure](/library/quantum-secure/azure/)
- [Certificates](/library/quantum-secure/certificates/)
