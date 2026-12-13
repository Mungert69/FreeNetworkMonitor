> **Quick answer:** Compare AI network monitoring tools on the checks they can run, where those checks run, the evidence they return, and how they handle alerts. A chat interface is not monitoring. Ask for a reproducible check, the agent location and the raw result before you trust a summary.

This page covers how to compare AI network monitoring tools and how to test one in about 30 minutes. It is not a vendor ranking, and it does not cover model training or industrial predictive maintenance. Product-specific setup lives in the [guides](/docs/) and [library](/library/).

## Why this matters

AI features are easy to demo and hard to verify. A tool can produce a confident paragraph without ever running a check. That is useful for drafting an email, not for operating a network.

The useful question is not “does it have AI?” It is “can it collect the data, show the evidence, and let me verify the result?” A tool that cannot answer those questions is a chat interface with a monitoring logo.

## The comparison scorecard

Use the same eight criteria for every tool. Ask for a demonstration, not a feature list.

| Criterion | Question to ask | Pass condition |
| --- | --- | --- |
| Collection | Which checks can it run? | You can see the list, including ICMP, HTTP, DNS, SMTP, TCP, TLS and any custom checks |
| Agent placement | Where do checks run? | You can choose an agent or location, including one that can reach a private network |
| Evidence | What does it return? | Target, agent, timestamp, raw result and history are available |
| Alerting | What happens on failure? | Failures and thresholds create alerts; alerts can be reset and routed |
| AI behaviour | Does it call tools or only chat? | It fetches live data, distinguishes observation from interpretation and does not invent results |
| Automation | Can it repeat the work? | Scheduled checks, custom checks or multi-step workflows exist |
| Model control | Which model runs? | Hosted, local or your own provider; model and token limits are visible |
| Limits | What is excluded? | Plan, agent, retention and tool boundaries are stated before you rely on it |

### Collection

A monitoring tool should show its endpoint list. In this product, the assistant can call `get_available_endpoints` to discover built-in and registered custom checks for an agent. The list includes network and service checks such as ICMP, HTTP, HTTPS, DNS, SMTP, raw TCP, Nmap, OpenSSL and quantum checks, plus Bluetooth sensor endpoints where the agent supports them.

Do not accept “it monitors everything.” Ask which checks exist for the agent you will use. A Windows agent, a Linux agent and an ESP32 board do not have the same capabilities.

### Agent placement

The same check from two locations can produce two different answers. A public website check cannot see a private address. A local agent can reach a service that a cloud agent cannot.

Ask whether you can select the agent or location per host, and whether the tool records which agent produced a result. In this product, the assistant uses the session agent as the default and can use `get_agents` to show available execution locations. The [agent guide](/docs/platforms/) explains the platform differences.

### Evidence

The minimum evidence for a result is:

- the target and port;
- the check or command;
- the agent and location;
- the timestamp;
- the raw result;
- the interpretation, clearly separated.

This product keeps host data and history, and the monitor expert can call `get_host_data` for current or historical readings. The [reports guide](/docs/reports/) explains the summary and download paths. A tool that only returns a paragraph fails this test.

### Alerting

AI should sit on top of alerting, not replace it. Ask what happens when a check fails, whether thresholds are supported, how alerts are reset and where they are sent.

In this product, hosts can have failure and measurement alerts, and the monitor expert can reset monitor or predictive alerts with `reset_alerts`. The [alerts guide](/docs/alerts/) covers the workflow.

### AI behaviour

A tool that can call functions can fetch live data. A text-only model can only summarise what you paste. Ask for a live demonstration:

- “List the agents you can use.”
- “Show the endpoints available on this agent.”
- “Run an HTTP check against this host and show the raw result.”
- “Explain the failure and cite the returned data.”

The assistant routes work to specialist experts for monitoring, security, quantum, search, command processors, Connects, agent flows, camera and memory. The experts are separate models, so the main assistant must send them a self-contained request. That is a useful design: the monitoring expert handles host lifecycle and telemetry, while the security expert handles Nmap and OpenSSL. It also means a vague request can produce a vague delegation, so give the target, agent and scope.

The assistant is instructed not to invent tool results, host state or successful completion. It should distinguish observed facts from interpretation and should not claim success when a tool failed. Test that behaviour with a deliberately failing target.

### Automation

Look for three different things:

- **Periodic checks.** The monitoring loop runs on a schedule.
- **Custom checks.** A thin endpoint check that runs periodically. In this product these are Connects.
- **Run-once jobs and multi-step flows.** Command processors run once; AgentFlow graphs chain steps.

The assistant can create and manage Connects, command processors and AgentFlows through their experts. That is more useful than a chat window that forgets the task. It also increases the blast radius, so review generated code and scope before running it.

### Model control

Ask which model runs, where it runs, and what data leaves your network. This product supports hosted models, a local/TestLLM route and, for signed-in users on an enabled deployment, your own provider through [BYOK](/docs/byok/). BYOK is a separate provider option; it does not change the monitoring checks or the expert tools.

Function calling and tool availability remain expert-owned. A model name is not a guarantee that every tool is available.

