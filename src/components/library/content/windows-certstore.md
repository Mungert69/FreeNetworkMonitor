> **Quick answer:** The Windows certificate store and Schannel policy decide what a Windows client or server can trust and negotiate. Inventory both before changing a service.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Windows certificate store. It does not cover data at rest, code signing or QKD.

## Fix it

Inventory the LocalMachine and CurrentUser stores, the certificate bindings and the Schannel group policy. A certificate in the store is not proof that the service uses it. Check the IIS binding or the application configuration separately.

## Verify it

Use `Get-TlsEccCurve` for the enabled groups, `certlm.msc` or PowerShell for the certificate, and `openssl s_client` from a 3.5+ client for the negotiated group. Add the host on `quantum`/`quantumcert` from a Windows or network agent.

## Failure example

A certificate is installed in the machine store, but IIS still binds the old thumbprint. The store looks correct and the site serves the old certificate. Check the binding, not only the store.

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
- [Openssl](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
