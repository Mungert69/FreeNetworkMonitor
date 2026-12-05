> **Quick answer:** OpenSSH 10.6p2 is the first widely packaged OpenSSH with a hybrid ML-DSA-44 plus Ed25519 key type. ML-KEM has been the default key exchange since OpenSSH 10.0. Install 10.6p2, allow `ssh-mldsa44-ed25519`, and verify the key exchange and the authentication separately.

OpenSSH has two independent post-quantum stories. The **key exchange** protects the session secret and has used hybrid ML-KEM since OpenSSH 10.0. **Host and user authentication** use signatures; the current hybrid option is `ssh-mldsa44-ed25519`, added in OpenSSH 10.6. A server can have one without the other.

## What this guide covers

This guide covers OpenSSH key exchange and public-key authentication on a Debian 13 host you control. It does not cover TLS, data at rest, code signing or QKD. The product's `quantum` endpoint tests TLS, not SSH; use `ssh -vv` and the SSH configuration for this migration.

## The two halves

| Layer | What it protects | Current OpenSSH option |
|---|---|---|
| Key exchange | The session key | `mlkem768x25519-sha256` (ML-KEM-768 + X25519) |
| Host authentication | Proves the server's identity | `ssh-mldsa44-ed25519` (ML-DSA-44 + Ed25519) |
| User authentication | Proves the user's identity | `ssh-mldsa44-ed25519` |
| SSH CA | Signs host or user certificates | `ssh-mldsa44-ed25519` |

ML-KEM is not a host key, and ML-DSA is not a key exchange. The hybrid names combine a PQ algorithm with a classical one so the connection fails safely if either side lacks support.

## Check what you have

```bash
ssh -V
sshd -V
ssh -Q kex | grep -i mlkem
ssh -Q key | grep -i mldsa
```

OpenSSH 10.0p2 shows `mlkem768x25519-sha256` but no ML-DSA key type. OpenSSH 10.6p2 shows both.

On the server, check the effective configuration:

```bash
sudo sshd -T | grep -iE 'kexalgorithms|hostkeyalgorithms|pubkeyacceptedalgorithms|casignaturealgorithms'
```

## Install OpenSSH 10.6p2 on Debian 13

Debian 13 ships OpenSSH 10.0p2. The backport is:

```text
1:10.6p2-1~bpo13+1
```

Enable `trixie-backports` if it is not already configured, then install the OpenSSH packages:

```bash
sudo apt-get update
sudo apt-get -t trixie-backports install \
  openssh-server openssh-client openssh-sftp-server openssh-common
```

For a remote server, do not let the package restart sshd before you have tested the new binary. A safe pattern is:

```bash
# Stop apt from restarting sshd during the install
printf '#!/bin/sh\nexit 101\n' | sudo tee /usr/sbin/policy-rc.d
sudo chmod 755 /usr/sbin/policy-rc.d

sudo DEBIAN_FRONTEND=noninteractive apt-get \
  -t trixie-backports install -y \
  -o Dpkg::Options::=--force-confold \
  openssh-server openssh-client openssh-sftp-server openssh-common

# Test the new binary on a spare port while the old listener stays up
sudo sshd -t
sudo /usr/sbin/sshd -p 2222 -o PidFile=/run/sshd-test.pid -f /etc/ssh/sshd_config
ssh-keyscan -T 5 -p 2222 127.0.0.1

sudo kill "$(cat /run/sshd-test.pid)"
sudo rm -f /usr/sbin/policy-rc.d /run/sshd-test.pid

sudo systemctl restart ssh
```

Keep one SSH session open and have console access before restarting. Existing sessions usually survive, but new connections can fail if the new configuration is wrong.

## Generate the ML-DSA host key

The package may generate it during installation. Check:

```bash
sudo ls -l /etc/ssh/ssh_host_mldsa44_ed25519_key*
sudo ssh-keygen -lf /etc/ssh/ssh_host_mldsa44_ed25519_key.pub
```

If it is missing:

```bash
sudo ssh-keygen -t mldsa44-ed25519 \
  -f /etc/ssh/ssh_host_mldsa44_ed25519_key -N ''
```

The public key type appears as `ssh-mldsa44-ed25519` in `ssh-keyscan`. The existing Ed25519 host key is unchanged, so clients that do not support ML-DSA can keep using it.

## Allow ML-DSA user keys

Add the new key type without removing the classical ones:

```bash
sudo nano /etc/ssh/sshd_config.d/00-mldsa.conf
```

```text
PubkeyAcceptedAlgorithms +ssh-mldsa44-ed25519,ssh-mldsa44-ed25519-cert
CASignatureAlgorithms +ssh-mldsa44-ed25519
```

