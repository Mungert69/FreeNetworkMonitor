> **Quick answer:** The server and client TLS stack decide the group. Check tls_version, the linked OpenSSL and the certificate, then test from the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for MySQL and MariaDB. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check `tls_version`, the TLS cipher configuration and the linked OpenSSL. MySQL/MariaDB may not expose a direct group list; the linked library and its configuration decide. Upgrade the server/client packages and test both ends.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the database port. For a client path, run a TLS probe with the same driver. Add the host on `quantum`/`quantumcert` from an agent that can reach it.

## Failure example

The server is upgraded but the application client is not. The server accepts hybrid clients, but the application still negotiates a classical group. Test the driver, not only the server.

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
- [Openssl](/library/quantum-secure/openssl/)
- [Linux Openssl](/library/quantum-secure/linux-openssl/)
