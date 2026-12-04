> **Quick answer:** IKEv2 and ESP have their own proposals. Check the IKE and ESP algorithms, certificate authentication and the peer path; TLS checks do not cover IPsec.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for IPsec and strongSwan. It does not cover data at rest, code signing or QKD, where those are separate controls.

## Fix it

Check the `ike` and `esp` proposals, the certificate authentication and the strongSwan version. IPsec does not use TLS groups. PQ support is a separate roadmap; do not map a TLS check onto an IPsec tunnel.

## Verify it

Use `ipsec statusall` for the established proposals and test the peer path. The product's TLS checks do not cover IPsec; use a Command Processor for the configuration inventory.

## Failure example

A team assumes a hybrid TLS check covers the IPsec VPN. It does not. The HTTPS portal is hybrid and the tunnel proposal is unchanged. State the boundary and treat IPsec separately.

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

- [Wireguard](/library/quantum-secure/wireguard/)
- [Openvpn](/library/quantum-secure/openvpn/)
- [Openssl](/library/quantum-secure/openssl/)
