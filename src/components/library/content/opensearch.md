> **Quick answer:** The HTTP and transport layers can use different TLS settings. Check both, the certificate chain and the JVM trust store.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for OpenSearch and Elasticsearch. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the HTTP and transport TLS settings, the certificate chain and the JVM trust store. A node can use one configuration for the REST layer and another for inter-node traffic. The JVM version and security policy also matter.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the HTTP port and, if reachable, the transport port. Add the host on `quantum`/`quantumcert` from an agent that can reach each endpoint.

## Failure example

The REST layer is hybrid, but the transport layer still uses a classical group. The cluster appears healthy and inter-node traffic is not covered. Test both layers.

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

- [Mongodb](/library/quantum-secure/mongodb/)
- [Java](/library/quantum-secure/java/)
- [Openssl](/library/quantum-secure/openssl/)
