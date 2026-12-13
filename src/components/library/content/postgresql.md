> **Quick answer:** PostgreSQL uses OpenSSL for TLS. Check the server SSL settings, the certificate chain and the client negotiation; the database protocol is not a PQ guarantee.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for PostgreSQL. It does not cover data at rest, code signing or QKD. It does not cover SQL authorisation, row-level security or backup encryption.

## Check the server

```sql
SHOW ssl;
SHOW ssl_min_protocol_version;
SHOW ssl_ecdh_curve;
SELECT version();
```

```bash
ldd $(command -v postgres) | grep -i ssl
```

`ssl = on` only enables TLS. It does not enable a hybrid group. The linked OpenSSL version and its configuration decide which TLS 1.3 groups are available. PostgreSQL may not expose a TLS 1.3 group list directly; the linked library and its configuration are the source of truth.

## Check the certificate and chain

In `postgresql.conf`, inspect `ssl_cert_file`, `ssl_key_file` and `ssl_ca_file`. The client must trust the chain and the hostname must match. A valid certificate does not prove a hybrid key exchange.

## Verify the server

Where the server accepts a direct TLS probe:

```bash
openssl s_client -starttls postgres -connect db.example.com:5432 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

If `-starttls postgres` is unavailable in your client, use a PostgreSQL client that reports the TLS version and cipher, or test the listener from a controlled client.

## Verify the client path

The application driver can use a different TLS library from the server. Test with the driver, container or runtime that the application actually uses. A server-side success does not prove the application negotiates the group.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Server and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Server hybrid, client classical | The driver or runtime is older | Update the client stack |
| Server classical | The linked OpenSSL/config does not offer the group | Check the server library |
| Certificate failure | Trust, hostname or chain issue | Fix the certificate before judging the group |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| `ssl = on` but no hybrid | TLS enabled, group not available | Check the linked OpenSSL |
| Server test works, app does not | Different client library | Test the app driver |
| `ssl_ecdh_curve` set but no change | Parameter does not control TLS 1.3 groups | Check the library/config |
| Connection fails after a change | Certificate or protocol mismatch | Check the server log and client error |

## Automate it

- Use a Command Processor to collect the PostgreSQL version, linked OpenSSL and SSL settings.
- Use an AgentFlow to add the database and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Server and client are separate results.
- PostgreSQL may not expose the TLS 1.3 group directly.
- A clean check does not prove every database, replica or client.

## Sources

- [PostgreSQL SSL support](https://www.postgresql.org/docs/current/ssl-tcp.html)
- [PostgreSQL configuration](https://www.postgresql.org/docs/current/runtime-config-connection.html)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [MySQL](/library/quantum-secure/mysql/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Linux OpenSSL](/library/quantum-secure/linux-openssl/)
