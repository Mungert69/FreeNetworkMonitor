> **Quick answer:** S3-compatible endpoints use TLS, but the data-at-rest encryption is a separate control. Check the endpoint certificate and state the boundary.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for object storage. It does not cover data at rest, bucket policy, KMS, replication or QKD. A TLS result is not a data-at-rest result.

## Check the endpoint

```bash
openssl s_client -connect s3.example.com:443 -servername s3.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

For a custom endpoint, test the exact hostname the SDK uses. A region endpoint, a dual-stack endpoint and a private endpoint can be different targets.

## Check the client SDK

The application SDK and the operating system can use different TLS stacks. Check the SDK version and the runtime that runs it. A successful CLI test does not prove the application uses the same path.

## Check data-at-rest separately

Use the provider’s controls for bucket encryption, KMS keys and replication. For example, AWS S3:

```bash
aws s3api get-bucket-encryption --bucket example-bucket
```

A bucket policy or KMS key is not covered by a TLS check. State the boundary in the report.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Endpoint hybrid, SDK hybrid | The tested TLS path negotiated the group | Keep the checks recurring |
| Endpoint hybrid, SDK classical | The SDK/runtime differs | Test the app runtime |
| Endpoint classical | The endpoint or proxy is the blocker | Check the endpoint |
| Data-at-rest unverified | TLS and encryption at rest are separate | Run a separate control review |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| CLI is hybrid, app is not | Different SDK/runtime | Test the app path |
| Custom endpoint is classical | Private endpoint/proxy | Test the exact hostname |
| Bucket policy is confused with TLS | Separate controls | Document both separately |
| Certificate failure | Custom CA/hostname | Fix the trust path |

## Automate it

- Use a Command Processor to collect the endpoint and SDK versions.
- Use an AgentFlow to add the endpoint and client checks and produce a report.
- Use a Connect to repeat the endpoint checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- Endpoint and data-at-rest are separate.
- The SDK can use a different TLS stack from the CLI.
- A clean check does not prove every bucket, region or endpoint.

## Sources

- [AWS S3 encryption](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html)
- [AWS CLI s3api](https://awscli.amazonaws.com/v2/documentation/api/latest/reference/s3api/index.html)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [AWS](/library/quantum-secure/aws/)
- [Azure](/library/quantum-secure/azure/)
- [Certificates](/library/quantum-secure/certificates/)
