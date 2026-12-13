> **Quick answer:** SMTP TLS is hop-by-hop. Check the submission listener, the MX path and the certificate; a public check does not prove every relay uses a hybrid group.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Postfix. It does not cover data at rest, DKIM, SPF, DMARC or QKD. It does not prove the security of a recipient’s mail server.

## Check the listener configuration

```bash
postconf -n | grep -E 'smtpd_tls|smtp_tls|smtpd_tls_chain_files|smtpd_tls_cert_file|smtpd_tls_key_file'
postconf -d | grep -E 'smtpd_tls|smtp_tls'
ldd $(command -v smtpd) | grep -i ssl
```

The submission listener and the outbound SMTP client are separate. `smtpd_tls_security_level` controls inbound TLS; `smtp_tls_security_level` controls outbound TLS. The linked OpenSSL and its configuration decide the offered groups.

## Check the certificate chain

Inspect `smtpd_tls_chain_files` or the certificate/key settings. The chain must be complete and the hostname must match. A valid certificate does not prove a hybrid key exchange.

## Verify the submission listener

```bash
openssl s_client -starttls smtp -connect mail.example.com:587 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify an MX path

```bash
openssl s_client -starttls smtp -connect mx.example.com:25 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Test each hop you care about. A submission success does not prove the outbound relay or the recipient’s MX uses the group.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Submission and MX hybrid | Both tested hops negotiated the group | Keep the checks recurring |
| Submission hybrid, MX classical | Only your listener is protected | Check the relay/recipient |
| Listener classical | The linked OpenSSL/config does not offer the group | Check the Postfix host |
| Certificate failure | Chain, hostname or trust issue | Fix the certificate first |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Submission works, outbound does not | Different TLS settings/path | Check `smtp_tls_*` and the MX |
| Certificate is valid but handshake fails | Chain or hostname mismatch | Check the served chain |
| `smtpd_tls_security_level` is `none` | TLS not offered | Enable the required level |
| One relay is classical | Hop-by-hop path | Test each hop |

## Automate it

- Use a Command Processor to collect the Postfix version, linked OpenSSL and TLS settings.
- Use an AgentFlow to add submission and MX checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- SMTP TLS is hop-by-hop.
- Certificate and key exchange are separate.
- A clean check does not prove every relay or recipient.

## Sources

- [Postfix TLS support](https://www.postfix.org/TLS_README.html)
- [Postfix configuration parameters](https://www.postfix.org/postconf.5.html)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Mail TLS on P-384](/library/quantum-secure/mail-p384/)
- [Exchange](/library/quantum-secure/exchange/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
