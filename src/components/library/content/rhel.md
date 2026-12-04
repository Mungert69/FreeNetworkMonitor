> **Quick answer:** The system crypto policy can remove groups even when OpenSSL supports them. Check the policy, the linked library and the effective service config.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for RHEL, Rocky and Alma. It does not cover data at rest, code signing or QKD.

## Fix it

Check `update-crypto-policies --show` and the OpenSSL package. The policy can restrict groups or protocols. Then check the service linkage and its TLS configuration. Do not change the system policy just to make one test pass.

## Verify it

Run `openssl s_client` from a 3.5+ client and inspect the negotiated group. Add the host on `quantum`/`quantumcert` from an agent on the same network. Record the crypto policy with the result.

## Failure example

The library supports the group, but the active crypto policy removes it. The service stays classical until the policy or the service configuration is adjusted. Record the policy before changing it.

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

- [Linux Openssl](/library/quantum-secure/linux-openssl/)
- [Nginx](/library/quantum-secure/nginx/)
- [Apache](/library/quantum-secure/apache/)
