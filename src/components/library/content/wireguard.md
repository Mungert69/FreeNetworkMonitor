> **Quick answer:** WireGuard is not TLS and has no TLS group setting. PQ protection for WireGuard is a separate protocol question; test only the management plane you can reach.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for WireGuard. It does not cover data at rest, code signing or QKD. It does not test the WireGuard tunnel as TLS.

## Understand the boundary

WireGuard uses Noise, not TLS. There is no `quantum` group to enable in the WireGuard interface. A TLS check of an HTTPS management page does not test the tunnel.

## Check the tunnel state

```bash
wg show
wg showconf wg0
ip addr show wg0
```

Record the interface, peers, allowed IPs and latest handshake. This is operational state, not a cryptographic readiness result.

## Check the management plane

If the management UI or API is HTTPS, test that endpoint separately:

```bash
openssl s_client -connect vpn.example.com:443 -servername vpn.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the HTTPS endpoint to `quantum`/`quantumcert` if it is in scope. Do not label the WireGuard tunnel as TLS-tested.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| HTTPS management hybrid | The tested management endpoint negotiated the group | Keep the check recurring |
| Tunnel is classical/Noise | The tunnel is outside the TLS check | State the boundary |
| Management classical | The HTTPS endpoint is the blocker | Fix the management TLS |
| Tunnel handshake fails | Keys, routes or peer config | Troubleshoot WireGuard separately |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| TLS check does not cover the tunnel | WireGuard is not TLS | Document the boundary |
| Management page is hybrid, tunnel is not | Separate protocols | Treat as separate controls |
| Handshake fails after a key change | Peer keys/routes | Check `wg show` |
| No handshake | Endpoint/firewall/NAT | Check connectivity |

## Automate it

- Use a Command Processor to collect `wg show` and the management endpoint.
- Use an AgentFlow to record the tunnel state and the HTTPS check.
- Use a Connect to repeat the management check and alert on regression.

## Limits

- WireGuard is not TLS.
- The tunnel and management plane are separate.
- A TLS check does not prove PQ protection for the tunnel.
- A clean check does not prove every peer or route.

## Sources

- [WireGuard protocol](https://www.wireguard.com/protocol/)
- [WireGuard documentation](https://www.wireguard.com/)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [OpenVPN](/library/quantum-secure/openvpn/)
- [IPsec](/library/quantum-secure/ipsec/)
- [OpenSSH](/library/quantum-secure/openssh/)
