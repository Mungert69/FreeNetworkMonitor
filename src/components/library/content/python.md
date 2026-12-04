> **Quick answer:** Python's ssl module inherits its OpenSSL build. Check the interpreter, the linked library and the SSLContext before expecting a hybrid group.

## What this guide covers

This guide covers TLS key exchange and certificate readiness for Python. It does not cover data at rest, code signing or QKD.

## Fix it

Run `python -c 'import ssl; print(ssl.OPENSSL_VERSION)'` and check the interpreter path. Set the curve on `SSLContext` if the API and OpenSSL build support it. A virtual environment can use a different interpreter from the system.

## Verify it

Use `openssl s_client` against the service. For a Python client, run a TLS probe with the same interpreter and trust store. Add `quantum`/`quantumcert` from a network agent.

## Failure example

The system Python links OpenSSL 3.5, but the application runs in a virtual environment with an older interpreter. The shell test passes and the app stays classical. Check the interpreter that runs the service.

## Automate it

- Use a Command Processor to collect the version, linked TLS library and effective configuration.
- Use an AgentFlow to inventory the host, add the `quantum` and `quantumcert` checks and produce a report.
- Use a Connect to repeat the check and alert on regression.

## Limits

- One target, one port and one agent per check.
- The agent's algorithm set matters.
- Key exchange and certificate signatures are separate.
- No data-at-rest or QKD coverage.
- A clean check does not prove every service or virtual host is configured.

## Next

- [Nodejs](/library/quantum-secure/nodejs/)
- [Java](/library/quantum-secure/java/)
- [Openssl](/library/quantum-secure/openssl/)
