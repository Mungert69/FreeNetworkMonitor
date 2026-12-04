> **Quick answer:** Find the OpenSSL package and the service that links it, then verify the negotiated group from an agent on the same network.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Debian and Ubuntu. It does not cover data at rest, code signing or QKD.

## Fix it

Check `openssl version -a`, the `libssl` package and the service linkage with `ldd` or the process maps. A 3.5 shell binary does not prove the daemon uses it. Check the service configuration for a group list that omits the hybrid group.

## Verify it

Run `openssl s_client -groups X25519MLKEM768` against the service. Then add the host on `quantum` and `quantumcert` from an agent that can reach it. Record the package version and the agent.

## Failure example

The host has OpenSSL 3.5, but nginx is pinned to an older library from a third-party repository. The shell test passes and the service stays classical. Checking `ldd` exposes the mismatch.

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
