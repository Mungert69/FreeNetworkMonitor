> **Quick answer:** GitHub-hosted runners and OIDC endpoints are outside your TLS control. Secure the self-hosted runner egress and the services your jobs call.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for GitHub Actions. It does not cover data at rest, code signing or QKD. It does not prove GitHub-hosted infrastructure.

## Separate the layers

- GitHub-hosted runners and GitHub OIDC endpoints are managed by GitHub.
- A self-hosted runner and its egress proxy are yours.
- The services your jobs call are yours.

Test the services you own, not the GitHub platform.

## Check a self-hosted runner

```bash
./run.sh --version
openssl version -a
env | grep -i proxy
```

Record the runner version, OS, egress proxy and the TLS library. A runner can use a proxy that terminates or inspects TLS; test the actual path.

## Verify a service your job calls

```bash
openssl s_client -connect internal.example.com:443 -servername internal.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the service to `quantum`/`quantumcert` from an agent in the runner network. For OIDC, record that the endpoint is external and outside your control.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Self-hosted runner and service hybrid | The tested path negotiated the group | Keep the checks recurring |
| Service classical | The internal service is the blocker | Fix the service |
| Runner proxy intercepts TLS | The proxy is the endpoint | Test the proxy path |
| GitHub endpoint changes | External dependency | Record and monitor |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Workflow works locally, not in CI | Runner network/proxy | Check the runner path |
| Internal service is classical | Service TLS config | Fix the service |
| OIDC works but service does not | Different endpoints | Test the service |
| Proxy certificate error | Custom CA | Add the CA to the runner |

## Automate it

- Use a Command Processor to collect the runner version and egress configuration.
- Use an AgentFlow to add internal service checks and produce a report.
- Use a Connect to repeat the service checks and alert on regression.

## Limits

- GitHub-hosted infrastructure is external.
- Runner and service TLS are separate.
- OIDC endpoints are external dependencies.
- A clean check does not prove every workflow or service.

## Sources

- [GitHub Actions runner](https://docs.github.com/actions/hosting-your-own-runners)
- [GitHub OIDC](https://docs.github.com/actions/deployment/security-hardening-your-deployments/about-security-hardening-with-openid-connect)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [GitLab](/library/quantum-secure/gitlab/)
- [Docker](/library/quantum-secure/docker/)
- [OpenSSL](/library/quantum-secure/openssl/)
