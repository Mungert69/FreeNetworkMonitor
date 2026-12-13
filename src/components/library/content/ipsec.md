> **Quick answer:** IKEv2 and ESP have their own proposals. Check the IKE and ESP algorithms, certificate authentication and the peer path; TLS checks do not cover IPsec.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for IPsec and strongSwan. It does not cover data at rest, code signing or QKD. IPsec does not use TLS groups.

## Check the version and proposals

```bash
ipsec version
ipsec statusall
swanctl --list-conns
```

Inspect the `ike` and `esp` proposals in the connection configuration. IKE and ESP are separate phases. A strong IKE proposal does not prove the ESP proposal, and a TLS check does not cover either.

## Check certificate authentication

```bash
ipsec listcerts
```

Confirm the certificate chain, identity and trust. A valid certificate does not prove a post-quantum proposal; IPsec PQ support is a separate protocol/product roadmap.

## Verify the peer path

Use `ipsec statusall` or `swanctl --list-sas` to see the established proposals. Test from the peer network, not only the local host. Record both peers and the negotiated algorithms.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| IKE and ESP use the intended proposals | The tested tunnel negotiated them | Keep the checks recurring |
| IKE strong, ESP weak | Separate phases | Fix the ESP proposal |
| Certificate valid, proposal classical | Certificate and proposal are separate | Review the proposal |
| Tunnel fails | Peer, proposal or certificate mismatch | Check both peers |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| TLS check is green, IPsec is not | Different protocols | Test IPsec separately |
| IKE works, ESP does not | Proposal mismatch | Check both phases |
| Certificate error | Chain/identity | Check the peer certificate |
| Only one peer works | Different configuration | Test both peers |

## Automate it

- Use a Command Processor to collect the strongSwan version, connection config and proposals.
- Use an AgentFlow to inventory peers and record the established proposals.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- IPsec is not TLS; the `quantum` endpoint does not test it.
- IKE and ESP are separate phases.
- Certificate and proposal are separate.
- A clean check does not prove every peer or tunnel.

## Sources

- [strongSwan documentation](https://docs.strongswan.org/)
- [RFC 7296 IKEv2](https://www.rfc-editor.org/rfc/rfc7296)
- [NIST IPsec guidance](https://csrc.nist.gov/)

## Next

- [WireGuard](/library/quantum-secure/wireguard/)
- [OpenVPN](/library/quantum-secure/openvpn/)
- [OpenSSL](/library/quantum-secure/openssl/)
