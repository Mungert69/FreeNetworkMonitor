> **Quick answer:** MQTT TLS depends on the broker listener and the client trust store. Check the listener, the certificate and the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for MQTT. It does not cover data at rest, authorisation, code signing or QKD. A broker can expose TLS and plaintext listeners.

## Check the broker listener

In `mosquitto.conf`:

```bash
grep -E '^(listener|allow_anonymous|tls_version|cafile|certfile|keyfile)' mosquitto.conf
mosquitto -h | head
```

A listener on 8883 is commonly TLS, but the port number is not proof. Check the listener's certificate and TLS settings. Test the port the devices actually use.

## Check the certificate and trust

Confirm the broker certificate, chain and hostname. Devices may use a pinned CA, a custom trust store or no validation. A valid server certificate does not prove the device trusts it.

## Verify the listener

```bash
openssl s_client -connect mqtt.example.com:8883 \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

## Verify a device client

Use the MQTT client library and trust store the devices use. Test a representative device or firmware build. A broker test does not prove the fleet.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Broker and device hybrid | The tested client path negotiated the group | Keep the checks recurring |
| Broker hybrid, device classical | Device library/trust differs | Update/test the device |
| Broker classical | Listener TLS config/library | Check the broker |
| Device cannot connect | Trust or certificate mismatch | Fix the device trust store |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Broker works, device fails | Device trust store | Check the CA/chain |
| One port is plaintext | Separate listener | Use the TLS port |
| Device falls back to classical | Old MQTT/TLS library | Update the firmware |
| Certificate error | Hostname/chain | Fix the certificate |

## Automate it

- Use a Command Processor to collect the broker version, listener config and certificate.
- Use an AgentFlow to add broker and representative device checks.
- Use a Connect to repeat the broker check and alert on regression.

## Limits

- One target, one port and one agent per check.
- Broker and device paths are separate.
- TLS and client authentication are separate.
- A clean check does not prove every device or firmware build.

## Sources

- [Mosquitto TLS](https://mosquitto.org/man/mosquitto-tls-7.html)
- [MQTT security](https://mqtt.org/)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [OpenSSL](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
- [Docker](/library/quantum-secure/docker/)
