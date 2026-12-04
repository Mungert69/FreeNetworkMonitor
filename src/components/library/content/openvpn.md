> **Quick answer:** OpenVPN uses TLS for control and a separate data channel. Check the TLS mode, certificate chain and OpenSSL build, then test the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for OpenVPN. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the OpenVPN version, the TLS mode, the certificate chain and the linked OpenSSL. The control channel and data channel are separate. Test a real client connection, not only the server configuration.

## Verify it

Use a client with a 3.5+ OpenSSL and inspect the control-channel negotiation. Add the HTTPS management endpoint, if any, on `quantum`/`quantumcert`. Record the client and server versions.

## Failure example

The server is upgraded, but the client installer bundles an older OpenSSL. The server accepts hybrid clients and the old client stays classical. Test the client build users actually install.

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

- [Wireguard](/library/quantum-secure/wireguard/)
- [Ipsec](/library/quantum-secure/ipsec/)
- [Openssl](/library/quantum-secure/openssl/)
