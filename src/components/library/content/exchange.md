> **Quick answer:** Exchange uses Schannel and connector TLS settings. Check the receive/send connectors, certificate binding and client access before claiming a PQ mail path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Exchange. It does not cover data at rest, mailbox permissions, DKIM/DMARC or QKD. It does not prove the security of an external mail server.

## Check the Windows TLS policy

```powershell
[System.Environment]::OSVersion.Version
Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsBuildNumber
Get-TlsEccCurve
```

Exchange uses Schannel for TLS. The OS build and policy decide which groups are available. Older Windows builds cannot add them with a registry key.

## Check the connectors

```powershell
Get-ReceiveConnector | Format-List Name,TransportRole,Enabled,TlsCertificateName
Get-SendConnector | Format-List Name,Enabled,TlsCertificateName
```

A receive connector can require TLS without offering the hybrid group. Check the connector's TLS settings and the certificate it presents.

## Check the certificate

```powershell
Get-ExchangeCertificate |
  Format-List Thumbprint,Subject,Services,NotAfter
```

Confirm the certificate is bound to the intended services and that the hostname matches. A valid certificate is separate from the key exchange.

## Verify the endpoints

Use `openssl s_client` against the SMTP and HTTPS endpoints where the protocol allows:

```bash
openssl s_client -starttls smtp -connect mail.example.com:587 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

For client access, test the actual Outlook/client path. A server-side policy result does not prove every client negotiates the group.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Connector and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| Connector hybrid, client classical | Client OS/driver is older | Update the client |
| Connector classical | Connector or Schannel policy | Check the connector and OS |
| Certificate failure | Binding, chain or hostname | Fix the certificate first |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| OS policy is correct, connector is not | Connector TLS settings | Check the receive connector |
| Client works, external MX does not | Hop-by-hop path | Test the external hop |
| Certificate is valid but handshake fails | Binding or hostname | Check the Exchange certificate |
| Older Windows build | No hybrid Schannel group | Update the OS |

## Automate it

- Use a Command Processor to collect the Windows build, Schannel groups and connector settings.
- Use an AgentFlow to add server and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Exchange and the client are separate results.
- Connector settings and Schannel policy are separate.
- A clean check does not prove every connector, virtual directory or client.

## Sources

- [Exchange receive connectors](https://learn.microsoft.com/exchange/architecture/mailbox-servers/receive-connectors)
- [Exchange certificate management](https://learn.microsoft.com/exchange/architecture/client-access/certificates)
- [Windows TLS registry settings](https://learn.microsoft.com/windows-server/security/tls/tls-registry-settings)

## Next

- [Postfix](/library/quantum-secure/postfix/)
- [Windows IIS](/library/quantum-secure/windows-iis/)
- [Windows certificate store](/library/quantum-secure/windows-certstore/)
