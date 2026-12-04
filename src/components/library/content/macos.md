> **Quick answer:** macOS clients use their own trust store and TLS stack. A server check does not prove the Mac can negotiate the hybrid group; test the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for macOS. It does not cover data at rest, code signing or QKD.

## Fix it

Inventory the macOS version, the trust store and the TLS client used by the application. A Homebrew OpenSSL is not the system TLS stack. Test the actual client path, not only `openssl` from a terminal.

## Verify it

Use `openssl s_client` from the client build, `security find-certificate` for trust, and the product's `quantum` check from an agent on the same network. Record the macOS version and client.

## Failure example

The server negotiates hybrid ML-KEM with a Linux client, but the Mac application uses an older embedded library. The server is fine; the client path is not. Test the client the users actually run.

## Automate it

- Use a Command Processor to collect the version, linked TLS library and effective configuration.
- Use an AgentFlow to inventory the host, add the `quantum` and `quantumcert` checks and produce a report.
- Use a Connect to repeat the check and alert on regression.

## Limits

- One target, one port and one agent per check.
- The agent's algorithm set matters.
- Key exchange and certificate signatures are separate.
- No data-at-rest or QKD coverage.
- A clean check does not prove every service or virtual host is configured.

## Next

- [Windows Certstore](/library/quantum-secure/windows-certstore/)
- [Openssl](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