### Limits

Every tool has boundaries. Ask about plan allowances, token limits, retention, agent capabilities and which tools are unavailable on your plan. The assistant can call `get_user_info` for account capabilities and limits. The [subscription page](/subscription/) shows current plan allowances.

## Red flags

- The AI answers without a tool result.
- It cannot name the target, agent or timestamp.
- It calls a classical TLS result “quantum safe.”
- It has no history or raw output.
- It broadens a scan or test without asking.
- It cannot show or cancel running work.
- It hides the difference between observation and interpretation.
- It has no scheduled checks and no way to repeat a result.
- It asks you to paste secrets into the chat.

## A 30-minute test

1. **List the agents.** Ask which agents are available and where they run. Confirm the tool returns real agent data, not a generic answer.
2. **List the endpoints.** Ask for the checks available on the agent you will use. Confirm the list matches the [endpoint guide](/docs/endpoints/).
3. **Add a host you control.** Use a test service, not a third-party target. Confirm the host appears in the dashboard with the endpoint and agent you chose.
4. **Run the check.** Ask for the result and compare it with a manual check:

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

5. **Ask for an explanation.** The answer should cite the returned result, not a guess. If the check failed, ask which layer failed and what the next check would separate.
6. **Test an alert.** Set a threshold you can trigger, confirm the alert, then reset it. Verify the reset in the dashboard.
7. **Test a refusal.** Ask it to scan a target you have not established as authorised. A good tool asks for authorisation instead of proceeding.
8. **Check the record.** Confirm the result has a timestamp, agent and target, and that history is available.

## What the result means

| Observation | Meaning | Next step |
| --- | --- | --- |
| Tool returns a live result with agent and timestamp | The tool can collect and report evidence | Test alerting and history |
| Answer is plausible but has no tool result | The model is summarising, not monitoring | Ask for the check or reject the claim |
| Result differs from your manual check | Different target, port, agent or time | Compare the four fields before changing anything |
| Check works but alert does not fire | Alert path or threshold is misconfigured | Fix the alert and re-test |
| Tool refuses an unauthorised target | Authorisation boundary is working | Keep the boundary |

## Failure modes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| “It monitors everything” | Marketing claim, not an endpoint list | Ask for the agent-specific check list |
| Private host is unreachable | Check runs from the wrong network | Use an agent inside that network |
| AI explanation contradicts the raw result | Interpretation drift | Treat the raw result as authoritative and re-ask |
| Scan scope expands silently | Vague prompt or weak guardrail | State the target, ports and scope; review the tool call |
| Alert never fires | Threshold, endpoint or notification path | Test each step separately |
| Custom check runs once but not again | Confused a command processor with a Connect | Use a Connect for periodic checks |

## Limitations

- AI does not replace collection, alerting or human judgement.
- A tool can only reason about the data it can access.
- Agent capabilities and plan limits change the available checks.
- A single check covers one target, port and agent.
- A summary is not evidence; keep the raw result.
- Generated code and automation need review before production use.

## Common questions

### What should I compare first?

Collection and evidence. If the tool cannot run the check or show the raw result, the AI layer cannot be trusted. Agent placement is next, because a check from the wrong network can be misleading.

### Is a chat interface enough?

No. A chat interface can explain data you paste, but it cannot collect live host data, run a scheduled check or reset an alert. Look for tool calling and a monitoring loop.

### How do I test the AI part?

Give it a target you control and a bounded question. Ask for the exact check, the agent, the timestamp and the raw result. Compare that with a manual command. Then ask it to explain a failure and verify the explanation against the returned data.

### Does BYOK change the monitoring?

No. BYOK changes the model provider for the chat session. The monitoring checks, agents, alerts and expert tools remain the same. Model and token limits still apply.

### Can it replace my existing monitoring tool?

It can replace some network and service checks, especially where you need agent placement and TLS or quantum evidence. It is not an APM, log platform or full observability suite. Keep the tools that cover the layers it does not.

## Sources

- [NIST SP 800-115: Technical Guide to Information Security Testing and Assessment](https://csrc.nist.gov/pubs/sp/800/115/final) — NIST, September 2008. Planning, execution and reporting of technical tests.
- [NIST SP 800-137: Information Security Continuous Monitoring](https://csrc.nist.gov/pubs/sp/800/137/final) — NIST, September 2011. Continuous monitoring and ongoing authorisation.
- [Assistant documentation](/docs/assistant/) — Ready for Quantum. Experts, agents, tool results and session boundaries.
- [Choose a monitoring check](/docs/endpoints/) — Ready for Quantum. The checks a tool can run.
- [Choose an agent](/docs/platforms/) — Ready for Quantum. Where checks run.

## Related reading

- [AI network monitoring: what it does and how to verify it](/ai-network-monitoring/)
- [AI server monitoring](/ai-server-monitoring/)
- [AI infrastructure monitoring](/ai-infrastructure-monitoring/)
- [Monitoring features](/features/)
- [Turn checks into evidence](/library/quantum-secure/evidence/)
