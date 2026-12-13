> **Quick answer:** Python's ssl module inherits its OpenSSL build. Check the interpreter, the linked library and the SSLContext before expecting a hybrid group.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Python. It does not cover data at rest, code signing or QKD. It does not prove every virtual environment, container or client.

## Check the interpreter

```bash
python -c 'import ssl, sys; print(sys.executable); print(ssl.OPENSSL_VERSION); print(ssl.OPENSSL_VERSION_INFO)'
readlink -f $(command -v python)
```

The system Python, a virtual environment, a container and a service unit can each use a different interpreter. Check the one that runs the application.

## Check the SSLContext

Inspect the `ssl.SSLContext` in the application: `minimum_version`, `maximum_version`, `verify_mode`, `check_hostname` and the CA file. Python may not expose a TLS 1.3 group list directly; the linked OpenSSL and its configuration decide. Setting a pre-TLS 1.3 cipher string does not control TLS 1.3 groups.

## Verify the service

From a 3.5+ OpenSSL client:

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

For a Python client, run a probe with the same interpreter and trust store. Add the host to `quantum`/`quantumcert`.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Service and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| System Python hybrid, venv classical | Different interpreter/OpenSSL | Rebuild the venv |
| Service classical | Linked OpenSSL/config does not offer it | Check the interpreter |
| Trust failure | CA/hostname issue | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| System Python is new, app is not | Venv/container uses another build | Check the service interpreter |
| Cipher string has no effect | It controls pre-TLS 1.3 ciphers | Check the linked OpenSSL |
| Proxy terminates TLS | The proxy is the endpoint | Test the proxy hop |
| Certificate verify fails | Custom CA or hostname | Fix the SSLContext |

## Automate it

- Use a Command Processor to collect the interpreter, OpenSSL version and SSLContext.
- Use an AgentFlow to add service and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Python may not expose TLS 1.3 group selection.
- The service interpreter may differ from the shell.
- A clean check does not prove every venv, container or client.

## Sources

- [Python ssl module](https://docs.python.org/3/library/ssl.html)
- [Python SSLContext](https://docs.python.org/3/library/ssl.html#ssl.SSLContext)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Node.js](/library/quantum-secure/nodejs/)
- [Java](/library/quantum-secure/java/)
- [OpenSSL](/library/quantum-secure/openssl/)
