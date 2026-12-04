> **Quick answer:** Windows 11 24H2+ and Windows Server 2025 with the July 2026 update can use hybrid Schannel groups. Enable them by policy, bind the IIS certificate correctly, and verify the connection.

Windows 11 24H2/25H2 and Windows Server 2025 can use hybrid ML-KEM key exchange in Schannel TLS 1.3 after the July 2026 servicing updates. The groups are not all on by default, and IIS inherits Schannel rather than exposing a per-site group list. The useful check is still the negotiated group, not the Windows version alone.

## What this guide covers

It covers the TLS 1.3 key exchange for Schannel and IIS on supported Windows builds. It does not cover data at rest, code signing, firmware validation or QKD. A hybrid key exchange does not make the certificate post-quantum.

## Confirm the build

In an elevated PowerShell session:

```powershell
[System.Environment]::OSVersion.Version
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsBuildNumber
```

You need Windows 11 24H2 or later, or Windows Server 2025, with the July 2026 or later servicing update. Older builds do not have the Schannel hybrid groups; changing a registry key will not add them.

## See which groups are enabled

```powershell
Get-TlsEccCurve
```

The cmdlet lists the TLS groups available on the machine. If no ML-KEM or hybrid group appears, the build or policy is not exposing it.

## Enable the hybrid group

Use the exact group name from Microsoft's supported-groups documentation for your build. The cmdlet is:

```powershell
Enable-TlsEccCurve -Name "<hybrid-group-name>"
```

Group names and availability vary by build and servicing level. Confirm the name with `Get-TlsEccCurve` and the current Microsoft documentation before changing production. In a domain, the supported path may be the **ECC Curve Order** policy under Computer Configuration → Administrative Templates → Network → SSL Configuration Settings, rather than a local cmdlet.

Do not disable classical groups until you have tested the clients that connect to the server.

## Bind the certificate in IIS

Schannel handles the protocol and group; IIS binds the certificate to the site.

```powershell
netsh http show sslcert
```

Confirm the binding uses the certificate you expect and that the hostname matches. A correct hybrid group with the wrong certificate still fails the trust check.

## Verify the negotiated group

From a machine with OpenSSL 3.5+ (WSL, Linux or a current OpenSSL build):

```bash
openssl s_client \
  -connect example.com:443 \
  -servername example.com \
  -tls1_3 \
  -groups X25519MLKEM768 \
  </dev/null 2>/dev/null | grep -i "Negotiated TLS1.3 group"
```

If the server offers the group and the client asks for it, the output should name the hybrid group. If it falls back to a classical group, check the Windows build, the enabled group list and any load balancer in front of IIS.

## Verify with Ready for Quantum

| Check | What it answers |
|---|---|
| `quantum` | Did this connection negotiate a PQ key exchange? |
| `quantumcert` | Does the certificate have the tested PQ property? |
| `https` | Is trust and expiry acceptable? |
| `nmap` | Is the expected port the one actually answering? |

Use an agent that can reach the IIS host. If the site is behind a Windows load balancer or a CDN, test the public hostname and the origin separately.

## Read the result

Say: “The tested IIS connection negotiated the hybrid group from the EU agent.” Do not say: “Windows is quantum-safe.” The check covers one connection, one port and one agent. It does not prove every site, binding or client is configured the same way.

A classical result is not proof that Windows cannot support the group. It means the tested client and server did not negotiate it.

## Version matrix

| Windows | Hybrid group | Action |
|---|---|---|
| 11 24H2/25H2 or Server 2025 + July 2026 update | Available | Enable by policy |
| Older Windows build | Not available | Upgrade the OS |
| Supported build, group disabled | Not active | Enable the group and verify |

## Failure example

The server is on a supported build, but the hybrid group is disabled by policy. `Get-TlsEccCurve` does not list it, so IIS stays classical. Enabling the supported group, refreshing policy and retesting the binding fixes the connection.

## Automate it

- A Command Processor can collect the OS build, `Get-TlsEccCurve` output, IIS bindings and certificate thumbprints.
- An AgentFlow can inventory the host, add the quantum and certificate checks, run both and produce a report.
- A Connect can repeat the `quantum` check and alert when the group regresses.
- `https` alerts cover expiry; they do not prove the key exchange.

## What can go wrong

- The OS build predates the July 2026 update.
- The hybrid group is supported but disabled by policy.
- The certificate binding is wrong or the hostname does not match.
- A load balancer terminates TLS before IIS.
- A client does not offer the group and falls back to classical.

## Rollback

Record the previous `Get-TlsEccCurve` output and policy value. Restore the prior group list, refresh policy, restart the site or server if required, and confirm the previous behaviour.

## Limits

- One target, one port and one agent per check.
- The agent's algorithm set matters.
- Key exchange and certificate signatures are separate.
- No data-at-rest or QKD coverage.
- Windows group names and support vary by build and servicing update.

## Next

- [Quantum-secure Apache httpd](/library/quantum-secure/apache/)
- [Quantum-secure nginx](/library/quantum-secure/nginx/)
- [Quantum-secure OpenSSL](/library/quantum-secure/openssl/)
- [Windows agent setup](/docs/windows/)
