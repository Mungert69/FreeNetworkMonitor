> **Quick answer:** Go 1.24+ offers X25519MLKEM768 by default, but explicit CurvePreferences can change it. Check the Go version and the TLS config.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Go. It does not cover data at rest, code signing or QKD. It does not prove every binary, container or client.

## Check the build

```bash
go version
go env GOROOT
```

The `go` on `PATH` may not be the toolchain that built the binary. Check the build pipeline or the binary's build info. Go includes its own TLS stack; the host OpenSSL is not used by `crypto/tls`.

## Check CurvePreferences

If the application sets `CurvePreferences`, the list overrides the defaults. Include the hybrid group and a classical fallback:

```go
CurvePreferences: []tls.CurveID{
    tls.X25519MLKEM768,
    tls.X25519,
    tls.CurveP256,
}
```

The exact constant name depends on the Go version. Check the `crypto/tls` documentation for the toolchain you build with. A reverse proxy may terminate TLS before the Go service.

## Verify the service

From a 3.5+ OpenSSL client:

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

For a Go client, run a probe with the same build. Add the host to `quantum`/`quantumcert`.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Service and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Go version is new, service is classical | `CurvePreferences` or a proxy removed it | Check the TLS config |
| Service hybrid, Go client classical | Client build differs | Test the client binary |
| Trust failure | CA/hostname issue | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Go 1.24+ but no hybrid | Explicit `CurvePreferences` | Add the hybrid group first |
| Host Go is new, binary is old | Binary built with older toolchain | Rebuild the binary |
| Proxy terminates TLS | The proxy is the endpoint | Test the proxy hop |
| Constant does not compile | Toolchain lacks the constant | Check the Go version/docs |

## Automate it

- Use a Command Processor to collect the Go version, build info and TLS config.
- Use an AgentFlow to add service and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Go uses its own TLS stack.
- The binary toolchain may differ from the shell.
- A clean check does not prove every binary, container or client.

## Sources

- [Go crypto/tls](https://pkg.go.dev/crypto/tls)
- [Go TLS CurveID](https://pkg.go.dev/crypto/tls#CurveID)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Node.js](/library/quantum-secure/nodejs/)
- [Java](/library/quantum-secure/java/)
- [OpenSSL](/library/quantum-secure/openssl/)
