> **Quick answer:** AI infrastructure monitoring connects signals across the network, compute, storage, cloud and identity layers so one failure is not diagnosed in isolation. This product covers the network, service and TLS layer from chosen agents; it is not an APM, log or metrics platform. Start with the shared dependencies and verify each hop.

This page covers where AI infrastructure monitoring fits, what this product can actually observe, and how to avoid treating a network check as a full infrastructure health score. It does not cover application tracing, log aggregation or a CMDB. Product setup lives in the [guides](/docs/) and [library](/library/).

## Why this matters

Most “infrastructure” incidents cross a boundary. DNS fails and every service looks down. A certificate expires at the edge and the origin is blamed. A cloud load balancer negotiates a modern group while the origin stays classical. A private route changes and only one agent location notices.

A single dashboard can hide those boundaries. The useful question is: **which shared dependency failed, which hop did we test, and what did the check actually prove?** AI can help correlate the evidence. It cannot invent the evidence.

## Where this product fits

This product observes infrastructure through network and service checks run from agents. It is strongest at:

- reachability and latency from multiple locations;
- DNS resolution and service response;
- TLS certificates and negotiated key exchange;
- post-quantum readiness across services;
- mail, VPN and other protocol-specific checks;
- local path diagnostics from an agent;
- history, alerts and reports for those checks.

It is not a replacement for:

- host CPU, memory, disk or process monitoring;
- application logs, traces or APM;
- a configuration management database;
- cloud provider cost or inventory tooling;
- firewall rule auditing or full topology discovery.

Use it for the network, service and TLS layer, and keep the tools that cover the other layers.

## The layers and the checks

| Layer | Example | Check | What it proves |
| --- | --- | --- | --- |
| Edge | CDN or load balancer | HTTPS, `quantum`, `quantumcert` | The tested edge hop and certificate property |
| Origin | Web or application server | HTTPS, OpenSSL, Nmap | The tested origin service and TLS configuration |
| Name resolution | Internal or public DNS | DNS | The resolver returned an answer to that agent |
| Mail | SMTP or submission | SMTP, OpenSSL `-starttls smtp` | The tested mail hop and certificate |
| Network path | VPN, tunnel or private route | Protocol-specific check, BusyBox traceroute | The path from that agent, not every path |
| Identity | LDAP, RADIUS or SSO endpoint | TCP, TLS or a custom check | The tested endpoint, not the whole identity flow |
| Data service | Database or search endpoint | TCP, TLS or a custom check | The listener and handshake, not query health |

A row is not a layer health score. It is one check from one agent at one time. Record the scope with the result.

## What AI adds across layers

The assistant can:

- list hosts and agents, then read current or historical host data;
- run Nmap, OpenSSL and quantum checks through the relevant expert;
- run narrow local diagnostics such as interfaces, routes, ARP, DNS, ping and traceroute;
- search product help, security references or the web for context;
- summarise a set of results and suggest the next check;
- help build a Connect, command processor or AgentFlow for repeatable work.

The useful pattern is: **collect at each layer, correlate the evidence, verify the suspected hop, then act.** The assistant is a coordinator, not a source of truth. It should say which tool returned which result.

## What it cannot do

AI infrastructure monitoring here does not:

- ingest arbitrary logs, metrics or traces;
- discover the full topology automatically;
- know your business dependencies without being told;
- prove that a service is healthy because a port is open;
- prove that an origin is post-quantum because the edge is;
- audit firewall rules or segmentation policy;
- remediate a production change on its own.

If you need log correlation or APM, keep that platform. This product can tell you that the DNS answer changed, the edge certificate is valid, the origin group is classical or the private path failed from one agent. It cannot tell you why the application allocated an extra 2 GB unless you collect that separately.

## Build a dependency map first

Before adding AI, write down the shared dependencies for the service users care about:

1. **Name resolution.** Which resolver and zone does the service use?
2. **Edge.** Which CDN, load balancer or reverse proxy terminates TLS?
3. **Origin.** Which server or container serves the request?
4. **Data.** Which database, cache or search endpoint does it call?
5. **Identity.** Which directory or token service does it depend on?
6. **Path.** Which network, VPN or private route connects them?
7. **Certificate.** Which certificate and trust chain does each hop use?

Then add one check per hop you can reach. A dependency map with five checks is more useful than fifty checks with no ownership.

## A first infrastructure workflow

