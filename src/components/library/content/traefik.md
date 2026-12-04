> **Quick answer:** Traefik 3.8.1+ accepts `X25519MLKEM768` in the TLS options `curvePreferences` list. Recent builds inherit Go's post-quantum defaults when the field is unset, but an explicit list that omits the hybrid group can silently disable it.

## What this guide covers

It covers the TLS key exchange at a Traefik entry point. It does not cover data at rest, code signing or QKD. A hybrid entry point does not make the certificate post-quantum.

## Check the version

```bash
traefik version
```

Traefik 3.8.1 and later accept the hybrid `X25519MLKEM768` and `SecP256r1MLKEM768` values in `curvePreferences`. Current builds also inherit Go's post-quantum defaults when the field is left alone.

## Configure the curve list

In a Traefik TLS option:

```yaml
tls:
  options:
    default:
      minVersion: VersionTLS12
      curvePreferences:
        - X25519MLKEM768
        - X25519
```

Keep a classical fallback for clients that do not offer the hybrid group. If you use Kubernetes CRDs, the same list belongs in the `TLSOption` resource under `spec.curvePreferences`.

An explicit `curvePreferences` list overrides the defaults. That is the trap: a list copied from an older “hardened TLS” guide may omit the hybrid group.

## Verify the negotiated group

From an OpenSSL 3.5+ client:

```bash
openssl s_client \
  -connect example.com:443 \
  -servername example.com \
  -tls1_3 \
  -groups X25519MLKEM768 \
  </dev/null 2>/dev/null | grep -i "Negotiated TLS1.3 group"
```

Expected:

```text
Negotiated TLS1.3 group: X25519MLKEM768
```

If the group is missing, check the Traefik version, the active TLS option and whether `curvePreferences` is set.

## Version matrix

| Traefik | Hybrid group | Action |
|---|---|---|
| 3.8.1+, no `curvePreferences` | Go default | Usually no change |
| 3.8.1+, explicit list | Only if listed | Add `X25519MLKEM768` |
| Older Traefik | Not available | Upgrade |

## Verify with Ready for Quantum

| Check | What it answers |
|---|---|
| `quantum` | Did this connection negotiate a PQ key exchange? |
| `quantumcert` | Does the certificate have the tested PQ property? |
| `https` | Is trust and expiry acceptable? |
| OpenSSL via the Security expert | Which protocol, cipher and group were used? |

Use an agent that can reach the entry point. If Traefik is behind a cloud load balancer or CDN, test the hop that terminates TLS.

## Failure example

A team copies a “modern TLS” Traefik config with `curvePreferences: [X25519, secp256r1]`. The Traefik version supports the hybrid group, but the explicit list removes it, so the site remains classical. Adding `X25519MLKEM768` first fixes the tested connection.

## Automate it

- A Command Processor can collect the Traefik version and the active TLS options.
- An AgentFlow can inventory the entry point, add the quantum and certificate checks, run both and report.
- A Connect can repeat the `quantum` check and alert on regression.

## Limits

- One target, one port and one agent per check.
- The agent's algorithm set matters.
- Key exchange and certificate signatures are separate.
- No data-at-rest or QKD coverage.
- A clean entry point check does not prove every router or service is configured the same way.

## Next

- [Quantum-secure Caddy](/library/quantum-secure/caddy/)
- [Quantum-secure Envoy](/library/quantum-secure/envoy/)
- [Quantum-secure nginx](/library/quantum-secure/nginx/)
- [Quantum readiness docs](/docs/quantum/)
