> **Quick answer:** Docker daemon TLS, registry TLS and container TLS are separate. Check each endpoint and the OpenSSL inside the container, not only the host.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Docker. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the Docker daemon TLS configuration, the registry endpoint and the TLS library inside the container. The host's OpenSSL is not the container's OpenSSL. A registry proxy can terminate TLS before the registry.

## Verify it

Use `openssl s_client` against the daemon/registry endpoints and `docker exec` to check the container's OpenSSL. Add the host on `quantum`/`quantumcert` from an agent that can reach it.

## Failure example

The host is upgraded, but the application container bundles an older OpenSSL. The host check passes and the container stays classical. Rebuild the image with the current base.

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

- [Kubernetes Ingress](/library/quantum-secure/kubernetes-ingress/)
- [Linux Openssl](/library/quantum-secure/linux-openssl/)
- [Openssl](/library/quantum-secure/openssl/)
