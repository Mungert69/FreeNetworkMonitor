> **Quick answer:** Redis TLS depends on the build and the TLS configuration. Check the listener, certificate and client library; a network check covers only the tested connection.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Redis. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check `tls-port`, `tls-protocols`, `tls-ciphersuites` and the linked OpenSSL. Redis may not expose a direct group list; the library and build decide. Test the client library your application uses.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the TLS port. For a client path, run a probe with the same Redis client. Add the host on `quantum`/`quantumcert` from an agent that can reach it.

## Failure example

The server is upgraded, but the application's Redis client is old and negotiates a classical group. The listener is fine; the client path is not. Test the client.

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
- [Postgresql](/library/quantum-secure/postgresql/)
- [Openssl](/library/quantum-secure/openssl/)
