> **Quick answer:** Exchange uses Schannel and connector TLS settings. Check the receive/send connectors, certificate binding and client access before claiming a PQ mail path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Exchange. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the Exchange build, the receive connector TLS settings, the certificate binding and the Windows Schannel policy. A connector can require TLS without offering the hybrid group. Test the client access path separately.

## Verify it

Use `Get-TlsEccCurve`, the Exchange certificate binding and `openssl s_client` against the SMTP/HTTPS endpoints. Add the host on `quantum`/`quantumcert` from an agent that can reach it.

## Failure example

The Windows policy enables the group, but the Exchange receive connector uses an old TLS configuration. Clients connect and stay classical. Check the connector, not only the OS.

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

- [Postfix](/library/quantum-secure/postfix/)
- [Windows Iis](/library/quantum-secure/windows-iis/)
- [Windows Certstore](/library/quantum-secure/windows-certstore/)
