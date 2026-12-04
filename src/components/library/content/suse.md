> **Quick answer:** Check the SUSE crypto policy, the OpenSSL package and the service linkage before adding a hybrid group.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for SUSE Linux. It does not cover data at rest, code signing or QKD.

## Fix it

Check the installed OpenSSL package, the active crypto policy and the service's linked library. The policy and the package version both affect what the service can negotiate. Keep a rollback of the prior policy and service config.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the service. Add the host on `quantum`/`quantumcert` from an agent that can reach it. Record the package and policy.

## Failure example

An upgrade changes the OpenSSL package but not the running service. A restart or reload is required before the new library is loaded. The test stays classical until the process is restarted.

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
