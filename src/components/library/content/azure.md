> **Quick answer:** Front Door terminates TLS at the edge; the origin connection is separate. Check the Front Door TLS policy and the origin server, then test both.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Azure Front Door. It does not cover data at rest, code signing or QKD.

## Fix it

Check the Front Door endpoint's minimum TLS version and cipher suite policy, then check the origin TLS configuration. Front Door can only negotiate what the origin supports on the backend hop. Test the public hostname and the origin separately.

## Verify it

Use `openssl s_client -groups X25519MLKEM768` against the public hostname and the origin. Record the agent and the hop. Add `quantum` and `quantumcert` for recurring evidence.

## Failure example

The public endpoint is hybrid, but the App Service or VM origin still links an older OpenSSL. The edge is green and the origin is classical. Fix the origin or terminate TLS on a proxy you control.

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
