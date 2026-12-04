> **Quick answer:** GitLab's external URL and container registry can use different certificates. Check both endpoints and the reverse proxy in front of them.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for GitLab. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the GitLab external URL, the registry URL, the certificate files and the reverse proxy. The proxy may terminate TLS before GitLab. Test both hostnames and the backend if relevant.

## Verify it

Use `openssl s_client` against the GitLab and registry hostnames. Add the hosts on `quantum`/`quantumcert` from an agent that can reach them. Record the proxy and backend.

## Failure example

The main GitLab URL is hybrid, but the registry uses a separate old certificate and TLS configuration. The primary check is green and the registry is not. Test each hostname.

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

- [Docker](/library/quantum-secure/docker/)
- [Kubernetes Ingress](/library/quantum-secure/kubernetes-ingress/)
- [Certificates](/library/quantum-secure/certificates/)
