> **Quick answer:** The server can negotiate a hybrid group while an old mobile client cannot. Test the client path and the trust store; a server check is not enough.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Android and iOS clients. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the mobile OS version, the app's TLS library and the trust store. A server test does not prove the app negotiates the group. Test a representative device and app build.

## Verify it

Use a network agent or a device test to inspect the negotiated group. Add the server endpoint on `quantum`/`quantumcert` for the server side. Record the OS and app version.

## Failure example

The server is hybrid, but an old app build bundles an older TLS library. The server check is green and the mobile client stays classical. Test the client build users actually run.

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

- [Windows Certstore](/library/quantum-secure/windows-certstore/)
- [Macos](/library/quantum-secure/macos/)
- [Certificates](/library/quantum-secure/certificates/)
