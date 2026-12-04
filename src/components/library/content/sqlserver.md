> **Quick answer:** SQL Server relies on Schannel on Windows. Check the OS build, the certificate binding and the client driver before claiming a hybrid TDS session.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for SQL Server. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the Windows build, the certificate binding and the SQL Server protocol encryption setting. SQL Server does not expose a per-instance TLS group list; Schannel policy decides. Test the client driver as well.

## Verify it

Use `Get-TlsEccCurve`, the certificate binding and `openssl s_client` against the TDS port where supported. Add the host on `quantum`/`quantumcert` from a Windows or network agent.

## Failure example

The OS supports the hybrid group, but the SQL Server service is bound to an old certificate. The policy looks correct and the connection fails trust. Check the binding and the certificate chain.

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

- [Windows Iis](/library/quantum-secure/windows-iis/)
- [Windows Certstore](/library/quantum-secure/windows-certstore/)
- [Postgresql](/library/quantum-secure/postgresql/)
