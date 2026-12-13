> **Quick answer:** Redis TLS depends on the build and the TLS configuration. Check the listener, certificate and client library; a network check covers only the tested connection.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Redis. It does not cover data at rest, ACLs, persistence or QKD. It does not prove every client, replica or sentinel.

## Check the build and configuration

```bash
redis-server --version
ldd $(command -v redis-server) | grep -i ssl
redis-cli --tls --cacert /path/ca.pem -h host -p 6379 INFO server
```

In `redis.conf`, inspect `tls-port`, `tls-protocols`, `tls-ciphersuites`, `tls-cert-file`, `tls-key-file` and `tls-ca-cert-file`. Redis may not expose a TLS 1.3 group list directly; the linked OpenSSL and build decide.

## Check the certificate and trust

Confirm the server certificate, chain and hostname. A client that trusts a different CA will fail before the group matters. Replica and Sentinel connections can use separate TLS settings.

## Verify the listener

From an agent that can reach Redis:

```bash
openssl s_client -connect host.example.com:6379 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify the client path

Use the client library the application uses. Record the library, TLS version and cipher. Add the host to `quantum`/`quantumcert` where reachable.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Listener and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Listener hybrid, client classical | Client library/config differs | Update/test the client |
| Listener classical | Redis build/config does not offer it | Check the server |
| Trust failure | CA/hostname issue | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| TLS port is open but client fails | Trust or certificate mismatch | Check the CA/chain |
| `tls-protocols` allows TLS 1.3 but no hybrid | Group not available | Check the linked OpenSSL |
| Replica/sentinel stays classical | Separate TLS config | Check each path |
| Client library is old | Client path differs | Update the client |

## Automate it

- Use a Command Processor to collect the Redis version, TLS config and linked library.
- Use an AgentFlow to add listener and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Listener, replica and sentinel paths are separate.
- Certificate and key exchange are separate.
- A clean check does not prove every client or replica.

## Sources

- [Redis TLS](https://redis.io/docs/latest/operate/oss_and_stack/management/security/encryption/)
- [Redis configuration](https://redis.io/docs/latest/operate/oss_and_stack/management/config/)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [MongoDB](/library/quantum-secure/mongodb/)
- [PostgreSQL](/library/quantum-secure/postgresql/)
- [OpenSSL](/library/quantum-secure/openssl/)