1. **Pick one user-visible service.** Do not start with the whole estate.
2. **Map the hops.** Write the edge, origin, DNS, data and identity dependencies.
3. **Add the checks you can run.** Use an agent that can reach each hop. A public agent cannot see a private origin.
4. **Set alerts on the shared dependency.** A DNS or certificate failure can look like many service failures.
5. **Correlate with the assistant.** Give it the target, agent, time and result for each hop. Ask which hop is most likely and which check would separate the candidates.
6. **Verify the suspected hop.** Re-run the exact check and compare. Do not accept a correlation as proof.
7. **Record the evidence.** Keep the target, agent, date, result and scope. See [turn checks into evidence](/library/quantum-secure/evidence/).

Useful checks:

```bash
dig +short example.com
```

```bash
curl -sS -o /dev/null -w '%{http_code} %{time_total}\n' https://example.com/
```

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -dates -subject
```

```bash
openssl s_client -connect example.com:443 -servername example.com \
  -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -E 'Negotiated TLS1.3 group|Cipher is'
```

Use `traceroute` or the assistant’s BusyBox traceroute for a path question, not as proof of application health.

## What the result means

| Result | Meaning | Next step |
| --- | --- | --- |
| Edge hybrid, origin classical | The hops differ | Fix the origin you control |
| DNS fails from one agent | Resolver or path differs | Compare resolver configuration and agent network |
| Certificate valid, service 500 | TLS is fine; the application is failing | Use application logs or APM |
| Port open, handshake fails | Listener is up; TLS is misconfigured | Check protocol, certificate and groups |
| One location fails, others pass | Path or agent placement | Compare routes and locations |
| All checks pass but users fail | The failing layer is not instrumented | Add the missing dependency check |

## Failure modes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| “Infrastructure is down” from one check | Overgeneralised result | State the target, agent and scope |
| AI correlates unrelated failures | No shared dependency evidence | Ask for the dependency map and the raw results |
| Edge result used for origin | Two separate TLS hops | Test the origin from an agent that can reach it |
| Missing logs or metrics | This is not an APM/log platform | Keep the platform that collects them |
| Alert storm after adding checks | Too many independent thresholds | Alert on shared dependencies first |
| Private hop unreachable | Agent is outside the network | Place an agent inside the network |

## Limitations

- One check covers one target, port and agent.
- The assistant sees the data it can retrieve, not your whole estate.
- Correlation is a hypothesis until a check confirms it.
- A network result does not prove application correctness.
- A TLS result does not cover data at rest, code signing or QKD.
- Plan and agent capabilities determine which checks are available.

## Common questions

### Is this an infrastructure monitoring platform?

It is a network, service and TLS monitoring platform with an AI assistant. It is not a full observability suite. It can cover the hops you configure and explain the results; it does not ingest arbitrary logs, metrics or traces.

### How is it different from AI server monitoring?

Server monitoring goes deeper on one host and its services. Infrastructure monitoring looks across shared dependencies and hops. The checks overlap; the question is different. Start with the server page for one host, then add the shared dependencies.

### Can it discover my whole topology?

Nmap can discover open ports and services on a target you are authorised to scan. That is not a full topology or dependency map. You still need to tell the assistant which services depend on which. Discovery does not replace ownership.

### Can AI find the root cause?

It can correlate the evidence you give it and suggest the next check. It cannot guarantee root cause, especially when the failing layer is not instrumented. Treat its answer as a hypothesis and verify the suspected hop.

### Does the assistant work on these pages?

The pages are being wired to the same assistant used on the dashboard and homepage. Use the assistant action on the page to ask about a specific host, agent or result. If the on-page assistant is unavailable, the action falls back to the homepage assistant.

## Sources

- [NIST SP 800-137: Information Security Continuous Monitoring](https://csrc.nist.gov/pubs/sp/800/137/final) — NIST, September 2011. Continuous monitoring and ongoing authorisation.
- [NIST SP 800-115: Technical Guide to Information Security Testing and Assessment](https://csrc.nist.gov/pubs/sp/800/115/final) — NIST, September 2008. Planning, execution and reporting of technical tests.
- [Assistant documentation](/docs/assistant/) — Ready for Quantum. Experts, agents and returned results.
- [Choose a monitoring check](/docs/endpoints/) — Ready for Quantum. The checks available to an agent.

## Related reading

- [AI network monitoring: what it does and how to verify it](/ai-network-monitoring/)
- [AI network monitoring tools](/ai-network-monitoring-tools/)
- [AI server monitoring](/ai-server-monitoring/)
- [Turn checks into evidence](/library/quantum-secure/evidence/)
- [Quantum-secure library](/library/quantum-secure/)
