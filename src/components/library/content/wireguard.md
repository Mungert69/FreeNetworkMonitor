> **Quick answer:** WireGuard is not TLS and has no TLS group setting. PQ protection for WireGuard is a separate protocol question; test only the management plane you can reach.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for WireGuard. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

WireGuard uses Noise, not TLS. There is no `quantum` group to enable in the WireGuard interface. If you need PQ protection, treat it as a protocol and product decision, not a TLS configuration change. The product can test the management plane or an HTTPS endpoint in front of it.

## Verify it

Use `wg show` for the tunnel state and test any HTTPS management endpoint with `openssl s_client`/`quantum`. Do not describe a WireGuard tunnel as TLS-tested.

## Failure example

A team expects the TLS quantum check to cover WireGuard. It does not; the tunnel uses Noise. The management endpoint is hybrid, but the tunnel is outside the check. State the boundary.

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

- [Openvpn](/library/quantum-secure/openvpn/)
- [Ipsec](/library/quantum-secure/ipsec/)
- [Openssh](/library/quantum-secure/openssh/)
