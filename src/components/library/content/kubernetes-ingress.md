> **Quick answer:** The ingress controller terminates TLS; the upstream service TLS is separate. Check the controller version, the certificate and the upstream path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Kubernetes ingress. It does not cover data at rest, code signing or QKD. It does not cover service-mesh mTLS, which is a separate data-plane control.

## The two paths

The client connects to the ingress controller. The controller then connects to the upstream Service, which may use plain HTTP, TLS or mTLS. A green ingress result does not prove the upstream hop.

## Check the controller

Inspect the controller image and version:

```bash
kubectl -n ingress-nginx get deploy ingress-nginx-controller -o yaml
kubectl -n ingress-nginx exec deploy/ingress-nginx-controller -- nginx -V
kubectl -n ingress-nginx exec deploy/ingress-nginx-controller -- openssl version -a
```

The controller's linked TLS library and its configuration decide the offered groups. Ingress-nginx, Envoy Gateway and Traefik expose different settings; use the controller's current documentation rather than copying an annotation from another controller.

## Check certificates and upstream TLS

```bash
kubectl get ingress -A
kubectl get certificate -A
kubectl get secret -A --field-selector type=kubernetes.io/tls
```

cert-manager issues and renews certificates; it does not set the key-exchange group. Check the upstream Service and its TLS configuration separately.

## Verify the ingress

From a pod or an external agent:

```bash
openssl s_client -connect ingress.example.com:443 -servername ingress.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify the upstream

From a pod in the cluster:

```bash
kubectl run tls-test --rm -it --image=alpine/openssl -- sh
openssl s_client -connect service.namespace.svc:443 \
  -servername service.namespace.svc -tls1_3 -groups X25519MLKEM768
```

Add the ingress host and, where reachable, the upstream target to `quantum`/`quantumcert`.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Ingress hybrid, upstream hybrid | Both tested hops negotiated the group | Keep the checks recurring |
| Ingress hybrid, upstream classical | Only the client-to-controller hop is protected | Fix the upstream TLS |
| Ingress classical | The controller or its linked library does not offer the group | Check the controller version and config |
| Upstream is plain HTTP | No TLS on the service hop | Add TLS or accept the boundary |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Ingress is green, service is not | Separate TLS connections | Test the upstream |
| Certificate renews but group does not | cert-manager does not set key exchange | Check the controller/library |
| Controller version is new, result is classical | Custom config removed the group | Review the effective config |
| Upstream is unreachable | Agent is outside the cluster network | Use an in-cluster test |

## Automate it

- Use a Command Processor to collect the controller version, linked library and effective config.
- Use an AgentFlow to add ingress and upstream checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- The ingress and upstream are separate results.
- Service-mesh mTLS is a separate control.
- A clean check does not prove every Ingress, host or namespace.

## Sources

- [ingress-nginx documentation](https://kubernetes.github.io/ingress-nginx/)
- [cert-manager documentation](https://cert-manager.io/docs/)
- [Kubernetes TLS secrets](https://kubernetes.io/docs/concepts/configuration/secret/#tls-secrets)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl-s_client/)

## Next

- [Envoy](/library/quantum-secure/envoy/)
- [Nginx](/library/quantum-secure/nginx/)
- [Docker](/library/quantum-secure/docker/)
