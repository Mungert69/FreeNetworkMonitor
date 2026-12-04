> **Quick answer:** A post-quantum CDN edge is not a post-quantum origin. Test the public hostname and the origin separately, then fix the server or proxy you control.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Fastly and Akamai. It does not cover data at rest, code signing or QKD.

## Fix it

Check the CDN's current TLS configuration and the origin TLS configuration. The CDN controls the edge hop; your origin controls the backend hop. Some CDNs expose origin key-exchange telemetry; use it as a lead, not as your evidence.

## Verify it

Run `openssl s_client -groups X25519MLKEM768` against the public hostname and the origin. If the origin is private, use an agent inside that network. Add both to the library checks.

## Failure example

The edge negotiates hybrid ML-KEM and the origin does not. The team assumes the CDN covers the whole path. Testing the origin exposes the classical backend; fix the origin library or proxy.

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

- [Cloudflare](/library/quantum-secure/cloudflare/)
- [Nginx](/library/quantum-secure/nginx/)
- [Openssl](/library/quantum-secure/openssl/)
