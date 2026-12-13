> **Quick answer:** The server and client TLS stack decide the group. Check `tls_version`, the linked OpenSSL and the certificate, then test from the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for MySQL and MariaDB. It does not cover data at rest, code signing or QKD. It does not cover user grants, replication security or backup encryption.

## Check the server

```sql
SHOW VARIABLES LIKE 'tls_version';
SHOW VARIABLES LIKE 'ssl_cipher';
SHOW STATUS LIKE 'Ssl_version';
SHOW STATUS LIKE 'Ssl_cipher';
```

```bash
mysqld --version
ldd $(command -v mysqld) | grep -i ssl
```

`TLSv1.3` in `tls_version` means TLS 1.3 is allowed. It does not prove a hybrid group was negotiated. MySQL and MariaDB may not expose a TLS 1.3 group list directly; the linked OpenSSL and its configuration decide.

## Check the certificate

Inspect `ssl_cert`, `ssl_key` and `ssl_ca` in the server configuration. The client must trust the chain and the hostname must match. A valid certificate is separate from the key exchange.

## Verify the server

Where the server accepts a direct TLS probe:

```bash
openssl s_client -connect db.example.com:3306 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

If the protocol preamble prevents a direct probe, use a MySQL client with TLS diagnostics and record the TLS version and cipher it reports.

## Verify the client path

Test with the driver, container or runtime the application uses. The server may accept hybrid clients while the application driver bundles an older OpenSSL. A server-side success is not an application result.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Server and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Server hybrid, client classical | The driver or runtime is older | Update the client stack |
| Server classical | The linked OpenSSL/config does not offer the group | Check the server library |
| Certificate failure | Trust, hostname or chain issue | Fix the certificate first |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| `tls_version` includes TLS 1.3 but no hybrid | Group not available or not selected | Check the linked OpenSSL |
| Server test works, app does not | Different client library | Test the app driver |
| Direct probe fails | MySQL protocol preamble | Use a MySQL client with TLS diagnostics |
| Replica stays classical | Replica uses a different library/config | Check the replica path |

## Automate it

- Use a Command Processor to collect the server version, linked OpenSSL and TLS variables.
- Use an AgentFlow to add server and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Server and client are separate results.
- MySQL/MariaDB may not expose the group directly.
- A clean check does not prove every replica, proxy or client.

## Sources

- [MySQL encrypted connections](https://dev.mysql.com/doc/refman/8.4/en/using-encrypted-connections.html)
- [MariaDB TLS](https://mariadb.com/kb/en/secure-connections/)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [PostgreSQL](/library/quantum-secure/postgresql/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Linux OpenSSL](/library/quantum-secure/linux-openssl/)
