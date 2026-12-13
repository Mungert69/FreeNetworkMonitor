> **Quick answer:** OpenSSH uses SSH key exchange, not TLS. Check the KEX algorithms and the client path; the product's quantum endpoint does not test SSH.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for OpenSSH. It does not cover data at rest, code signing or QKD. It does not test TLS; OpenSSH uses its own protocol.

## Check the available KEX algorithms

On the client and server:

```bash
ssh -Q kex
sshd -T | grep -i kex
```

Look for a hybrid KEX such as `sntrup761x25519-sha512` or a current ML-KEM hybrid. The exact list depends on the OpenSSH version. Record both client and server versions.

## Check the configuration

Inspect `KexAlgorithms`, `HostKeyAlgorithms` and `PubkeyAcceptedAlgorithms` in `sshd_config` and the client config. An explicit list can remove the hybrid algorithm. Keep a classical fallback during migration.

## Verify the connection

```bash
ssh -vv user@host 2>&1 | grep -i -E 'kex|host key|authenticated'
```

Record the negotiated KEX and host-key algorithm. The server can offer a PQ KEX while an old client selects a classical one; test the pair.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Client and server select hybrid KEX | The tested SSH pair negotiated it | Keep the checks recurring |
| Server offers, client selects classical | Client config/version | Update/test the client |
| Server does not offer | Server version/config | Check `sshd -T` |
| Host key is classical | KEX and host-key signatures are separate | Check host-key algorithms |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| `ssh -Q kex` lacks the hybrid | Older OpenSSH | Upgrade or use a supported backport |
| Client selects classical | Client config/version | Check the client list |
| Server works, automation fails | Different client library | Test the automation path |
| Host key is classical | Signature vs KEX | Check host-key algorithms |

## Automate it

- Use a Command Processor to collect the OpenSSH versions and effective KEX lists.
- Use an AgentFlow to inventory servers and record the negotiated KEX.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- SSH is not TLS; the `quantum` endpoint does not test it.
- KEX and host-key signatures are separate.
- Client and server can select different algorithms.
- A clean check does not prove every user, host or automation client.

## Sources

- [OpenSSH release notes](https://www.openssh.com/releasenotes.html)
- [OpenSSH ssh_config](https://man.openbsd.org/ssh_config)
- [OpenSSH sshd_config](https://man.openbsd.org/sshd_config)

## Next

- [Quantum-safe OpenSSH with ML-DSA and ML-KEM](/library/quantum-secure/openssh-mldsa/)
- [Linux OpenSSL](/library/quantum-secure/linux-openssl/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
