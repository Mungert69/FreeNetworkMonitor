> **Quick answer:** Mail TLS is hop-by-hop. Reissue the certificate on P-384, reload Postfix and Dovecot, then verify STARTTLS on 25/587 and TLS on 465/993. A P-384 certificate is classical; it does not set the key-exchange group, so test that separately.

Postfix and Dovecot read the same certificate files but cache them at startup. The certificate can be correct on disk and still be wrong on the listener until the service reloads. The test is the protocol handshake, not the file timestamp.

## What this guide covers

This guide covers the mail TLS certificate for Postfix and Dovecot: the paths, the reload, and the protocol checks. It does not cover SPF, DKIM, DMARC, MTA-STS, DANE or data at rest. It does not make a classical P-384 certificate post-quantum.

## Check the current paths

On the mail host or inside the mail container:

```bash
postconf -n | grep -iE 'smtpd_tls_(cert|key)_file|smtpd_tls_security_level'
doveconf -n | grep -iE 'ssl_cert|ssl_key|ssl ='
```

A typical pair:

```text
/etc/postfix/main.cf:
smtpd_tls_cert_file = /etc/letsencrypt/live/mail.example.com/fullchain.pem
smtpd_tls_key_file  = /etc/letsencrypt/live/mail.example.com/privkey.pem

/etc/dovecot/conf.d/10-ssl.conf:
ssl_cert = </etc/letsencrypt/live/mail.example.com/fullchain.pem
ssl_key  = </etc/letsencrypt/live/mail.example.com/privkey.pem
```

Check the served curve:

```bash
openssl x509 \
  -in /etc/letsencrypt/live/mail.example.com/fullchain.pem \
  -noout -subject -dates -text \
  | grep -E 'subject=|Public Key Algorithm|ASN1 OID|NIST CURVE'
```

## Reissue on P-384

Use Certbot on the mail host or inside the container that owns the lineage. The P-384 procedure is in the certificate guide:

```bash
certbot reconfigure \
  --cert-name mail.example.com \
  --key-type ecdsa \
  --elliptic-curve secp384r1

certbot renew \
  --cert-name mail.example.com \
  --new-key \
  --force-renewal
```

If the container has a post hook, it runs after a successful issuance. A common post hook is:

```sh
postfix reload
doveadm reload
```

If your setup has no hook, run those commands yourself.

## Reload without dropping clients

```bash
postfix reload
doveadm reload
```

Existing SMTP and IMAP sessions normally survive a reload. New connections use the new certificate. If Dovecot reload fails, a restart is the fallback, but plan for a short interruption.

## Verify every mail listener

Submission with STARTTLS:

```bash
openssl s_client -starttls smtp \
  -connect mail.example.com:587 \
  -servername mail.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -text \
  | grep -E 'subject=|NIST CURVE|ASN1 OID'
```

SMTP with STARTTLS:

```bash
openssl s_client -starttls smtp \
  -connect mail.example.com:25 \
  -servername mail.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -text \
  | grep -E 'subject=|NIST CURVE|ASN1 OID'
```

SMTPS:

```bash
openssl s_client -connect mail.example.com:465 \
  -servername mail.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -text \
  | grep -E 'subject=|NIST CURVE|ASN1 OID'
```

IMAPS:

```bash
openssl s_client -connect mail.example.com:993 \
  -servername mail.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -text \
  | grep -E 'subject=|NIST CURVE|ASN1 OID'
```

Expected for P-384:

```text
ASN1 OID: secp384r1
NIST CURVE: P-384
```

## Check the key exchange separately

The certificate curve is not the key-exchange group. On a P-384 certificate you can still negotiate `X25519MLKEM768` or a P-256 classical group.

```bash
openssl s_client -connect mail.example.com:993 \
  -servername mail.example.com </dev/null 2>/dev/null \
  | grep -E 'Negotiated TLS1.3 group|Server Temp Key|Cipher is|Protocol'
```

To test a specific group:

```bash
openssl s_client -connect mail.example.com:993 \
  -servername mail.example.com \
  -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -E 'Negotiated TLS1.3 group|Cipher is|alert|error'
```

Record the result for the certificate and the session separately. A P-384 certificate does not prove a PQ key exchange.

## Client compatibility

P-384 is widely supported by modern Outlook, Thunderbird, iOS and Android clients. A very old client or scanner may not handle P-384 signatures; test a representative client before changing the public MX or submission path.

Keep the previous certificate files until a real send and receive test passes. A successful `openssl s_client` is not the same as a mail client completing authentication and delivery.

## Container persistence and token handling

If the mail server runs in a container:

- The certificate lives in the container writable layer unless it is on a volume.
- The DNS API token used by Certbot should be mounted read-only from the host, not baked into the image.
- A container export or backup should contain an empty placeholder for the token, not the token itself.
- After a certificate change, run the established backup process or wait for the scheduled backup so a restore does not bring back the previous curve.
- Keep the old certificate and key in a root-only backup until the new one is proven.

## What can go wrong

- Certbot renewed the file but Postfix or Dovecot was not reloaded.
- Postfix and Dovecot point at different paths; only one was updated.
- The service reads a wildcard or a different hostname certificate than the one you checked.
- The container was recreated from an older image and reverted the certificate.
- A deploy hook fails after issuance; the certificate is new but the listener still uses the old one.
- The certificate is P-384 while the session falls back to a classical group; that is expected and separate.

## Rollback

Keep a root-only copy of the certificate lineage and the service configuration:

```bash
tar czf /root/mail-tls-backup-$(date +%F).tgz /etc/letsencrypt
```

To return to P-256:

```bash
certbot reconfigure \
  --cert-name mail.example.com \
  --key-type ecdsa \
  --elliptic-curve secp256r1
certbot renew --cert-name mail.example.com --new-key --force-renewal
postfix reload
doveadm reload
```

Verify the old curve on every listener before you rely on it.

## Limits

- One listener, one port and one client path per test.
- The certificate does not set the key-exchange group.
- SMTP is hop-by-hop; a hybrid submission listener does not prove every relay is hybrid.
- P-384 is classical, not post-quantum.
- A clean handshake does not prove delivery, authentication or mailbox access.

## Next

- [Postfix](/library/quantum-secure/postfix/)
- [Certificate lifecycle](/library/quantum-secure/certificates/)
- [Move a Let’s Encrypt certificate to P-384](/library/quantum-secure/p384-letsencrypt/)
