> **Quick answer:** Node bundles its own OpenSSL. Check the Node version and the TLS context, then verify the negotiated group from the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Node.js. It does not cover data at rest, code signing or QKD. It does not prove every container, worker or client.

## Check the Node build

```bash
node -p process.versions
node -p process.versions.openssl
node -p process.execPath
```

The `node` on `PATH` may not be the runtime that launched the service. Check the container image, service unit or process manager. Node bundles OpenSSL, so the host OpenSSL version is not evidence.

## Check the TLS context

Inspect `tls.createSecureContext` and `https.createServer` options. If `ecdhCurve` is set, include `X25519MLKEM768` first and keep a classical fallback:

```js
tls.createSecureContext({
  ecdhCurve: "X25519MLKEM768:X25519:prime256v1"
});
```

Setting `ecdhCurve` can override the defaults. A reverse proxy may terminate TLS before Node; test the hop that terminates it.

## Verify the service

From a 3.5+ OpenSSL client:

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

For a Node client, run a TLS probe with the same Node build and trust store. Add the host to `quantum`/`quantumcert`.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Service and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Host Node hybrid, container classical | Image bundles an older Node/OpenSSL | Rebuild the image |
| Service classical | `ecdhCurve` or the Node build removed the group | Check the TLS context |
| Trust failure | CA/hostname issue | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Host is upgraded, container is not | Different Node image | Rebuild the container |
| Explicit `ecdhCurve` removes hybrid | Custom list lacks the group | Add it first |
| Proxy terminates TLS | The proxy is the endpoint | Test the proxy hop |
| `node` CLI and service differ | Different runtime | Check the process/container |

## Automate it

- Use a Command Processor to collect the Node version, OpenSSL version and TLS context.
- Use an AgentFlow to add service and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Node bundles its own OpenSSL.
- The service runtime may differ from the shell runtime.
- A clean check does not prove every worker, container or client.

## Sources

- [Node.js TLS](https://nodejs.org/api/tls.html)
- [Node.js HTTPS](https://nodejs.org/api/https.html)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Java](/library/quantum-secure/java/)
- [.NET](/library/quantum-secure/dotnet/)
- [OpenSSL](/library/quantum-secure/openssl/)
