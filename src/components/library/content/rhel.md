> **Quick answer:** The system crypto policy can remove groups even when OpenSSL supports them. Check the policy, the linked library and the effective service config.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for RHEL, Rocky and Alma. It does not cover data at rest, code signing or QKD. A policy change can affect the whole host, so plan and record it.

## Check the crypto policy

```bash
update-crypto-policies --show
cat /etc/crypto-policies/state/current 2>/dev/null
update-crypto-policies --check
```

The active policy can restrict protocols, ciphers and groups. `DEFAULT`, `FUTURE` and `LEGACY` have different trade-offs. Do not switch the whole host to a weaker policy just to make one test pass.

## Check OpenSSL and the service

```bash
openssl version -a
rpm -q openssl
ldd $(command -v nginx) | grep -i ssl
```

The service can link a different OpenSSL from the shell, especially in a container or a third-party package. Check the process that serves traffic.

## Check the service configuration

Look for a group list that omits the hybrid group, a TLS protocol restriction, or a container base image with an older library. The policy and the service configuration are both effective controls.

## Verify the service

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the host to `quantum` and `quantumcert` from an agent that can reach it. Record the policy, package and service version with the result.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Policy and service hybrid | The tested service offers the group | Keep the checks recurring |
| Policy supports, service does not | Service library/config differs | Check `ldd` and the service |
| Policy removes the group | The host policy is the blocker | Review the policy change |
| Trust failure | Certificate chain or hostname | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| `update-crypto-policies` shows a restrictive policy | Policy removes the group | Review the policy |
| Service is classical after a policy change | Process not restarted | Reload/restart |
| Container differs from host | Image library | Check inside the container |
| Service fails after policy change | Compatibility | Roll back and test in staging |

## Automate it

- Use a Command Processor to collect the policy, package and service library.
- Use an AgentFlow to add the service and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Policy and service config are separate.
- A policy change affects more than one service.
- A clean check does not prove every service or virtual host.

## Sources

- [RHEL crypto policies](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/security_hardening/using-the-system-wide-cryptographic-policies_security-hardening)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)
- [Rocky Linux documentation](https://docs.rockylinux.org/)

## Next

- [Linux OpenSSL](/library/quantum-secure/linux-openssl/)
- [Nginx](/library/quantum-secure/nginx/)
- [Apache](/library/quantum-secure/apache/)
