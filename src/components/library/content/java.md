> **Quick answer:** The JDK version, security policy and TLS provider decide whether Java can negotiate X25519MLKEM768. Test the runtime your service actually uses.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Java. It does not cover data at rest, code signing or QKD. It does not prove every JVM, application server or client.

## Check the runtime

```bash
java -version
java -XshowSettings:security -version
readlink -f $(command -v java)
```

The shell `java` may not be the JVM that launched the service. Check the process, container image or service unit. A newer JDK on the host does not help an older bundled runtime.

## Check the TLS provider and groups

Some JDKs expose `jdk.tls.namedGroups`. If your vendor supports it, inspect or set it explicitly:

```bash
java -Djdk.tls.namedGroups=X25519MLKEM768,X25519,secp256r1 -version
```

Do not assume the property exists on every JDK. Check the vendor documentation and the effective security policy. A policy file can remove groups even when the JDK supports them.

## Check the trust store

```bash
keytool -list -cacerts
```

The trust store used by the service may be a custom file, not the default `cacerts`. Check the JVM arguments and the application server configuration.

## Verify the service

From a 3.5+ OpenSSL client:

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

For a Java client, run a small TLS probe with the same JDK, provider and trust store. Enable `-Djavax.net.debug=ssl:handshake` only in a controlled test; it is verbose.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Java service and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Java service classical | JDK/provider/policy does not offer it | Check the runtime and policy |
| Server hybrid, Java client classical | Client JDK or trust store differs | Test/update the client runtime |
| Trust failure | Custom trust store or hostname | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Host JDK is new, service is not | Service uses another runtime | Check the process/container |
| `jdk.tls.namedGroups` has no effect | JDK/vendor does not support it | Check vendor docs and policy |
| Java service behind nginx | The proxy terminates TLS | Test the terminating hop |
| Handshake fails after a policy change | Security policy removed a group | Review the effective policy |

## Automate it

- Use a Command Processor to collect the Java version, provider, policy and trust store.
- Use an AgentFlow to add the service and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- JDK, provider, policy and trust store are separate.
- The service runtime may differ from the shell runtime.
- A clean check does not prove every JVM, app server or client.

## Sources

- [Java TLS providers](https://docs.oracle.com/en/java/javase/security/)
- [JSSE reference guide](https://docs.oracle.com/en/java/javase/security/java-secure-socket-extension-jsse-reference-guide.html)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [.NET](/library/quantum-secure/dotnet/)
- [Node.js](/library/quantum-secure/nodejs/)
- [OpenSSL](/library/quantum-secure/openssl/)
