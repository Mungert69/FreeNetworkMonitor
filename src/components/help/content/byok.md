## What BYOK is

Bring Your Own Key (BYOK) lets a signed-in user run assistant chats through their own OpenAI-compatible provider. The deployment must enable it, and the provider must be on the supported list. Your provider account is used for that session; the platform does not use its own model tokens for a BYOK chat.

This guide covers setup, the supported providers, model controls, key handling and limits. It does not cover custom base URLs, local model servers or provider billing.

## Who can use it

- You must be signed in.
- The service must have BYOK enabled.
- You need an API key from a supported provider.
- Anonymous chat and the public product chat do not use BYOK.

The provider list is allow-listed. Arbitrary base URLs and unlisted providers are rejected by both the backend and the LLM worker.

## Supported providers

| Provider | Default model |
| --- | --- |
| OpenAI | `gpt-6-luna` |
| Anthropic Claude | `claude-sonnet-5-5` |
| OpenRouter | `openai/gpt-6-luna` |
| Novita AI | `deepseek/deepseek-v4.1-flash` |
| Groq | `openai/gpt-oss-20b` |
| DeepSeek | `deepseek-flash` |
| Mistral | `mistral-large-4` |
| Together AI | `Qwen/Qwen3.8-Flash` |
| xAI | `grok-4.7` |
| Google Gemini | `gemini-4-hydrogen` |

You can enter a different model name for the selected provider. The provider must accept it. The endpoint is fixed by the catalogue; it is shown in the setup form.

## Set it up

1. Sign in and open **Profile**.
2. Open the **AI Provider (Bring Your Own Key)** section.
3. Choose a provider.
4. Choose or enter a model.
5. Enter the provider API key.
6. Optionally set reasoning effort, temperature, Top P and response tokens.
7. Select **Test** to validate the provider, model and key.
8. Select **Save**.
9. In the chat runner selector, choose the BYOK runner.

A saved key is shown only as its last four characters. Leave the key field blank when saving other changes to keep the existing key.

## Model controls

The setup form can expose:

- **Reasoning effort** — `auto`, low, medium or high where the provider supports it.
- **Temperature** — 0 to 2, or blank for the provider default.
- **Top P** — 0 to 1, or blank for the provider default.
- **Response tokens** — the maximum response size for that session.

These settings apply only to your BYOK session. Expert and system prompts keep their own defaults. Provider support varies; Anthropic does not expose reasoning effort, temperature or Top P in the current catalogue.

## How the key is handled

The API key is encrypted before it is stored. The browser receives only `hasApiKey`, the last four characters and the validation state; it never receives the key back.

When a BYOK session starts, the backend publishes the encrypted key to the LLM worker. The worker decrypts it only when it creates the session runner. Cached session objects do not retain the plaintext key.

Use **Replace API key** to rotate the key and **Delete** to remove the saved configuration. If a key is rejected, test and save a new one.

## What it changes, and what it does not

BYOK changes which provider runs the assistant session. It does not:

- bypass account or agent permissions;
- make an unsupported tool available;
- change your plan entitlements;
- turn a remote provider into a local model;
- guarantee that every provider supports function calling or every model control.

BYOK sessions are not charged against the platform’s Turbo token allowance. Your provider may charge your own account. The assistant can still use supported tools through your selected agent; the model provider supplies the reasoning and tool-call decisions.

## Function calling and tools

BYOK supports function calling where the selected provider and model support it. The assistant can still request supported host, diagnostic, quantum or automation tools. The agent, account and plan determine whether a tool can actually run.

If a provider does not support the tool-call format, use a different model or provider. A model that can discuss a command is not proof that it can execute it.

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| No BYOK section | BYOK is disabled for the deployment | Ask the operator to enable it |
| Provider list is empty | The provider catalogue is unavailable or the service is not configured | Reload; check the service configuration |
| Test fails with 401/403 | Key is invalid, expired or lacks access | Create a new key with the provider and test again |
| Test fails with 404 | Model name is not available to that key | Use the provider’s default model or another available model |
| BYOK runner is missing | No saved, validated config | Save and test a provider first |
| Chat falls back to another runner | The BYOK session was not selected or the config is unusable | Re-select BYOK; re-test the config |
| Provider rate limit | The provider account has its own quota | Wait, raise the provider limit or use another provider |

## Limits and boundaries

- BYOK is for signed-in users only.
- Only the listed OpenAI-compatible providers are accepted.
- Arbitrary base URLs and local model servers are not part of BYOK.
- The provider’s data handling and billing apply to your key and requests.
- A successful model response is not evidence that a monitoring check ran.
- Do not paste secrets into chat when a dedicated credential field is available.

Next: [use the assistant](/docs/assistant/), [account settings](/docs/account/) or [diagnostics](/docs/diagnostics/).
