> **Quick answer:** The ingress controller terminates TLS; the upstream service TLS is separate. Check the controller version, the certificate and the upstream path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Kubernetes ingress. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the ingress controller version and TLS configuration, the certificate and the upstream service TLS. Ingress-nginx, Envoy Gateway and Traefik have different group settings. cert-manager handles certificates, not the key-exchange group.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the ingress hostname and the upstream service if reachable. Add the host on `quantum`/`quantumcert` from an agent in the cluster or network.

## Failure example

The ingress is hybrid, but the upstream service uses a classical sidecar. The public check is green and the service-to-service hop is not. Test the upstream separately.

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

- [Envoy](/library/quantum-secure/envoy/)
- [Nginx](/library/quantum-secure/nginx/)
- [Docker](/library/quantum-secure/docker/)
