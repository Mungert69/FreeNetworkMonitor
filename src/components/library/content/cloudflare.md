> **Quick answer:** Cloudflare can protect the browser-to-edge hop while the origin stays classical. Test both hops separately and fix the origin you control.

Cloudflare can protect the browser-to-edge hop with hybrid post-quantum key exchange while the edge-to-origin hop stays classical. That is the gap that matters: a post-quantum padlock in the browser is not proof that your origin negotiated the same group.

## What this guide covers

It covers the two TLS hops in a Cloudflare-fronted site: browser to edge, and edge to origin. It does not cover data at rest, code signing or QKD. A hybrid edge session does not make the origin certificate post-quantum.

## The two hops

| Hop | Who terminates TLS | What to test |
|---|---|---|
| Browser to Cloudflare edge | Cloudflare | The public hostname from an external agent |
| Cloudflare edge to origin | Your origin or tunnel | The origin hostname from a reachable agent |

Cloudflare's own telemetry has shown roughly 70% of browser traffic to its edge using hybrid ML-KEM, while only around 15% of origin connections did. The exact numbers move; the architectural point does not. The edge and the origin are separate results.

## Test the public hostname

From an agent outside your network:

- Add the hostname on `quantum` to test the key exchange.
- Add it on `quantumcert` to inspect the certificate.
- Add it on `https` for trust and expiry.

This is the experience your visitors get. It is not the origin result.

## Test the origin

The origin may be reachable only from your network. Use an agent inside that network, or a host that can route to the origin, and test the origin hostname or IP directly.

If the origin is behind Cloudflare Tunnel, the public hostname does not resolve to the origin in the usual way. Test the tunnel's origin side or the service the tunnel forwards to; document which hop you measured.

## Read Cloudflare's origin telemetry

Cloudflare exposes origin key-exchange information in its analytics for some plans and configurations. Look for the origin TLS key-exchange group field and compare it with the edge. If the origin shows a classical group, the edge being hybrid does not fix it.

Do not treat a dashboard label as a substitute for your own check. The label is vendor telemetry; your check is evidence from a known agent and date.

## Fix the hop you own

Cloudflare controls the edge. You control the origin.

- If the origin is nginx, follow [Quantum-secure nginx](/library/quantum-secure/nginx/).
- If the origin is Apache, follow [Quantum-secure Apache httpd](/library/quantum-secure/apache/).
- If the origin is IIS, follow [Quantum-secure Windows and IIS](/library/quantum-secure/windows-iis/).
- If the origin is a managed service, ask the provider which groups it supports and how to enable them.

A CDN can only negotiate what the origin supports. Enabling a setting at the edge does not upgrade the origin library.

## Verify with Ready for Quantum

| Check | Target | What it proves |
|---|---|---|
| `quantum` | Public hostname | The browser-to-edge hop |
| `quantum` | Origin hostname/IP | The edge-to-origin hop, if reachable |
| `quantumcert` | Public hostname | The edge certificate |
| `quantumcert` | Origin | The origin certificate |
| `https` | Both | Trust and expiry on each hop |

Use two agents where possible: one external, one inside the origin network. Record the agent with each result.

## What can go wrong

- You test only the public hostname and assume the origin is covered.
- The origin is not reachable from the chosen agent.
- Cloudflare Tunnel changes the path you think you are testing.
- The edge certificate is current while the origin certificate is not.
- The origin supports the group but its library is older than 3.5.

## Version matrix

| Hop | What to test | What it proves |
|---|---|---|
| Browser to edge | Public hostname | The visitor session |
| Edge to origin | Origin host/IP | The hop you control |
| Edge certificate | `quantumcert` | The edge identity |
| Origin certificate | `quantumcert` | The origin identity |

## Failure example

The public hostname negotiates hybrid ML-KEM, so the team assumes the origin is covered. The origin test shows a classical group because the origin nginx links an older OpenSSL. Fixing the origin is the only way to close the second hop.

## Automate it

- An AgentFlow can test the public hostname and the origin, collect both results and render a two-hop report.
- A Connect can repeat the public and origin checks and alert when either regresses.
- A Command Processor on the origin can collect the linked OpenSSL version and configuration.
- A report can keep the edge and origin evidence together for the migration record.

## Rollback

If an origin change breaks clients, restore the previous group list and configuration, reload the origin service, and confirm the previous group is back. The edge is managed separately; do not assume a Cloudflare setting change is reversible without checking the zone configuration.

## Limits

- One target, one port and one agent per check.
- The origin may not be reachable from every agent.
- Key exchange and certificate signatures are separate.
- No data-at-rest or QKD coverage.
- Vendor telemetry is not your evidence.

## Next

- [Cloudflare ML-DSA origin authentication](/library/quantum-secure/cloudflare-mldsa-origin/)
- [P-384, ML-KEM and ML-DSA are three different properties](/library/quantum-secure/tls-pqc-layers/)
- [Quantum-secure nginx](/library/quantum-secure/nginx/)
- [Quantum-secure Apache httpd](/library/quantum-secure/apache/)
- [Quantum-secure OpenSSL](/library/quantum-secure/openssl/)
- [Distributed monitoring: agents, regions and comparison](/posts/aifordistributednetworkmonitoring/)
