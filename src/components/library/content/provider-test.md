> **Quick answer:** You cannot test a provider’s whole network from outside. Test the hops you can reach — public web, mail, DNS and VPN — and separate key exchange, certificate and trust. Record the agent, date, target and scope, and state clearly what you could not test.

## What this guide covers

This guide covers customer-side evidence for a network or hosting provider’s quantum readiness. It applies to websites, mail, DNS and VPN endpoints you can reach from an agent you control. It does not cover the provider’s internal backbone, private peering, data at rest, code signing or QKD.

## What you can test

| Hop | Check | What it proves | What it does not prove |
| --- | --- | --- | --- |
| Public website | `quantum` or `openssl s_client -groups` | The tested terminator negotiated a hybrid group | Internal links or other services |
| Certificate | `quantumcert` or `openssl x509` | The served certificate’s key and signature properties | Key exchange or trust on every path |
| Mail submission | `openssl s_client -starttls smtp` | The tested SMTP hop and its certificate | Every mail path or internal relay |
| DNS | `dig` and, where supported, DNS-over-TLS | The resolver answer and the tested DoT hop | The provider’s internal DNS or every resolver |
| VPN | The protocol’s own tooling | The tested tunnel endpoint and configuration | TLS properties if the VPN is not TLS-based |

Test from more than one location when the answer depends on where the check runs. A public agent and an agent inside the provider’s network can see different results. Record which one produced the result.

## Test key exchange

```bash
openssl s_client -connect www.example.com:443 \
  -servername www.example.com \
  -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -E 'Negotiated TLS1.3 group|Cipher is'
```

Expected when the tested hop negotiates the hybrid group:

```text
Negotiated TLS1.3 group: X25519MLKEM768
```

If the output names `X25519`, `P-256` or another classical group, the tested hop did not negotiate hybrid ML-KEM. That is a result for that hop, not for the provider’s whole network.

## Test the certificate separately

```bash
openssl s_client -connect www.example.com:443 \
  -servername www.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -dates -text \
  | grep -E 'subject=|notBefore|notAfter|Signature Algorithm|Public Key Algorithm|NIST CURVE|ASN1 OID'
```

A P-384 certificate shows `secp384r1` or `P-384`. That is a classical certificate property. It does not make the key exchange post-quantum, and a hybrid key exchange does not make the certificate post-quantum.

## Test mail

```bash
openssl s_client -starttls smtp -connect mail.example.com:587 \
  -servername mail.example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -dates
```

This tests the submission hop you reached. It does not prove the provider’s internal relay, outbound path or every mail domain.

## Test DNS

```bash
dig +short www.example.com
```

This proves the resolver returned an answer to your client. It does not prove the resolver uses encrypted transport internally or that every resolver returns the same answer. If the provider offers DNS-over-TLS, test that endpoint with `openssl s_client` on port 853 and record it separately.

## Test a VPN correctly

WireGuard and IPsec are not TLS. Do not use a TLS group result as evidence for them.

- **WireGuard:** use `wg show` and the peer configuration; the cryptographic handshake is Noise, not TLS.
- **IPsec:** use the platform’s IPsec status tooling and the configured proposals.
- **TLS-based VPN:** test it like any other TLS service, and state that the result covers the TLS VPN hop only.

## What you cannot test

- The provider’s internal backbone and private peering.
- Internal key exchange between the provider’s own systems.
- Data at rest, backups and storage encryption.
- Code signing and firmware validation.
- QKD or any physical-layer claim.
- Every PoP, service and customer path.

Ask the provider for evidence for those parts. A provider statement is not the same as your own measurement, but it is still useful if it names the scope, date and standard.

## What the result means

| Result | Meaning | Next step |
| --- | --- | --- |
| Hybrid group on the public hop | That terminator negotiated ML-KEM with your client | Test other services and locations |
| Classical group on the public hop | That hop did not negotiate hybrid ML-KEM | Ask the provider or fix the endpoint you control |
| Valid certificate, classical group | Certificate and key exchange are separate | Test the group separately |
| Different results from two agents | Path or terminator differs | Record both and identify the hop |
| No result from an internal agent | The agent cannot reach that hop | Move the agent or ask the provider for evidence |

## Failure modes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| “Provider is quantum safe” from one URL | One hop was tested | State the hop and test the rest |
| Hybrid result but classical certificate | Key exchange and certificate are separate | Report both properties |
| TLS test used for WireGuard | Wrong protocol | Use the VPN’s own tooling |
| Result has no agent or date | Not reproducible | Re-run and record the fields |
| Internal hop unreachable | Agent is outside the network | Use an agent inside that network |

## Limits

- One target, port and agent per check.
- A provider’s marketing claim is not a measurement.
- A hybrid result does not cover data at rest or code signing.
- A classical result does not prove the provider cannot support hybrid TLS; it proves the tested hop did not negotiate it.
- Keep the raw result and the scope with the report.

## Sources

- [NIST post-quantum cryptography](https://csrc.nist.gov/projects/post-quantum-cryptography) — NIST. Algorithm standards and migration context.
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/) — OpenSSL. TLS client options and group selection.
- [NIST SP 800-115](https://csrc.nist.gov/pubs/sp/800/115/final) — NIST, September 2008. Planning and reporting technical tests.

## Next

- [TLS PQC layers](/library/quantum-secure/tls-pqc-layers/)
- [Turn checks into evidence](/library/quantum-secure/evidence/)
- [Quantum-secure OpenSSL](/library/quantum-secure/openssl/)
- [Quantum-secure library](/library/quantum-secure/)
