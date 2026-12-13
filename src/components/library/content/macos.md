> **Quick answer:** macOS clients use their own trust store and TLS stack. A server check does not prove the Mac can negotiate the hybrid group; test the client path.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for macOS. It does not cover data at rest, code signing, notarisation or QKD. It does not prove every browser, app or embedded library on the Mac.

## Check the macOS version and trust store

```bash
sw_vers
security find-certificate -a -p /Library/Keychains/System.keychain >/dev/null
security find-certificate -a -p ~/Library/Keychains/login.keychain-db >/dev/null
```

The System keychain and the login keychain are separate. A certificate trusted in one may not be trusted by the application you are testing.

## Check the TLS client

The system `openssl` is not necessarily the library an app uses. Check both:

```bash
/usr/bin/openssl version -a
openssl version -a
```

A Homebrew OpenSSL in `PATH` is a different build from the system TLS stack. Browsers, Swift/Objective-C apps and bundled runtimes can each use a different library.

## Verify the server

From the Mac or a network agent:

```bash
openssl s_client -connect host.example.com:443 -servername host.example.com \
  -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null \
  | grep -i "Negotiated TLS1.3 group"
```

If the Mac is the client you care about, test the actual app or runtime, not only the terminal OpenSSL.

## What the result means

| Result | Meaning | Next step |
|---|---|---|
| Mac client and server hybrid | The tested client path negotiated the group | Keep the checks recurring |
| Server hybrid, Mac app classical | The app uses an older or different TLS stack | Update the app/runtime |
| Server classical | The server or an intermediary does not offer the group | Fix the server hop |
| Trust failure | Keychain or hostname issue | Fix the trust path |

## Failure modes

| Symptom | Likely cause | Fix |
|---|---|---|
| Terminal OpenSSL is hybrid, app is not | App uses another TLS stack | Test the app runtime |
| Homebrew OpenSSL differs from `/usr/bin/openssl` | Different builds | Record which one you tested |
| Certificate trusted in login keychain only | App uses the System keychain | Install trust where the app looks |
| Proxy intercepts TLS | The proxy is the effective endpoint | Test the proxy path |

## Automate it

- Use a Command Processor to collect the macOS version, trust store and client library.
- Use an AgentFlow to add the server and client checks and produce a report.
- Use a Connect to repeat the checks and alert on regression.

## Limits

- One target, one port and one agent per check.
- macOS system and app TLS stacks can differ.
- Trust and key exchange are separate.
- A clean check does not prove every browser, app or user keychain.

## Sources

- [macOS security command line](https://support.apple.com/guide/security/security-command-line-tools-sec1d3e3b3e3b/web)
- [OpenSSL s_client](https://docs.openssl.org/master/man1/openssl_s_client/)
- [Apple platform security](https://support.apple.com/guide/security/welcome/web)

## Next

- [Windows certificate store](/library/quantum-secure/windows-certstore/)
- [OpenSSL](/library/quantum-secure/openssl/)
- [Certificates](/library/quantum-secure/certificates/)
