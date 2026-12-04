> **Quick answer:** LDAPS uses TLS, but the directory also depends on channel binding and certificate trust. Test the LDAPS endpoint and the client trust path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for AD and LDAP. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the LDAPS certificate, the DC's Schannel policy and the client trust store. Channel binding is a separate control; enabling it is not a PQ fix. Test the client path your applications use.

## Verify it

Use `openssl s_client -connect dc.example.com:636 -groups X25519MLKEM768` and a directory client probe. Add the host on `quantum`/`quantumcert` from an agent that can reach the DC.

## Failure example

The DC certificate is valid and trusted, but the client uses an old LDAP library with a classical library. The server check passes and the application stays classical. Test the client stack.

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

- [Keycloak](/library/quantum-secure/keycloak/)
- [Windows Certstore](/library/quantum-secure/windows-certstore/)
- [Openssl](/library/quantum-secure/openssl/)
