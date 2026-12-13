> **Quick answer:** MongoDB TLS covers client and replica traffic. Check the TLS mode, certificate chain and the OpenSSL build, then test both paths.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for MongoDB. It does not cover data at rest, authentication, authorisation or QKD. It does not prove every replica, shard or client.

## Check the TLS configuration

In `mongod.conf`, inspect `net.tls.mode`, `net.tls.certificateKeyFile`, `net.tls.CAFile` and any `net.tls.allowConnectionsWithoutCertificates` setting. At runtime:

```javascript
db.adminCommand({ getCmdLineOpts: 1 })
```

```bash
mongod --version
ldd $(command -v mongod) | grep -i ssl
```

MongoDB uses the linked OpenSSL. A valid certificate does not prove a hybrid group.

## Check the replica path

```javascript
rs.status()
```

Replica-set members can use different TLS settings or a different library build. A client connection test does not prove the member-to-member path. Check each member and its configuration.

## Verify the listener

From an agent that can reach the database:

```bash
openssl s_client -connect db.example.com:27017 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify the client path

Use the driver and trust store the application uses. Record the driver, TLS version and cipher. Add the host to `quantum`/`quantumcert` where the port is reachable.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Client and replica hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Client hybrid, replica classical | Replica config/library differs | Fix the replica path |
| Listener classical | Server TLS config or library | Check the server |
| Trust failure | CA/hostname issue | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Client works, replica does not | Different member config | Check each replica |
| Certificate is valid but client fails | CA/hostname mismatch | Fix the trust path |
| `tls.mode` is disabled | TLS not enabled | Enable the required mode |
| Driver uses another library | Client path differs | Test the app driver |

## Automate it

- Use a Command Processor to collect the MongoDB version, TLS config and linked library.
- Use an AgentFlow to add client and replica checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Client and replica paths are separate.
- Certificate and key exchange are separate.
- A clean check does not prove every shard, replica or client.

## Sources

- [MongoDB TLS](https://www.mongodb.com/docs/manual/core/security-transport-encryption/)
- [MongoDB TLS configuration](https://www.mongodb.com/docs/manual/reference/configuration-options/#mongodb-setting-net.tls.mode)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [PostgreSQL](/library/quantum-secure/postgresql/)
- [Redis](/library/quantum-secure/redis/)
- [OpenSSL](/library/quantum-secure/openssl/)
