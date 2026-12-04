> **Quick answer:** Node bundles its own OpenSSL. Check the Node version and the TLS context, then verify the negotiated group from the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Node.js. It does not cover data at rest, code signing or QKD.

## Fix it

Run `node -p process.versions.openssl` and check the Node release. Set `ecdhCurve` on `tls.createSecureContext` if you need an explicit group list; include `X25519MLKEM768` first. A reverse proxy may terminate TLS before Node.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the service. For a Node client, run a TLS probe with the same Node build. Add the host on `quantum`/`quantumcert`.

## Failure example

Node is upgraded on the host, but the service runs in a container with an older Node image. The host test passes and the container stays classical. Rebuild the image with the current Node base.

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

- [Java](/library/quantum-secure/java/)
- [Dotnet](/library/quantum-secure/dotnet/)
- [Openssl](/library/quantum-secure/openssl/)
