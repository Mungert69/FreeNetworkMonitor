> **Quick answer:** MQTT TLS depends on the broker listener and the client trust store. Check the listener, the certificate and the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for MQTT. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the MQTT broker listener TLS settings, the certificate and the client trust store. A broker can expose TLS on one port and plaintext on another. Test the port the devices use.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the TLS listener. For a device client, test its trust store and MQTT library. Add the host on `quantum`/`quantumcert`.

## Failure example

The broker is upgraded, but the device client is old and falls back to a classical group. The broker test passes and the fleet is mixed. Test a representative device.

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

- [Openssl](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
- [Docker](/library/quantum-secure/docker/)
