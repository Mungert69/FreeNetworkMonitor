> **Quick answer:** Code signing uses signatures, not a TLS key exchange. Inventory the signing keys and trust stores; a TLS check does not cover artifact signatures.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for code signing. It does not cover data at rest, artifact provenance or QKD. It does not test a TLS session.

## Separate signing from TLS

Code signing uses a signature over an artifact: an executable, package, container image or firmware image. A TLS check tests a connection. A green TLS result says nothing about the artifact signature.

## Inventory the signing path

- Signing key and algorithm.
- Signing tool and version.
- Trust store or verification policy.
- Artifact hash and timestamp.

For a PQ target, the signature algorithm is ML-DSA or SLH-DSA, not a TLS group. Public WebPKI ML-DSA code-signing certificates are a separate availability question.

## Verify an artifact

Use the signing tool, for example:

```bash
openssl dgst -sha256 -verify pubkey.pem -signature artifact.sig artifact.bin
cosign verify --key cosign.pub image@sha256:...
signtool verify /pa installer.exe
```

Record the signer, algorithm, artifact hash and verification result. Do not use `quantumcert` for a code-signing certificate.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Signature verifies with the expected key | The tested artifact is intact and signed | Record the result |
| TLS is hybrid, signature is classical | Separate controls | Treat signing separately |
| Signature fails | Artifact changed or wrong key | Investigate the artifact |
| No signature | Unsigned artifact | Sign or block it |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| TLS check is green, installer is unsigned | Different controls | Verify the signature |
| Signature verifies but trust store is wrong | Trust policy | Fix the trust store |
| Old signing algorithm | Legacy tool/key | Plan the signing migration |
| Artifact hash differs | Tampering or rebuild | Investigate the build |

## Automate it

- Use a Command Processor to collect the signing tool, key algorithm and artifact hash.
- Use an AgentFlow to inventory artifacts and record verification results.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- Code signing is not TLS.
- A TLS check does not validate an artifact.
- Signature and trust store are separate.
- A clean check does not prove every artifact or build.

## Sources

- [NIST FIPS 204 ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [OpenSSL dgst](https://docs.openssl.org/master/man1/openssl-dgst/)
- [Sigstore cosign](https://docs.sigstore.dev/cosign/overview/)

## Next

- [Certificates](/library/quantum-secure/certificates/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Evidence](/library/quantum-secure/evidence/)
