> **Quick answer:** Segmentation limits where a compromised key or host can reach. Test the TLS terminator, the internal service hop, the management path and the default route separately. A post-quantum edge does not prove the internal network is segmented.

## What this guide covers

This guide covers what to check when you are asked whether a “quantum firewall” or network segmentation is ready. It applies to TLS terminators, internal service hops, management planes and egress paths you can reach from an agent. It does not cover firewall rule auditing, full topology discovery, data at rest or code signing.

## Define the term first

“Quantum firewall” is not a single product category. It usually means one of three things:

1. A TLS terminator that supports hybrid or post-quantum key exchange.
2. A segmentation design that limits lateral movement if a key or host is compromised.
3. A policy that separates management, data and user traffic.

Those are different claims. Test each one separately. A hybrid TLS result at the edge is not evidence for 2 or 3.

## What to check

| Path | Check | What it proves | What it does not prove |
| --- | --- | --- | --- |
| Edge or terminator | `quantum`, `openssl s_client -groups` | The tested TLS hop negotiated a group | Internal reachability or policy |
| Internal service hop | TCP, TLS or the protocol check from an internal agent | The tested service is reachable from that segment | Every segment or every port |
| Management plane | TCP/TLS check from a user segment | Whether the management port is reachable from that segment | That the firewall rule is intended |
| Default route or egress | `ip route`, `traceroute` | The path the agent uses | That the path is filtered or monitored |
| Identity path | LDAP, RADIUS or SSO endpoint check | The tested endpoint responds | The whole authentication flow |

Test from the segment that matters. A check from the public internet answers a different question from a check inside the user VLAN.

## Test the TLS hop

```bash
openssl s_client -connect service.example.com:443 \
  -servername service.example.com \
  -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -E 'Negotiated TLS1.3 group|Cipher is'
```

Expected when the tested terminator negotiates the hybrid group:

```text
Negotiated TLS1.3 group: X25519MLKEM768
```

This result covers the terminator you reached. It does not prove that the internal hop from the terminator to the application uses the same group.

## Test the internal path

From an agent inside the segment you care about:

```bash
ip route
ip neigh
ss -tlnp
```

```bash
traceroute service.internal.example
```

```bash
curl -sS -o /dev/null -w '%{http_code} %{time_total}\n' https://service.internal.example/
```

Record the source network, target, port and result. If the service is reachable from a user segment when it should only be reachable from an application segment, that is a segmentation finding. A TLS group result does not answer that question.

## Test the management plane

Management interfaces are often the highest-value path. Check whether the management port is reachable from a user or public segment, not only from the admin network.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://management.example.com/
```

```bash
openssl s_client -connect management.example.com:443 \
  -servername management.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -dates
```

A management interface that is reachable from the wrong segment is a segmentation problem even if its TLS configuration is perfect.

## What the result means

| Result | Meaning | Next step |
| --- | --- | --- |
| Hybrid group at the edge, classical internal hop | The hops differ | Fix the internal terminator or application |
| Management port reachable from a user segment | Segmentation may be too broad | Confirm the intended policy and restrict it |
| Internal service reachable only from the app segment | The tested path is separated | Test the next segment |
| Default route points through an unexpected gateway | Path differs from the design | Compare with the intended topology |
| TLS passes but the service is unreachable | The problem is reachability or policy, not TLS | Test the path and port |

## Failure modes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| “Segmented” because the edge is hybrid | Wrong property tested | Test internal reachability from each segment |
| Internal check from the public network | Wrong agent placement | Use an agent inside the segment |
| Management port open to users | Policy or rule error | Restrict the rule and re-test |
| TLS result used for WireGuard or IPsec | Wrong protocol | Use the VPN’s own tooling |
| No firewall rule evidence | Checks show reachability, not intent | Audit the rule set separately |

## Limits

- A reachability check does not prove the firewall rule is intended.
- Nmap shows exposed services on an authorised target, not the full policy.
- One agent answers for one segment and one path.
- A TLS result covers the tested hop, not data at rest or code signing.
- The assistant can run checks and diagnostics, but it does not read firewall rule sets.

## Sources

- [NIST SP 800-41 Rev. 1: Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final) — NIST, September 2009. Firewall policy and architecture.
- [NIST SP 800-207: Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final) — NIST, August 2020. Segmentation and policy enforcement.
- [NIST SP 800-115](https://csrc.nist.gov/pubs/sp/800/115/final) — NIST, September 2008. Planning and reporting technical tests.

## Next

- [TLS PQC layers](/library/quantum-secure/tls-pqc-layers/)
- [Turn checks into evidence](/library/quantum-secure/evidence/)
- [Quantum-secure WireGuard](/library/quantum-secure/wireguard/)
- [Quantum-secure IPsec](/library/quantum-secure/ipsec/)
