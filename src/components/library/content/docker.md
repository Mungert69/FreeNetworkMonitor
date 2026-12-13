> **Quick answer:** Docker daemon TLS, registry TLS and container TLS are separate. Check each endpoint and the OpenSSL inside the container, not only the host.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Docker. It does not cover data at rest, code signing or QKD. It does not cover Kubernetes ingress or service-mesh mTLS.

## Three separate TLS surfaces

1. The Docker daemon API, usually on port 2376 when TLS is enabled.
2. The registry endpoint, usually on port 443.
3. The application inside the container, which may bundle its own OpenSSL.

The host's OpenSSL version is not the container's OpenSSL version.

## Check the daemon

```bash
docker version
docker info
```

Inspect `/etc/docker/daemon.json` for `tls`, `tlscacert`, `tlscert` and `tlskey`. The daemon uses Go's TLS stack, not the host OpenSSL. The host `openssl version` is not evidence for the daemon.

## Check the registry

```bash
openssl s_client -connect registry.example.com:443 \
  -servername registry.example.com -tls1_3 -groups X25519MLKEM768 \
  </dev/null 2>/dev/null | grep -i "Negotiated TLS1.3 group"
```

If a registry proxy or mirror terminates TLS, test the endpoint clients actually use.

## Check the container

```bash
docker exec -it <container> openssl version -a
docker exec -it <container> sh -c 'ldd $(command -v <binary>) | grep -i ssl'
docker run --rm <image> openssl version -a
```

If the container has no shell, use an ephemeral debug container or inspect the image layers. Check the application endpoint from both the host and the container network.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Host and container both hybrid | The tested endpoints negotiated the group | Keep the checks recurring |
| Host hybrid, container classical | The image bundles an older TLS library | Rebuild with a current base |
| Registry hybrid, app classical | Registry and application TLS are separate | Check the app image/config |
| Daemon result is classical | The daemon's Go TLS or config does not offer the group | Check Docker/Go version and config |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Host is upgraded, container is not | Image bundles its own OpenSSL | Rebuild the image |
| Registry is green, app is not | Different TLS endpoints | Test the app endpoint |
| `openssl` is missing in the container | Minimal image | Use a debug container or inspect the image |
| Proxy terminates TLS | The proxy is the real endpoint | Test the proxy and the backend separately |

## Automate it

- Use a Command Processor to collect the daemon, registry and container versions.
- Use an AgentFlow to add the public and internal checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- The daemon, registry and container are separate results.
- The agent's algorithm set matters.
- A clean check does not prove every image, network or published port.

## Sources

- [Docker daemon TLS](https://docs.docker.com/engine/security/protect-access/)
- [Docker registry documentation](https://docs.docker.com/registry/)
- [Go crypto/tls](https://pkg.go.dev/crypto/tls)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Kubernetes Ingress](/library/quantum-secure/kubernetes-ingress/)
- [Linux OpenSSL](/library/quantum-secure/linux-openssl/)
- [OpenSSL](/library/quantum-secure/openssl/)
