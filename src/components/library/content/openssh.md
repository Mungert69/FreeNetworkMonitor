> **Quick answer:** OpenSSH uses SSH key exchange, not TLS. Check the KEX algorithms and the client path; the product's quantum endpoint does not test SSH.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for OpenSSH. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check `ssh -Q kex` on the client and server, and the `KexAlgorithms` configuration. OpenSSH's post-quantum work is in SSH KEX (for example sntrup761x25519), not TLS. The product's `quantum` endpoint cannot test SSH directly.

## Verify it

Run `ssh -vv` and inspect the negotiated KEX, or `ssh -Q kex` for the available list. Use a Command Processor to inventory the sshd configuration. Record the client and server versions.

## Failure example

The server offers a PQ KEX, but the client is old and selects a classical one. The server configuration looks correct. Test the client and server together, not the server alone.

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

- [Quantum-safe OpenSSH with ML-DSA and ML-KEM](/library/quantum-secure/openssh-mldsa/)
- [Linux Openssl](/library/quantum-secure/linux-openssl/)
- [Openssl](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
