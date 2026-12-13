> **Quick answer:** A post-quantum CDN edge is not a post-quantum origin. Test the public hostname and the origin separately, then fix the server or proxy you control.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Fastly and Akamai. It does not cover data at rest, code signing or QKD. A CDN edge result does not prove the origin connection.

## The two hops

The CDN terminates the viewer connection at its edge. The connection from the CDN to your origin is a separate TLS connection, controlled by the origin host or by a proxy you run. Some CDNs expose origin key-exchange telemetry; use it as a lead, then confirm with your own check.

## Check the edge

In the Fastly or Akamai control panel, inspect the TLS activation, certificate and minimum TLS version for the hostname. Record the edge policy and the certificate. The edge is vendor-controlled; you can select a supported policy but you cannot install your own TLS library there.

## Check the origin

Inspect the origin server's linked OpenSSL or Go TLS stack, its configuration and its certificate. If the CDN connects to the origin over HTTPS, the origin must offer the hybrid group. If the CDN uses HTTP to the origin, there is no TLS on that hop.

## Verify the public hostname

From an external agent:

```bash
openssl s_client -connect www.example.com:443 -servername www.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify the origin

From an agent inside the origin network:

```bash
openssl s_client -connect origin.example.com:443 -servername origin.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add both targets to `quantum` and `quantumcert`. If the origin is private, use an agent that can reach it.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Edge hybrid, origin hybrid | Both tested hops negotiated the group | Keep the checks recurring |
| Edge hybrid, origin classical | The CDN protects only the viewer hop | Fix the origin library or proxy |
| Edge classical | The CDN policy does not offer the group | Review the edge TLS policy |
| Handshake fails | No shared group, SNI/certificate mismatch or reachability | Check both ends |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Edge is green, origin is not | Separate TLS connections | Test and fix the origin |
| Origin telemetry says hybrid, local test does not | Different hostname, port or agent path | Confirm the exact target |
| Certificate is P-384 but session is classical | Certificate and key exchange are separate | Test the group separately |
| CDN uses HTTP origin | No backend TLS | Use HTTPS if the origin supports it |

## Automate it

- Use a Command Processor to collect the edge policy and origin TLS configuration.
- Use an AgentFlow to add public and origin checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Edge and origin are separate results.
- Vendor telemetry is not a substitute for your own check.
- A clean check does not prove every hostname, POP or origin.

## Sources

- [Fastly TLS documentation](https://www.fastly.com/documentation/guides/concepts/encryption-tls/)
- [Akamai TLS documentation](https://techdocs.akamai.com/)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl-s_client/)

## Next

- [Cloudflare](/library/quantum-secure/cloudflare/)
- [Nginx](/library/quantum-secure/nginx/)
- [OpenSSL](/library/quantum-secure/openssl/)
