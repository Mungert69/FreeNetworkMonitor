> **Quick answer:** .NET uses Schannel on Windows and usually OpenSSL on Linux. The backend and its version decide the group, not the .NET version alone.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for .NET. It does not cover data at rest, code signing or QKD. It does not prove every container, service or client.

## Check the runtime and backend

```bash
dotnet --info
dotnet --list-runtimes
```

On Windows, .NET uses Schannel. Check `Get-TlsEccCurve` and the OS build. On Linux, .NET usually uses the OpenSSL it links or loads; check the container image and the library:

```bash
ldd $(command -v dotnet) | grep -i ssl
```

A container can bundle a different OpenSSL from the host. The .NET version alone is not enough.

## Check the service configuration

Inspect the `SslStream`/`SslServerAuthenticationOptions` settings, the certificate and the protocol version. If the application sets `CipherSuitesPolicy` or a custom trust store, those settings matter. Do not assume the default applies.

## Verify the service

From a 3.5+ OpenSSL client:

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

For a .NET client, test `SslStream` with the same runtime, OS backend and trust store. Add the host to `quantum`/`quantumcert`.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Service and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Windows hybrid, Linux classical | Different backend/library | Check the Linux OpenSSL |
| Server hybrid, .NET client classical | Client runtime/backend differs | Test the client runtime |
| Trust failure | Custom trust store or hostname | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Host is new, container is not | Image bundles an older OpenSSL | Rebuild the image |
| Windows works, Linux does not | Schannel vs OpenSSL | Check the Linux library |
| Custom trust store rejects the chain | Incomplete chain | Fix the chain/trust store |
| Proxy terminates TLS | The proxy is the endpoint | Test the proxy hop |

## Automate it

- Use a Command Processor to collect the .NET version, OS backend and linked library.
- Use an AgentFlow to add service and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Windows and Linux use different backends.
- The service runtime may differ from the shell runtime.
- A clean check does not prove every app, container or client.

## Sources

- [.NET SslStream](https://learn.microsoft.com/dotnet/api/system.net.security.sslstream)
- [.NET TLS on Linux](https://learn.microsoft.com/dotnet/core/extensions/sslstream)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Java](/library/quantum-secure/java/)
- [Node.js](/library/quantum-secure/nodejs/)
- [Windows IIS](/library/quantum-secure/windows-iis/)
