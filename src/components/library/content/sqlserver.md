> **Quick answer:** SQL Server relies on Schannel on Windows. Check the OS build, the certificate binding and the client driver before claiming a hybrid TDS session.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for SQL Server. It does not cover data at rest, TDE, code signing or QKD. It does not cover SQL logins, permissions or backup encryption.

## Check the Windows TLS policy

In an elevated PowerShell session:

```powershell
[System.Environment]::OSVersion.Version
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsBuildNumber
Get-TlsEccCurve
```

Windows 11 24H2+ and Windows Server 2025 with the current servicing update can expose hybrid Schannel groups. Older builds cannot add them with a registry key.

## Check the certificate binding

```powershell
Get-ChildItem Cert:\LocalMachine\My |
  Select-Object Subject, Thumbprint, NotAfter
```

Use SQL Server Configuration Manager or the registry to confirm the certificate used for the instance. A correct Schannel policy with the wrong certificate still fails the trust check.

## Check the SQL Server protocol

SQL Server does not expose a per-instance TLS group list. The instance uses Schannel for TDS TLS. Check the protocol encryption setting and the certificate binding, then test the client driver.

## Verify the connection

Use a TDS client that reports the TLS version and cipher. A direct `openssl s_client` probe may not complete because TDS has its own preamble. Record the client, driver, TLS version and cipher.

```powershell
Get-TlsEccCurve
```

Add the SQL Server host to `quantum`/`quantumcert` only if the port can be tested by a compatible client; otherwise use the TDS client result.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| OS group enabled, client hybrid | The tested path negotiated the group | Keep the checks recurring |
| OS group enabled, client classical | Client driver or certificate path differs | Check the client stack |
| OS group missing | Build or policy does not expose it | Update Windows or policy |
| Trust failure | Certificate binding/chain issue | Fix the certificate first |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| `Get-TlsEccCurve` shows the group, TDS is classical | Client driver or connector | Test the actual client |
| Certificate is valid but connection fails | Binding or hostname mismatch | Check the SQL Server certificate |
| Older Windows build | No hybrid Schannel group | Update the OS |
| Direct OpenSSL probe fails | TDS preamble | Use a TDS client |

## Automate it

- Use a Command Processor to collect the Windows build, Schannel groups and certificate binding.
- Use an AgentFlow to add the SQL Server and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- SQL Server does not expose a per-instance group list.
- OS policy and certificate binding are separate.
- A clean check does not prove every instance, database or client.

## Sources

- [Windows TLS registry settings](https://learn.microsoft.com/windows-server/security/tls/tls-registry-settings)
- [SQL Server encryption](https://learn.microsoft.com/sql/database-engine/configure-windows/configure-sql-server-encryption)
- [Schannel documentation](https://learn.microsoft.com/windows/win32/secauthn/schannel)

## Next

- [Windows IIS](/library/quantum-secure/windows-iis/)
- [Windows certificate store](/library/quantum-secure/windows-certstore/)
- [PostgreSQL](/library/quantum-secure/postgresql/)
