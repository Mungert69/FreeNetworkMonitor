> **Quick answer:** CloudFront can protect the browser edge while the ALB or origin stays classical. Check the edge policy and the listener/origin separately, and fix the hop you control.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for AWS. It does not cover data at rest, code signing, firmware validation or QKD. A hybrid key exchange does not make the certificate post-quantum.

## The two hops

CloudFront terminates the viewer connection at the edge. The connection from CloudFront to the ALB, EC2 instance, S3 origin or on-premises server is a separate TLS connection. A green public result only proves the edge.

## Check the CloudFront edge

In the distribution settings, inspect the viewer certificate and the minimum TLS version/security policy. With the AWS CLI:

```bash
aws cloudfront get-distribution-config --id E1234567890ABC \
  --query 'DistributionConfig.ViewerCertificate'
```

Record the certificate, the minimum protocol version and the security policy. The edge is AWS-controlled; you can select a supported policy but you cannot install your own TLS library there.

## Check the ALB or origin

For an ALB, inspect the listener and its SSL policy:

```bash
aws elbv2 describe-listeners --load-balancer-arn arn:aws:elasticloadbalancing:...
aws elbv2 describe-listener-certificates --listener-arn arn:aws:elasticloadbalancing:...
```

The listener policy controls the ALB TLS stack. If CloudFront uses an HTTP origin, there is no TLS on that hop; if it uses HTTPS, the origin certificate and library are separate from the listener policy.

## Verify the public hostname

From an agent outside AWS:

```bash
openssl s_client -connect www.example.com:443 -servername www.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Expected:

```text
Negotiated TLS1.3 group: X25519MLKEM768
```

## Verify the origin

From an agent in the VPC, or from a host that can reach the origin:

```bash
openssl s_client -connect origin.example.com:443 -servername origin.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add both targets to the `quantum` and `quantumcert` checks so the edge and origin remain separate results. Record the agent and date.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Edge hybrid, origin hybrid | Both tested hops negotiated the group | Keep the checks recurring |
| Edge hybrid, origin classical | CloudFront is protecting the viewer hop only | Fix the ALB policy or origin library |
| Edge classical | The selected edge policy does not offer the group | Review the CloudFront policy |
| Handshake fails | No shared group, SNI/certificate mismatch or reachability | Check both ends before changing production |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Public test is hybrid, origin is not | Two separate TLS connections | Test and fix the origin |
| ALB test is classical | Listener SSL policy or linked library is older | Update the listener policy |
| Certificate is P-384 but session is classical | Key exchange and certificate are separate | Test the group separately |
| CloudFront origin is HTTP | No TLS on the backend hop | Use HTTPS if the origin supports it |

## Automate it

- Use a Command Processor to collect the CloudFront policy, listener policy and origin library version.
- Use an AgentFlow to inventory the distribution, add the public and origin checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- CloudFront and the origin may use different TLS stacks.
- The agent's algorithm set matters.
- Key exchange and certificate signatures are separate.
- A clean check does not prove every alternate domain, origin or virtual host.

## Sources

- [CloudFront supported protocols and ciphers](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/secure-connections-supported-viewer-protocols-ciphers.html)
- [ALB SSL policies](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/describe-ssl-policies.html)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl-s_client/)

## Next

- [Cloudflare](/library/quantum-secure/cloudflare/)
- [Nginx](/library/quantum-secure/nginx/)
- [OpenSSL](/library/quantum-secure/openssl/)
