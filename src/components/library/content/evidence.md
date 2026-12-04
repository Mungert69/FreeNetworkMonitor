> **Quick answer:** A migration record needs target, agent, date, result and scope. Use reports and history to show what was tested and what remains classical.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Evidence and migration reporting. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Record the target, endpoint, agent, timestamp and result for every check. Keep the scope and exclusions. A clean result is evidence, not a certification. Use reports to show the trend and the gaps.

## Verify it

Use `get_host_data` for the latest result, the chart for history and the weekly report for the summary. Add the key services to a Connect so the evidence stays current.

## Failure example

A report shows a green certificate and the team calls the service migration-complete. The key exchange was never tested and the origin was not in scope. Record what was actually checked.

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

- [Certificates](/library/quantum-secure/certificates/)
- [Openssl](/library/quantum-secure/openssl/)
- [Cloudflare](/library/quantum-secure/cloudflare/)
