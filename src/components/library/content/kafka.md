> **Quick answer:** Kafka has multiple listeners and separate client/inter-broker TLS. Check the listener, the trust store and the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Kafka. It does not cover data at rest, authorisation, quotas or QKD. It does not prove every listener, broker or client.

## Inventory the listeners

In `server.properties`, inspect:

```bash
grep -E '^(listeners|advertised.listeners|listener.security.protocol.map|ssl\.)' server.properties
```

A broker can expose separate client, inter-broker and controller listeners. The inter-broker listener can use different TLS settings from the client listener. Test both paths where possible.

## Check the keystore and truststore

```bash
keytool -list -keystore server.keystore.jks -storepass <password>
keytool -list -keystore server.truststore.jks -storepass <password>
```

Confirm the certificate chain, hostname and expiry. The truststore must trust the client or peer chain. A valid keystore does not prove a hybrid group.

## Verify the listener

From an agent that can reach the broker:

```bash
openssl s_client -connect broker.example.com:9093 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify the client path

Use the client configuration the application uses:

```properties
security.protocol=SSL
ssl.truststore.location=/path/client.truststore.jks
```

Run a producer/consumer or an admin client against the listener and record the TLS details. A broker listener test does not prove the client negotiates the group.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Client and inter-broker hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Client hybrid, inter-broker classical | Replication/controller path differs | Fix the inter-broker listener |
| Listener classical | Broker TLS config or library | Check the listener settings |
| Trust failure | Keystore/truststore chain | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Client works, replication does not | Different listener | Check inter-broker TLS |
| Certificate is valid but client fails | Truststore missing the chain | Fix the truststore |
| Listener name resolves elsewhere | Advertised listeners | Check the advertised host |
| Controller listener differs | Separate listener config | Test the controller path |

## Automate it

- Use a Command Processor to collect the Kafka version, listener config and keystore details.
- Use an AgentFlow to add client and inter-broker checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Client, inter-broker and controller listeners are separate.
- Keystore and key exchange are separate.
- A clean check does not prove every listener or client.

## Sources

- [Kafka security](https://kafka.apache.org/documentation/#security)
- [Kafka listener configuration](https://kafka.apache.org/documentation/#brokerconfigs_listeners)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [OpenSearch](/library/quantum-secure/opensearch/)
- [Java](/library/quantum-secure/java/)
- [OpenSSL](/library/quantum-secure/openssl/)
