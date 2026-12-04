> **Quick answer:** DNS over TLS and HTTPS depend on certificates and the resolver path. Test the DoT/DoH endpoint and the client resolver, not only plain DNS.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for DNS. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the DoT/DoH endpoint, its certificate and the resolver configuration. Plain DNS is not encrypted. The client resolver may use a different path from the server's own resolver.

## Verify it

Use `openssl s_client` against the DoT port or an HTTPS check for DoH. Add the host on `quantum`/`quantumcert` from an agent that uses the resolver. Record the resolver and the agent.

## Failure example

The authoritative server is fine, but the client resolver uses plain DNS. The certificate check passes and the client path is unencrypted. Test the resolver the client actually uses.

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
- [Certificates](/library/quantum-secure/certificates/)
- [Openssl](/library/quantum-secure/openssl/)
