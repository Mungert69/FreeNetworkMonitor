> **Quick answer:** MongoDB TLS covers client and replica traffic. Check the TLS mode, certificate chain and the OpenSSL build, then test both paths.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for MongoDB. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check `net.tls.mode`, the certificate/key files and the linked OpenSSL. Replica-set and client connections can use different settings. Do not assume a client TLS test covers the replica path.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the mongod listener. For a replica path, test from another member. Add the host on `quantum`/`quantumcert` from an agent that can reach it.

## Failure example

A client connection is hybrid, but the replica link was configured before the upgrade and still uses a classical group. Test both paths; the client result does not cover replication.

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

- [Postgresql](/library/quantum-secure/postgresql/)
- [Redis](/library/quantum-secure/redis/)
- [Openssl](/library/quantum-secure/openssl/)
