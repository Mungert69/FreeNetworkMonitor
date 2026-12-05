> **Quick answer:** SMTP TLS is hop-by-hop. Check the submission listener, the MX path and the certificate; a public check does not prove every relay uses a hybrid group.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Postfix. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check `smtpd_tls_security_level`, the certificate files and the linked OpenSSL. For outbound SMTP, the MX path is controlled by the receiving server. Test your submission listener and a representative MX path separately.

## Verify it

Use `openssl s_client -starttls smtp -groups X25519MLKEM768` against the submission port and an MX host. Add the host on `quantum`/`quantumcert` from an agent that can reach it.

## Failure example

The submission listener is hybrid, but a relay in the MX path is classical. The first hop is green and the end-to-end path is not. Test each hop you care about.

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

- [Mail TLS on P-384](/library/quantum-secure/mail-p384/)
- [Exchange](/library/quantum-secure/exchange/)
- [Openssl](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
