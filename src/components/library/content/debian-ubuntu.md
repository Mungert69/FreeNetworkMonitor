> **Quick answer:** Find the OpenSSL package and the service that links it, then verify the negotiated group from an agent on the same network.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Debian and Ubuntu. It does not cover data at rest, code signing, firmware validation or QKD. A 3.5 shell binary does not prove the daemon uses it.

## Check the package and the shell binary

```bash
openssl version -a
dpkg -l | grep -E 'openssl|libssl'
readlink -f $(command -v openssl)
```

Record the package version and the path. A locally built OpenSSL or a third-party repository can differ from the distribution package.

## Check the service linkage

```bash
ldd $(command -v nginx) | grep -i ssl
ldd $(command -v apache2) | grep -i ssl
grep -E 'ssl_protocols|ssl_ciphers|ssl_conf_command|ssl_ecdh_curve' /etc/nginx/nginx.conf
```

For a running process, inspect `/proc/<pid>/maps` or the container's library. A service can be pinned to an older `libssl` even when the shell binary is new.

## Check the configuration

Look for a group list that omits the hybrid group, a legacy crypto policy, or a container base image with an older library. On Debian/Ubuntu, the OpenSSL configuration and the service configuration are separate.

## Verify the service

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the host to `quantum` and `quantumcert` from an agent that can reach it. Record the package, service version, agent and date.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Shell and service hybrid | The tested service uses a suitable library and config | Keep the checks recurring |
| Shell hybrid, service classical | The daemon links an older library or config | Check `ldd` and the service config |
| Service fails to start after upgrade | ABI or config mismatch | Roll back and inspect the service log |
| Trust failure | Certificate chain or hostname | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Shell is 3.5, nginx is not | nginx links another libssl | Check `ldd` |
| Upgrade installed but service unchanged | Process not restarted | Reload/restart the service |
| Third-party package overrides libssl | Repository priority | Pin the expected package |
| Container differs from host | Image bundles its own library | Check inside the container |

## Automate it

- Use a Command Processor to collect the package, linked library and service config.
- Use an AgentFlow to add the service and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Package and service library are separate.
- A shell test does not prove the daemon.
- A clean check does not prove every service or virtual host.

## Sources

- [Debian OpenSSL package](https://packages.debian.org/stable/openssl)
- [Ubuntu OpenSSL package](https://packages.ubuntu.com/)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Linux OpenSSL](/library/quantum-secure/linux-openssl/)
- [Nginx](/library/quantum-secure/nginx/)
- [Apache](/library/quantum-secure/apache/)
