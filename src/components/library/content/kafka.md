> **Quick answer:** Kafka has multiple listeners and separate client/inter-broker TLS. Check the listener, the trust store and the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Kafka. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check each listener's TLS configuration, the keystore/truststore and the client configuration. The inter-broker listener can differ from the client listener. Test both paths where possible.

## Verify it

Use `openssl s_client` against the broker listener and a client probe with the same trust store. Add the host on `quantum`/`quantumcert` from an agent in the network.

## Failure example

The client listener is hybrid, but the inter-broker listener uses an older configuration. The client check passes and replication traffic is classical. Test both listeners.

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

- [Opensearch](/library/quantum-secure/opensearch/)
- [Java](/library/quantum-secure/java/)
- [Openssl](/library/quantum-secure/openssl/)
