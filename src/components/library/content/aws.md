> **Quick answer:** CloudFront can protect the browser edge while the ALB or origin stays classical. Check the edge policy and the listener/origin separately, and fix the hop you control.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for AWS. It does not cover data at rest, code signing or QKD.

## Fix it

Check the CloudFront distribution's current TLS security policy, then check the ALB listener or origin TLS policy. AWS controls the edge; the ALB, EC2 origin or on-premises server is yours. Use an agent outside AWS for the public hostname and an agent in the VPC for the origin.

## Verify it

Run `openssl s_client` with `-groups X25519MLKEM768` against the public hostname and the ALB/origin hostname. Add both to the library checks so the two hops are separate results.

## Failure example

A public test negotiates hybrid ML-KEM, but the ALB listener uses an older TLS policy and the origin stays classical. The edge result hides the backend. Fixing the listener policy and origin library closes the hop that matters.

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
