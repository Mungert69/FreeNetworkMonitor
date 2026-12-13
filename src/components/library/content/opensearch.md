> **Quick answer:** The HTTP and transport layers can use different TLS settings. Check both, the certificate chain and the JVM trust store.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for OpenSearch and Elasticsearch. It does not cover data at rest, authentication, authorisation or QKD. A healthy cluster does not prove both TLS layers.

## Check the HTTP layer

```bash
curl -k -sS https://search.example.com:9200 | head
openssl s_client -connect search.example.com:9200 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

The REST layer is the endpoint clients use. A reverse proxy may terminate TLS before OpenSearch; test the hop that terminates it.

## Check the transport layer

In `opensearch.yml`, inspect `plugins.security.ssl.http.enabled`, `plugins.security.ssl.transport.enabled`, the certificate paths and the truststore settings. The transport port is usually 9300; test it from another node or an agent that can reach it.

```bash
openssl s_client -connect node1.example.com:9300 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Check the JVM and trust store

```bash
java -version
keytool -list -keystore /path/truststore.jks -storepass <password>
```

The JVM version, security policy and trust store affect the transport layer. A node can use a different JVM from the shell.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| HTTP and transport hybrid | Both tested layers negotiated the group | Keep the checks recurring |
| HTTP hybrid, transport classical | Inter-node TLS differs | Fix the transport config |
| HTTP classical | Proxy or HTTP TLS config | Check the terminating hop |
| Trust failure | Keystore/truststore chain | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| REST works, cluster transport is classical | Separate TLS settings | Check transport config |
| Proxy terminates TLS | The proxy is the endpoint | Test the proxy hop |
| Node uses another JVM | Different runtime | Check each node |
| Truststore missing a chain | Incomplete chain | Fix the truststore |

## Automate it

- Use a Command Processor to collect the OpenSearch version, TLS settings and JVM.
- Use an AgentFlow to add HTTP and transport checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- HTTP and transport layers are separate.
- A cluster health check is not a TLS check.
- A clean check does not prove every node or client.

## Sources

- [OpenSearch TLS](https://docs.opensearch.org/latest/security/configuration/tls/)
- [Elasticsearch TLS](https://www.elastic.co/guide/en/elasticsearch/reference/current/security-basic-setup.html)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [MongoDB](/library/quantum-secure/mongodb/)
- [Java](/library/quantum-secure/java/)
- [OpenSSL](/library/quantum-secure/openssl/)
