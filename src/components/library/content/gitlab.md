> **Quick answer:** GitLab's external URL and container registry can use different certificates. Check both endpoints and the reverse proxy in front of them.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for GitLab. It does not cover data at rest, code signing, runner security or QKD. It does not prove every GitLab service.

## Check the configuration

```bash
grep -E 'external_url|registry_external_url|nginx\[' /etc/gitlab/gitlab.rb
gitlab-ctl status
```

The main URL and registry URL can be different hostnames with different certificates. A reverse proxy may terminate TLS before GitLab. Test the hostnames clients use.

## Verify the main URL

```bash
openssl s_client -connect gitlab.example.com:443 -servername gitlab.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify the registry

```bash
openssl s_client -connect registry.example.com:443 -servername registry.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add both hosts to `quantum`/`quantumcert`. If a proxy terminates TLS, test the proxy and the backend separately.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Main and registry hybrid | Both tested hostnames negotiated the group | Keep the checks recurring |
| Main hybrid, registry classical | Separate endpoint/certificate | Fix the registry |
| Proxy hybrid, backend classical | Separate hop | Test/fix the backend |
| Trust failure | Certificate/hostname | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Main works, registry does not | Separate URL/certificate | Check registry config |
| Browser works, CLI does not | Different trust store | Check the CLI CA |
| Proxy terminates TLS | The proxy is the endpoint | Test the proxy hop |
| Certificate expired | Renewal failed | Check the certificate lifecycle |

## Automate it

- Use a Command Processor to collect the GitLab version and TLS config.
- Use an AgentFlow to add main and registry checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Main URL, registry and backend are separate.
- Proxy and GitLab TLS are separate.
- A clean check does not prove every GitLab service.

## Sources

- [GitLab TLS](https://docs.gitlab.com/omnibus/settings/ssl/)
- [GitLab registry](https://docs.gitlab.com/ee/administration/packages/container_registry.html)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Docker](/library/quantum-secure/docker/)
- [Kubernetes Ingress](/library/quantum-secure/kubernetes-ingress/)
- [Certificates](/library/quantum-secure/certificates/)
