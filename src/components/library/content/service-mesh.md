> **Quick answer:** mTLS in a mesh is not the same as the ingress TLS. Check the control plane, the data plane and the ingress separately.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for a service mesh. It does not cover data at rest, authorisation policy or QKD. It does not prove every sidecar, workload or ingress.

## Separate the layers

- Ingress TLS: the client-to-ingress connection.
- Data-plane mTLS: workload-to-workload connections.
- Control-plane TLS: proxies to the control plane.

A mesh can enforce mTLS internally while the ingress stays classical, or the reverse.

## Check the mesh version and mTLS

Istio:

```bash
istioctl version
istioctl proxy-config secret <pod>
istioctl authn tls-check <pod>
```

Linkerd:

```bash
linkerd version
linkerd viz edges deployment
```

Record the mesh version and the effective mTLS mode. A green “mTLS enabled” badge does not prove a hybrid group.

## Verify the ingress

```bash
openssl s_client -connect app.example.com:443 -servername app.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the ingress host to `quantum`/`quantumcert`.

## Verify the data plane

Use the mesh diagnostic or a test workload to inspect the negotiated TLS between services. A TLS check of the ingress does not cover sidecar-to-sidecar traffic.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Ingress and data plane hybrid | Both tested layers negotiated the group | Keep the checks recurring |
| Ingress hybrid, data plane classical | Sidecars use another library/config | Fix the data plane |
| Data plane hybrid, ingress classical | Ingress is the blocker | Fix the ingress |
| mTLS enabled but group unknown | Mode is not a group result | Test the TLS details |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Ingress works, internal traffic is classical | Separate layers | Check sidecars |
| mTLS badge is green, group is not | Badge does not show the group | Inspect the TLS details |
| One namespace differs | Per-namespace policy/config | Check each workload |
| Proxy terminates ingress TLS | The proxy is the endpoint | Test the proxy hop |

## Automate it

- Use a Command Processor to collect the mesh version and mTLS configuration.
- Use an AgentFlow to add ingress and data-plane checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- Ingress, data plane and control plane are separate.
- mTLS mode is not a key-exchange result.
- A clean check does not prove every workload or namespace.

## Sources

- [Istio security](https://istio.io/latest/docs/concepts/security/)
- [Linkerd mTLS](https://linkerd.io/2/features/automatic-mtls/)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Kubernetes Ingress](/library/quantum-secure/kubernetes-ingress/)
- [Envoy](/library/quantum-secure/envoy/)
- [OpenSSL](/library/quantum-secure/openssl/)
