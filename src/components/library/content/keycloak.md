> **Quick answer:** Keycloak's HTTPS endpoint runs on the JVM. Check the realm TLS settings, the JVM trust store and the reverse proxy in front of it.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Keycloak. It does not cover data at rest, OIDC client configuration, authorisation or QKD. It does not prove every realm or client.

## Check the Keycloak configuration

```bash
bin/kc.sh show-config
java -version
```

Inspect the HTTPS settings, the certificate/keystore paths and the truststore. Keycloak can terminate TLS itself or sit behind a reverse proxy. The proxy may be the endpoint clients actually use.

## Check the JVM

The JVM version, security policy and truststore affect Keycloak's TLS. Check the JVM that runs the service, not the shell `java`. A custom truststore can reject a chain even when the certificate is valid.

## Verify the public endpoint

```bash
openssl s_client -connect sso.example.com:443 -servername sso.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify the backend

If a proxy forwards to Keycloak over HTTPS, test the backend hostname and port separately. A hybrid public endpoint does not prove the proxy-to-Keycloak hop.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Public and backend hybrid | Both tested hops negotiated the group | Keep the checks recurring |
| Public hybrid, backend classical | Proxy and Keycloak differ | Fix the backend JVM/config |
| Public classical | Proxy or Keycloak edge config | Check the terminating hop |
| Trust failure | Keystore/truststore/hostname | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Proxy is hybrid, Keycloak is not | Separate backend hop | Test the backend |
| Keycloak fails after a JVM change | Truststore or policy | Check the JVM config |
| Custom truststore rejects the chain | Missing CA | Fix the truststore |
| Realm works, admin console does not | Different endpoint | Test each endpoint |

## Automate it

- Use a Command Processor to collect the Keycloak version, JVM and TLS configuration.
- Use an AgentFlow to add public and backend checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Public and backend hops are separate.
- JVM and proxy TLS are separate.
- A clean check does not prove every realm or client.

## Sources

- [Keycloak TLS](https://www.keycloak.org/server/enabletls)
- [Keycloak configuration](https://www.keycloak.org/server/configuration)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Java](/library/quantum-secure/java/)
- [AD and LDAP](/library/quantum-secure/ad-ldap/)
- [OpenSSL](/library/quantum-secure/openssl/)
