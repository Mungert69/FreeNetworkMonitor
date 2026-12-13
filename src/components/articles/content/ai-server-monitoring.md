> **Quick answer:** AI server monitoring explains the checks you already run against a server. Start with reachability, DNS, service response, TLS and local path diagnostics; then use AI to correlate the results and suggest the next check. It does not replace CPU, memory, disk, log or APM monitoring.

This page covers the server-facing checks this product can collect, where the assistant adds value, and what it cannot see. It does not cover application tracing, log aggregation or host resource agents. Product setup lives in the [guides](/docs/).

## Why this matters

A server can be “up” and still be unusable. Ping succeeds while DNS fails. The port is open while the certificate has expired. The application returns 500 while the host has plenty of CPU. A single green check is not a health summary.

AI is useful when it helps you move from one symptom to the next check. It is not useful when it hides which check ran, where it ran from, or what the raw result was. Keep the collection layer honest and use the model to explain it.

## What to collect first

| Signal | Check | What it proves | What it does not prove |
| --- | --- | --- | --- |
| Reachability and latency | ICMP or TCP connect | The host or port responds from that agent | The application is healthy |
| Name resolution | DNS | The resolver returned an answer | Every client sees the same answer |
| Service response | HTTP, HTTPS, SMTP or a custom check | The protocol responded with a status or banner | The whole application works |
| TLS and certificate | HTTPS, OpenSSL, `quantum`, `quantumcert` | The tested TLS property and certificate dates | Data at rest, code signing or every port |
| Local path | BusyBox diagnostics | Interfaces, routes, ARP, DNS, ping and traceroute from the agent | Application logs or resource saturation |
| History | Host data and charts | What changed over time | Why it changed |

Add the checks that match the user-visible service first. A web server needs HTTP, DNS and TLS before it needs a broad port scan. A mail server needs SMTP and TLS before it needs an ICMP-only check.

## Agent or agentless?

“Agentless” usually means the check runs from a remote collector. “Agent” usually means software runs near the target. The useful distinction is **where the check runs**, not the label.

| Placement | Use it when | Limit |
| --- | --- | --- |
| Public or cloud agent | The service is reachable from the internet | It cannot see a private address or internal route |
| Agent inside the network | The service is private or the path matters | It needs a host, container or supported device on that network |
| Local diagnostics on the server | You need interfaces, routes, ARP or a local path | It is a point-in-time command, not a metrics agent |

This product runs checks from Linux, Windows, Android 10+ and ESP32-S3 agents. The assistant can list agents with `get_agents` and use the session agent as the default. Choose the agent that can actually reach the target. See [choose an agent](/docs/platforms/).

## What AI adds

The monitor expert can:

- read current and historical host data with `get_host_data`;
- list host configurations and enabled state with `get_host_list`;
- add, edit, enable, disable or delete a monitored host;
- reset monitor or predictive alerts with `reset_alerts`.

The assistant can also:

- run Nmap or OpenSSL through the security expert;
- run quantum key-exchange or certificate checks through the quantum expert;
- run narrow local diagnostics such as interfaces, routes, ARP, DNS, ping and traceroute through the BusyBox tool;
- search product help, security references or the web when the answer is not in the host data.

The assistant should distinguish what the tool returned from what it infers. Ask it to show the target, agent, timestamp and raw result. If it cannot, treat the answer as a suggestion.

## What it does not do

This product is not a host resource monitor, log platform or APM. It does not read `/proc`, Windows performance counters, application logs or distributed traces by default. It does not collect CPU, memory, disk, swap, process lists or kernel logs unless a custom check or command processor is built for that purpose.

It also does not:

- prove that an application is correct because the port is open;
- replace a database’s own monitoring;
- guarantee root cause;
- remediate a server automatically;
- cover every port, protocol or location in one check.

Use the host’s own tooling for resource and log data, and use this product for the network, service and TLS layer. A custom Connect or command processor can collect a specific value, but that is a deliberate extension, not a default.

## A first server workflow

1. **Pick the service.** Choose the user-visible endpoint: HTTPS, SMTP, DNS or a custom protocol.
2. **Pick the agent.** Use one that can reach the server. A private address needs an agent on that network.
3. **Add the host.** Ask the assistant to add it, or use the dashboard. Confirm the endpoint, port, agent and timeout.
4. **Set one alert.** Alert on the failure you care about, not every fluctuation. See [set up alerts](/docs/alerts/).
5. **Run the check.** Compare the result with a manual command from a comparable location:

