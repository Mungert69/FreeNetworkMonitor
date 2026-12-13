> **Quick answer:** Front Door terminates TLS at the edge; the origin connection is separate. Check the Front Door TLS policy and the origin server, then test both.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Azure Front Door. It does not cover data at rest, code signing or QKD. A Front Door edge result does not prove the App Service, VM, container or on-premises origin.

## The two hops

Front Door accepts the viewer connection and opens a separate connection to the origin. The custom domain TLS policy belongs to Front Door; the origin certificate and TLS library belong to the service behind it.

## Check the Front Door policy

In the portal, inspect the endpoint/custom domain TLS settings. With the Azure CLI, start with the profile and custom domain:

```bash
az afd profile show --resource-group rg-example --profile-name fd-example
az afd custom-domain show --resource-group rg-example \
  --profile-name fd-example --custom-domain-name www-example
```

Record the minimum TLS version, cipher suite policy and certificate. Front Door can only negotiate what its edge policy offers.

## Check the origin

For App Service:

```bash
az webapp config show --resource-group rg-example --name app-example \
  --query '{minTlsVersion:minTlsVersion,minTlsCipherSuite:minTlsCipherSuite}'
```

For a VM or container, check the linked OpenSSL and the service configuration. The origin may be HTTP, in which case there is no backend TLS hop.

## Verify the public hostname

From an external agent:

```bash
openssl s_client -connect www.example.com:443 -servername www.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify the origin

From an agent that can reach the origin hostname or private IP:

```bash
openssl s_client -connect origin.example.com:443 -servername origin.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add both targets to `quantum` and `quantumcert`. If the origin is private, use an agent inside the virtual network.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Edge hybrid, origin hybrid | Both tested hops negotiated the group | Keep the checks recurring |
| Edge hybrid, origin classical | Front Door is protecting only the viewer hop | Fix the origin TLS policy or library |
| Edge classical | The Front Door policy does not offer the group | Review the custom-domain policy |
| Handshake fails | No shared group, SNI/certificate mismatch or reachability | Check both ends |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Public test is hybrid, App Service is not | Separate TLS stacks | Update the App Service TLS policy |
| Origin certificate is valid but session is classical | Certificate and key exchange are separate | Test the group separately |
| Front Door uses HTTP origin | No backend TLS | Use HTTPS if the origin supports it |
| Private origin is unreachable | Agent is outside the network | Use an in-VNet agent |

## Automate it

- Use a Command Processor to collect the Front Door policy and origin TLS configuration.
- Use an AgentFlow to add public and origin checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Front Door and the origin are separate results.
- The agent's algorithm set matters.
- A clean check does not prove every custom domain, slot or origin.

## Sources

- [Azure Front Door documentation](https://learn.microsoft.com/azure/frontdoor/)
- [App Service TLS configuration](https://learn.microsoft.com/azure/app-service/configure-ssl-bindings)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl-s_client/)

## Next

- [Cloudflare](/library/quantum-secure/cloudflare/)
- [Nginx](/library/quantum-secure/nginx/)
- [OpenSSL](/library/quantum-secure/openssl/)