The `+` appends to the compiled defaults, so RSA, Ed25519 and ECDSA user keys still work.

Use `00-mldsa.conf`, not `60-mldsa.conf`, when cloud-init or another drop-in also sets these options. `sshd_config` reads `Include /etc/ssh/sshd_config.d/*.conf` at the top, and for most options the **first value wins**. A file that sorts earlier is the reliable override.

```bash
sudo sshd -t
sudo systemctl reload ssh
sudo sshd -T | grep -i pubkeyacceptedalgorithms
```

The effective list must contain `ssh-mldsa44-ed25519`. If it does not, find the file that sets `PubkeyAcceptedAlgorithms` first:

```bash
sudo grep -RIn 'PubkeyAcceptedAlgorithms' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/
```

## Generate and install a user key

On the client:

```bash
ssh-keygen -t mldsa44-ed25519 -f ~/.ssh/id_mldsa44_ed25519
ssh-keygen -lf ~/.ssh/id_mldsa44_ed25519.pub
```

The fingerprint line ends with `(MLDSA44-ED25519)`. Append it to the server:

```bash
ssh-copy-id -i ~/.ssh/id_mldsa44_ed25519.pub -p 50022 user@server
```

Test with the key explicitly:

```bash
ssh -vvv -i ~/.ssh/id_mldsa44_ed25519 \
  -o IdentitiesOnly=yes \
  -o PreferredAuthentications=publickey \
  -p 50022 user@server
```

Look for:

```text
debug1: kex: algorithm: mlkem768x25519-sha256
debug1: Offering public key: ... ssh-mldsa44-ed25519
debug1: Server accepts key: ... ssh-mldsa44-ed25519
Authenticated to server ... using "publickey"
```

On the server, the auth log should show the key type:

```bash
sudo journalctl -u ssh --since '-10 min' | grep -iE 'Accepted|Failed|mldsa'
```

## Enforce ML-DSA-only user authentication

Only do this after the ML-DSA login works. Keep a second session open while you change the policy.

Replace the additive drop-in with an explicit list:

```text
PubkeyAcceptedAlgorithms ssh-mldsa44-ed25519,ssh-mldsa44-ed25519-cert
CASignatureAlgorithms ssh-mldsa44-ed25519
```

Then:

```bash
sudo sshd -t
sudo systemctl reload ssh
```

Test a new login. The old RSA/Ed25519 user key is rejected for new connections. Existing sessions remain authenticated.

If you also want ML-DSA host authentication and hybrid-only key exchange:

```text
HostKeyAlgorithms ssh-mldsa44-ed25519,ssh-mldsa44-ed25519-cert
KexAlgorithms mlkem768x25519-sha256,sntrup761x25519-sha512
```

That is stricter and will reject older clients. Keep a classical fallback until every controlled client has OpenSSH 10.6p2.

## Common failures

| Symptom | Likely cause |
|---|---|
| `Bad key types '+ssh-mldsa44-ed25519'` | sshd is still OpenSSH 10.0p2; upgrade first |
| `sshd -T` does not list the key type | The drop-in is missing or an earlier file sets the option |
| Public key fails and the server asks for a password | The key type is not accepted, or password auth is still enabled |
| Clients see a different host key | The new ML-DSA host key is preferred; distribute it or pin the algorithm |
| `ChallengeResponseAuthentication yes` appears | Deprecated alias for `KbdInteractiveAuthentication`; remove it |

Cloud-init often writes `PasswordAuthentication yes` to `50-cloud-init.conf`. Because the include is first, that value wins over a later `PasswordAuthentication no`. Override it with an earlier drop-in or fix the cloud-init source.

## Rollback

Keep the previous drop-in and a copy of `/etc/ssh`.

```bash
sudo rm -f /etc/ssh/sshd_config.d/00-mldsa.conf
sudo sshd -t
sudo systemctl reload ssh
```

Removing the additive drop-in restores the previous algorithm list. If you also upgraded packages, the server still runs 10.6p2, but classical authentication works again. Keep the old `.deb` packages if you need to downgrade the binary.

## Limits

- One server, one SSH port and one client path per test.
- Existing sessions are not a test of new connections.
- ML-DSA is a hybrid signature scheme based on an IETF draft; key and certificate formats may change.
- ML-KEM hybrid KEX still includes a classical X25519 component.
- SSH checks are separate from TLS, data-at-rest and code-signing checks.

## Next

- [OpenSSH](/library/quantum-secure/openssh/)
- [Debian and Ubuntu](/library/quantum-secure/debian-ubuntu/)
- [Certificate lifecycle](/library/quantum-secure/certificates/)