```bash
curl -sS -o /dev/null -w '%{http_code} %{time_total}\n' https://example.com/
```

```bash
dig +short example.com
```

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -dates -subject
```

6. **Ask for the explanation.** Give the assistant the target, agent, time and result. Ask which layer failed and which next check would separate DNS, TLS and application failure.
7. **Check the history.** Confirm the result is stored and the chart shows the change.
8. **Record the evidence.** Keep the target, agent, date, result and scope. See [turn checks into evidence](/library/quantum-secure/evidence/).

## What the result means

| Result | Meaning | Next step |
| --- | --- | --- |
| HTTP 200 with normal time | The tested path worked from that agent | Keep watching; do not infer application correctness |
| DNS fails but IP works | Name resolution is the failing layer | Check the resolver and the agent’s DNS path |
| Port open, TLS fails | The service is listening but the handshake failed | Check protocol, certificate and group configuration |
| Certificate valid, group classical | The certificate property and key exchange are separate | Run a quantum check for the group |
| Ping fails, service works | ICMP may be blocked | Do not use ping as the only health check |
| One location fails, another works | The path or agent placement differs | Compare routes and agent networks |

## Failure modes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| “Server is down” but a manual check works | Wrong target, port, agent or time | Compare the four fields and re-run |
| Private server unreachable | Check runs from the public network | Use an agent inside that network |
| Alert fires on every minor latency change | Threshold too tight | Tune the limit and keep failure alerts separate |
| AI explanation mentions logs you never collected | Model is guessing | Ask for the tool result; add a real log source separately |
| Custom check returns a value but no alert | Alert limits were not configured | Set the host limit in the metric’s units |
| Resource problem is invisible | This is not a host metrics agent | Use the host’s own monitoring or build a specific check |

## Limitations

- A check covers one target, port and agent.
- A service can be reachable and still be wrong.
- A TLS result covers the tested connection, not data at rest or code signing.
- Local diagnostics are point-in-time commands, not continuous metrics.
- AI can be wrong; the raw result is authoritative.
- Plan and agent capabilities determine which checks are available.

## Common questions

### Does this monitor CPU, memory and disk?

Not by default. It monitors network and service checks from an agent. CPU, memory, disk and log monitoring need the host’s own tooling or a custom check built for that purpose. Do not treat an HTTP check as a resource monitor.

### Should the agent run on the server?

Only if the server can host a supported agent and you need local reach or local diagnostics. Many services can be checked from another host on the same network. Choose the placement that matches the path you need to test.

### Can the assistant fix the server?

It can suggest a fix and help build a custom check or command processor. It does not automatically remediate the host, and generated code or commands need review before production use. Active security testing also requires authorisation.

### Why does ping fail while the website works?

ICMP may be blocked while TCP 443 is allowed. Ping proves ICMP reachability, not service health. Use the check that matches the user-visible service.

### How do I verify the AI’s answer?

Ask for the exact check, target, agent, timestamp and raw result. Re-run the check from a comparable location and compare. If the answer cannot point to a tool result, treat it as a hypothesis.

## Sources

- [NIST SP 800-115: Technical Guide to Information Security Testing and Assessment](https://csrc.nist.gov/pubs/sp/800/115/final) — NIST, September 2008. Planning, execution and reporting of technical tests.
- [NIST SP 800-137: Information Security Continuous Monitoring](https://csrc.nist.gov/pubs/sp/800/137/final) — NIST, September 2011. Continuous monitoring and ongoing authorisation.
- [Assistant documentation](/docs/assistant/) — Ready for Quantum. Monitor expert, host data, alerts and tool boundaries.
- [Choose a monitoring check](/docs/endpoints/) — Ready for Quantum. The checks available to an agent.

## Related reading

- [AI network monitoring: what it does and how to verify it](/ai-network-monitoring/)
- [AI network monitoring tools](/ai-network-monitoring-tools/)
- [AI infrastructure monitoring](/ai-infrastructure-monitoring/)
- [Set up alerts](/docs/alerts/)
- [Turn checks into evidence](/library/quantum-secure/evidence/)
