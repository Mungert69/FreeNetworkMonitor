> **Quick answer:** .NET uses Schannel on Windows and usually OpenSSL on Linux. The backend and its version decide the group, not the .NET version alone.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for .NET. It does not cover data at rest, code signing or QKD.

## Fix it

Check the .NET runtime, the OS and the TLS backend. On Windows, check Schannel groups; on Linux, check the linked OpenSSL. A container can bundle a different library from the host.

## Verify it

Use `openssl s_client` against the service. For a .NET client, test `SslStream` with the same runtime and trust store. Add `quantum`/`quantumcert` from an agent that can reach the endpoint.

## Failure example

A .NET service is moved to Linux and still expects Schannel behavior. The new container links an older OpenSSL, so the group is unavailable. Test the container's library, not the Windows host's.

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

- [Java](/library/quantum-secure/java/)
- [Nodejs](/library/quantum-secure/nodejs/)
- [Windows Iis](/library/quantum-secure/windows-iis/)
