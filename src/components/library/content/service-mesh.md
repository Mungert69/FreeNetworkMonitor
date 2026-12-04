> **Quick answer:** mTLS in a mesh is not the same as the ingress TLS. Check the control plane, the data plane and the ingress separately.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Service mesh. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the mesh version, the control-plane TLS, the data-plane mTLS and the ingress. A mesh can enforce mTLS internally while the ingress stays classical, or the reverse. Test each layer you rely on.

## Verify it

Use `openssl s_client` against the ingress and a mesh diagnostic for the data-plane identity. Add the ingress host on `quantum`/`quantumcert`.

## Failure example

The ingress is hybrid, but the data-plane sidecars use an older library. The external check is green and internal traffic is classical. Test the data plane separately.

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
- [Envoy](/library/quantum-secure/envoy/)
- [Openssl](/library/quantum-secure/openssl/)
