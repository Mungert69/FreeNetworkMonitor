> **Quick answer:** A migration record needs target, agent, date, result and scope. Use reports and history to show what was tested and what remains classical.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for evidence and migration reporting. It does not cover data at rest, code signing or QKD. It does not certify an organisation.

## Record the five facts

For every check, record:

| Field | Example |
|---|---|
| Target | `www.example.com:443` |
| Agent | `linux-eu-1` |
| Date | `2026-12-13` |
| Result | `X25519MLKEM768` or `X25519` |
| Scope | edge only, origin, certificate, trust |

A result without the agent and scope is not reproducible.

## Use the history

`get_host_data` gives the latest result. The chart gives history. The weekly report gives the summary. Add the key services to a Connect so the evidence stays current.

## Separate the properties

- Key exchange (ML-KEM / hybrid group).
- Certificate signature (RSA/ECDSA/ML-DSA).
- Trust and chain.
- Data at rest.
- Code signing.
- QKD.

Do not collapse them into one “quantum-safe” claim.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Current hybrid result with agent/date/scope | Reproducible evidence | Keep the record |
| Green certificate only | Certificate property, not key exchange | Test the group |
| Historical result with no agent | Not reproducible | Re-run with a named agent |
| Mixed fleet | Some targets remain classical | Prioritise the gaps |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Report says “complete” with no scope | Overclaim | Add scope/exclusions |
| Result has no agent/date | Not reproducible | Re-run and record |
| Certificate conflated with key exchange | Separate properties | Split the result |
| Stale evidence | No recurring check | Add a Connect |

## Automate it

- Use a Command Processor to collect the result and metadata.
- Use an AgentFlow to build a migration record from the checks.
- Use a Connect to keep the evidence current.

## Limits

- One target, one port and one agent per check.
- Evidence is not a certification.
- Scope and exclusions matter.
- A clean check does not prove every service.

## Sources

- [NIST post-quantum cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [NIST SP 800-57](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Certificates](/library/quantum-secure/certificates/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Cloudflare](/library/quantum-secure/cloudflare/)
