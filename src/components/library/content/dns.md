> **Quick answer:** DNS over TLS and HTTPS depend on certificates and the resolver path. Test the DoT/DoH endpoint and the client resolver, not only plain DNS.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for DNS. It does not cover data at rest, DNSSEC, code signing or QKD. Plain DNS is not encrypted.

## Check the resolver configuration

```bash
resolvectl status
cat /etc/resolv.conf
```

Record whether the client uses plain DNS, DoT or DoH. A server-side DoT endpoint does not prove the client resolver uses it.

## Verify DoT

```bash
openssl s_client -connect dns.example.com:853 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify DoH

```bash
curl -sS --doh-url https://dns.example.com/dns-query \
  https://example.com/ -o /dev/null -w '%{http_code}\n'
```

Use `openssl s_client` against the DoH hostname for the TLS group. A successful HTTP status does not prove the group.

## Check the client path

Test the resolver the application uses. A browser, OS resolver, container and application can use different DNS paths. Add the resolver endpoint to `quantum`/`quantumcert` where reachable.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| DoT/DoH endpoint hybrid, client uses it | The tested resolver path negotiated the group | Keep the checks recurring |
| Endpoint hybrid, client uses plain DNS | The client path is unencrypted | Configure DoT/DoH |
| Endpoint classical | The resolver or proxy is the blocker | Fix the endpoint |
| Trust failure | Certificate/hostname | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Server DoT works, client uses plain DNS | Resolver config | Configure the client |
| DoH HTTP works, group is classical | Different TLS config | Check the endpoint |
| Container resolver differs | Container DNS config | Test inside the container |
| Certificate failure | Chain/hostname | Fix the certificate |

## Automate it

- Use a Command Processor to collect the resolver configuration and endpoint.
- Use an AgentFlow to add DoT/DoH checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Plain DNS, DoT and DoH are separate.
- Client and server resolver paths can differ.
- A clean check does not prove every client or resolver.

## Sources

- [RFC 7858 DNS over TLS](https://www.rfc-editor.org/rfc/rfc7858)
- [RFC 8484 DNS over HTTPS](https://www.rfc-editor.org/rfc/rfc8484)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Cloudflare](/library/quantum-secure/cloudflare/)
- [Certificates](/library/quantum-secure/certificates/)
- [OpenSSL](/library/quantum-secure/openssl/)
