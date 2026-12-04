> **Quick answer:** GitHub-hosted runners and OIDC endpoints are outside your TLS control. Secure the self-hosted runner egress and the services your jobs call.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for GitHub Actions. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the self-hosted runner version, its egress proxy and the services your jobs call. GitHub-hosted infrastructure is managed by GitHub. OIDC token endpoints are external dependencies; test the services you own.

## Verify it

Use `openssl s_client` against the services your jobs call and the self-hosted runner endpoint. Add those hosts on `quantum`/`quantumcert` from an agent in the runner network.

## Failure example

The workflow calls an internal HTTPS service with an old library. The GitHub-hosted runner is fine; the internal service is classical. Test the service, not the runner platform.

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

- [Gitlab](/library/quantum-secure/gitlab/)
- [Docker](/library/quantum-secure/docker/)
- [Openssl](/library/quantum-secure/openssl/)
