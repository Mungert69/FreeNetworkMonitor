> **Quick answer:** Keycloak's HTTPS endpoint runs on the JVM. Check the realm TLS settings, the JVM trust store and the reverse proxy in front of it.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Keycloak. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the Keycloak version, the HTTPS configuration, the JVM trust store and any reverse proxy. The proxy may terminate TLS before Keycloak. Test the public endpoint and the backend separately.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the public hostname and the Keycloak backend. Add the host on `quantum`/`quantumcert` from an agent that can reach it.

## Failure example

The proxy is hybrid, but the Keycloak backend uses an older JVM. The public check is green and the backend is classical. Test the hop that matters to your architecture.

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

- [Java](/library/quantum-secure/java/)
- [Ad Ldap](/library/quantum-secure/ad-ldap/)
- [Openssl](/library/quantum-secure/openssl/)
