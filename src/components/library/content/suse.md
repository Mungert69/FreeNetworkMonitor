> **Quick answer:** Check the SUSE crypto policy, the OpenSSL package and the service linkage before adding a hybrid group.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for SUSE Linux. It does not cover data at rest, code signing or QKD. A package upgrade does not change a running process until it reloads.

## Check the package and policy

```bash
openssl version -a
rpm -q openssl
update-crypto-policies --show
zypper info openssl
```

Record the package, policy and repository. A third-party package or a container image can differ from the host.

## Check the service linkage

```bash
ldd $(command -v nginx) | grep -i ssl
systemctl status nginx --no-pager
```

A service can link an older library or keep the old library mapped after an upgrade. Check the process that serves traffic and restart or reload it after a library change.

## Check the service configuration

Look for a group list that omits the hybrid group, a TLS protocol restriction, or a container image with an older OpenSSL. The policy and the service configuration are both effective controls.

## Verify the service

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the host to `quantum` and `quantumcert` from an agent that can reach it. Record the package and policy with the result.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Policy and service hybrid | The tested service offers the group | Keep the checks recurring |
| Package upgraded, service classical | Process not restarted | Reload/restart |
| Policy removes the group | The host policy is the blocker | Review the policy |
| Trust failure | Certificate chain or hostname | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Package is new, service is not | Running process still maps the old library | Restart the service |
| Policy is restrictive | Group removed by policy | Review the policy |
| Container differs from host | Image library | Check inside the container |
| Service fails after upgrade | ABI/config mismatch | Roll back and inspect logs |

## Automate it

- Use a Command Processor to collect the package, policy and service library.
- Use an AgentFlow to add the service and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Package and running process are separate.
- Policy and service config are separate.
- A clean check does not prove every service or virtual host.

## Sources

- [SUSE crypto policies](https://documentation.suse.com/sles/15-SP6/html/SLES-all/cha-crypto-policies.html)
- [SUSE OpenSSL package](https://software.opensuse.org/package/openssl)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Linux OpenSSL](/library/quantum-secure/linux-openssl/)
- [Nginx](/library/quantum-secure/nginx/)
- [Apache](/library/quantum-secure/apache/)
