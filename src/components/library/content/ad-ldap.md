> **Quick answer:** LDAPS uses TLS, but the directory also depends on channel binding and certificate trust. Test the LDAPS endpoint and the client trust path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for AD and LDAP. It does not cover data at rest, Kerberos, authorisation or QKD. Channel binding is a separate control; enabling it is not a PQ fix.

## Check the domain controller certificate

```powershell
Get-ChildItem Cert:\LocalMachine\My |
  Select-Object Subject, Thumbprint, NotAfter
```

Confirm the DC certificate is valid for LDAPS, trusted by clients and bound to the directory service. A certificate in the store is not proof that LDAPS uses it.

## Check the DC policy

```powershell
Get-TlsEccCurve
```

The DC uses Schannel for LDAPS. Check the OS build and policy. Older Windows builds cannot add hybrid groups with a registry key.

## Verify the LDAPS endpoint

```bash
openssl s_client -connect dc.example.com:636 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the DC to `quantum`/`quantumcert` from an agent that can reach port 636.

## Verify the client path

Use the LDAP client library and trust store the application uses. A desktop `openssl` result does not prove the application negotiates the group. Record the client library and result.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| DC and client hybrid | Both tested paths negotiated the group | Keep the checks recurring |
| DC hybrid, client classical | Client library/trust differs | Test/update the client |
| DC classical | Schannel policy or certificate | Check the DC |
| Trust failure | Chain, hostname or channel binding | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| LDAPS fails after a certificate change | Binding/chain | Check the DC certificate |
| Client fails only with channel binding | Channel binding policy | Review the client/DC |
| Older Windows build | No hybrid Schannel group | Update Windows |
| Desktop works, app does not | Different LDAP library | Test the app path |

## Automate it

- Use a Command Processor to collect the DC certificate, Schannel groups and LDAPS settings.
- Use an AgentFlow to add the DC and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- DC and client are separate results.
- Channel binding and TLS are separate.
- A clean check does not prove every DC, site or client.

## Sources

- [LDAP over TLS](https://learn.microsoft.com/troubleshoot/windows-server/active-directory/ldap-over-ssl-port-636)
- [Windows TLS registry settings](https://learn.microsoft.com/windows-server/security/tls/tls-registry-settings)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Keycloak](/library/quantum-secure/keycloak/)
- [Windows certificate store](/library/quantum-secure/windows-certstore/)
- [OpenSSL](/library/quantum-secure/openssl/)
