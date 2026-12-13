> **Quick answer:** The Windows certificate store and Schannel policy decide what a Windows client or server can trust and negotiate. Inventory both before changing a service.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for the Windows certificate store. It does not cover data at rest, code signing, firmware validation or QKD. A certificate in the store is not proof that a service uses it.

## Inventory the stores

In an elevated PowerShell session:

```powershell
Get-ChildItem Cert:\LocalMachine\My | Select-Object Subject, Thumbprint, NotAfter
Get-ChildItem Cert:\CurrentUser\My | Select-Object Subject, Thumbprint, NotAfter
certutil -store My
```

Record the subject, thumbprint, expiry and intended purpose. The machine store and the user store are separate; a service running as a different account may not see a user-store certificate.

## Check the binding

A certificate can be installed correctly and still not be used. Check the service binding:

```powershell
netsh http show sslcert
```

For IIS, confirm the site binding in IIS Manager or with `Get-WebBinding`. For another application, inspect its own certificate setting. The store is an inventory; the binding is the effective configuration.

## Check Schannel groups

```powershell
Get-TlsEccCurve
```

Windows 11 24H2+ and Windows Server 2025 with the current servicing update can expose hybrid Schannel groups. Older builds cannot add them with a registry key. In a domain, the ECC Curve Order policy may be the effective control.

## Verify the connection

From a 3.5+ OpenSSL client:

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the host to `quantum` and `quantumcert` from a Windows or network agent. The group and the certificate are separate results.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Store and binding match, group negotiated | The tested service uses the intended certificate and group | Keep the checks recurring |
| Store has the certificate, binding does not | The service serves a different certificate | Fix the binding |
| Group missing | Build or Schannel policy does not expose it | Update Windows or policy |
| Trust failure | Chain, hostname or store issue | Fix the trust path first |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Certificate installed but site serves old thumbprint | Binding not updated | Rebind the site |
| `Get-TlsEccCurve` shows no hybrid group | Old build or policy | Update Windows or policy |
| User store has the certificate, service does not | Service runs as another account | Use the machine store or the correct account |
| Valid certificate, handshake fails | Chain/hostname mismatch | Check the served chain |

## Automate it

- Use a Command Processor to collect the store inventory, binding and Schannel groups.
- Use an AgentFlow to add the certificate and group checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Store, binding and key exchange are separate.
- A trusted certificate does not prove a hybrid group.
- A clean check does not prove every service, site or user store.

## Sources

- [Windows TLS registry settings](https://learn.microsoft.com/windows-server/security/tls/tls-registry-settings)
- [Schannel documentation](https://learn.microsoft.com/windows/win32/secauthn/schannel)
- [netsh http show sslcert](https://learn.microsoft.com/windows-server/networking/technologies/netsh/netsh-http)

## Next

- [Windows IIS](/library/quantum-secure/windows-iis/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
