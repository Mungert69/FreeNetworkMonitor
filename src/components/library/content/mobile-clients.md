> **Quick answer:** The server can negotiate a hybrid group while an old mobile client cannot. Test the client path and the trust store; a server check is not enough.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Android and iOS clients. It does not cover data at rest, code signing, app-store distribution or QKD. A server check does not prove a phone or app.

## Inventory the client

Android:

```bash
adb shell getprop ro.build.version.release
adb shell getprop ro.build.version.sdk
adb shell dumpsys package <package> | grep versionName
```

iOS: record the iOS version and the app build from the device or the app’s About screen. For a managed fleet, record the OS and app versions you actually support.

## Check the trust path

A mobile app can use the system trust store, an app-pinned certificate or a custom trust store. A certificate trusted by the browser is not automatically trusted by the app. Test the app build users run.

## Verify the server

From a network agent:

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

Add the endpoint to `quantum`/`quantumcert`. This is the server side only.

## Verify the client path

Use the app’s own diagnostics, a controlled proxy or a test build that records the negotiated TLS group. Do not infer the mobile result from a desktop OpenSSL test. Record the OS, app build, network and result.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Server and supported app hybrid | The tested client path negotiated the group | Keep the checks recurring |
| Server hybrid, old app classical | The app bundles an older TLS library | Update the app |
| Server classical | The server hop is the blocker | Fix the server |
| Trust failure | Pinning or trust store | Fix the app trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Desktop is hybrid, phone is not | Different TLS stack | Test the app/device |
| App fails only on Wi-Fi | Proxy or interception | Check the network path |
| Certificate works in browser, not app | Pinning/custom trust | Check the app config |
| Old OS cannot negotiate | OS TLS stack | Set a supported minimum |

## Automate it

- Use a Command Processor to collect the server endpoint and supported app versions.
- Use an AgentFlow to add the server and representative client checks.
- Use a Connect to repeat the server checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- A server check does not prove a mobile client.
- Pinning and trust are app-specific.
- A clean check does not prove every OS version or app build.

## Sources

- [Android network security](https://developer.android.com/privacy-and-security/security-config)
- [Apple transport security](https://developer.apple.com/documentation/security/preventing_insecure_network_connections)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)

## Next

- [Windows certificate store](/library/quantum-secure/windows-certstore/)
- [macOS](/library/quantum-secure/macos/)
- [Certificates](/library/quantum-secure/certificates/)
