> **Quick answer:** Certbot stores the key type and curve per certificate lineage. Run `certbot reconfigure` to test and save `secp384r1`, then renew once with `--new-key --force-renewal`. After that, plain `certbot renew` from cron or a systemd timer keeps using P-384.

P-384 is a stronger **classical** curve. It is not post-quantum. It raises the classical margin on the certificate key while hybrid ML-KEM protects key exchange and ML-DSA protects authentication. Keep those properties separate in your report.

## What this guide covers

This guide covers moving an existing Let's Encrypt certificate from ECDSA P-256 to ECDSA P-384 with Certbot. It applies to nginx, mail and any other service that reads the same Certbot lineage. It does not cover private PKI, ML-DSA certificates or TLS group selection.

## Check the current certificate

```bash
sudo certbot certificates
sudo openssl x509 \
  -in /etc/letsencrypt/live/example.com/fullchain.pem \
  -noout -subject -dates -text \
  | grep -E 'subject=|Public Key Algorithm|ASN1 OID|NIST CURVE'
```

A P-256 certificate shows:

```text
ASN1 OID: prime256v1
NIST CURVE: P-256
```

A P-384 certificate shows:

```text
ASN1 OID: secp384r1
NIST CURVE: P-384
```

## Reconfigure the lineage

`certbot reconfigure` runs a staging test and saves the new options. It does **not** replace the live certificate.

```bash
sudo certbot reconfigure \
  --cert-name example.com \
  --key-type ecdsa \
  --elliptic-curve secp384r1
```

`reconfigure` does not change the domains. It writes the options into:

```text
/etc/letsencrypt/renewal/example.com.conf
```

Expected lines:

```ini
key_type = ecdsa
elliptic_curve = secp384r1
```

## Reissue once

Apply the saved setting with one production issuance:

```bash
sudo certbot renew \
  --cert-name example.com \
  --new-key \
  --force-renewal
```

The deploy hook or a manual reload makes the service read the new file. For nginx:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

For Postfix and Dovecot:

```bash
sudo postfix reload
sudo doveadm reload
```

## Verify the live certificate

```bash
sudo openssl x509 \
  -in /etc/letsencrypt/live/example.com/fullchain.pem \
  -noout -text \
  | grep -E 'Public Key Algorithm|ASN1 OID|NIST CURVE'
```

Test the service, not only the file:

```bash
openssl s_client \
  -connect example.com:443 \
  -servername example.com \
  </dev/null 2>/dev/null \
  | openssl x509 -noout -text \
  | grep -E 'NIST CURVE|ASN1 OID'
```

For mail, use the right protocol:

```bash
openssl s_client -starttls smtp -connect mail.example.com:587 \
  -servername mail.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -text \
  | grep -E 'NIST CURVE|ASN1 OID'
```

## What cron does after this

Nothing extra. The renewal config is the source of truth.

```bash
certbot renew
```

will keep using P-384. You do **not** need `--key-type` or `--elliptic-curve` in cron. The flags were only for the migration and the one forced renewal.

`certbot renew` still respects the normal renewal window. It will not renew a certificate with 89 days left unless you force it.

## Chain and compatibility

For Let's Encrypt:

- A P-384 **leaf** remains on the ECDSA chain (`YE1`/`YE2` → `Root YE` → `ISRG Root X2`, cross-signed by `ISRG Root X1`).
- Switching from RSA to ECDSA changes the chain more than switching P-256 to P-384.
- Switching to RSA 3072 would move to the RSA chain (`YR1`/`YR2` → `Root YR` → `ISRG Root X1`).

P-384 is widely supported by modern browsers, OpenSSL, Java and .NET. A few very old Android 7 devices had P-384 signature-verification problems. If you support a legacy mail or embedded client base, test a representative client before rolling out.

Do not remove the old certificate or key until the new one is proven with a real client. Pinning the leaf or the intermediate will break on any key change, regardless of curve.

## Rate limits

`certbot reconfigure` uses the staging server and does not count against production duplicate-certificate limits. The `renew --force-renewal` issues one production certificate. Do not loop force-renewals to “test”; use a staging dry run or a second lineage if you need a rehearsal.

## Container and mail caveats

- In a container, run Certbot **inside** the container that owns the certificate and token.
- Mount the Cloudflare DNS token read-only; do not bake it into the image or a container export.
- Certbot’s post hook should reload Postfix and Dovecot, or reload them manually after the renewal.
- A container certificate lives in the writable layer unless it is on a volume. Persist it with the established backup process, or a restore will bring back the old curve.
- If a mail token is mounted from the host, a container backup will not contain the token. That is intentional.

## Rollback

Back up the Certbot state first:

```bash
sudo tar czf /root/letsencrypt-backup-$(date +%F).tgz /etc/letsencrypt
```

To return to P-256:

```bash
sudo certbot reconfigure \
  --cert-name example.com \
  --key-type ecdsa \
  --elliptic-curve secp256r1
sudo certbot renew --cert-name example.com --new-key --force-renewal
```

Reload the service. Each forced renewal counts against rate limits, so roll back only when the client evidence requires it.

## Limits

- P-384 is classical, not post-quantum.
- The certificate curve does not set the TLS key-exchange group.
- One certificate lineage at a time.
- The service must reload before clients see the new certificate.
- A clean certificate check does not prove every virtual host, origin or mail hop uses it.

## Next

- [Certificate lifecycle](/library/quantum-secure/certificates/)
- [nginx P-384 and hybrid groups](/library/quantum-secure/nginx-p384-hybrid/)
- [Mail TLS on P-384](/library/quantum-secure/mail-p384/)
