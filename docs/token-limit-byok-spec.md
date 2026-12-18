# Formal Specification — Token Allowance Exhausted Experience and BYOK Handoff

**Status:** Implemented (web, service, LLM, and MAUI client)  
**Scope:** FreeNetworkMonitor web dashboard, NetworkMonitorService, NetworkMonitorLLM, and NetworkMonitorChatRazorLib (MAUI)  
**Date:** 2026-12-03

---

## 1. Purpose

Replace the current plain snackbar error shown when a user's free daily Assistant tokens are exhausted with a professional, backend-driven popup that guides the user to a better experience.

The popup must:

- Never mention `HugLLM` or `TestLLM`.
- Present the account's **free token allowance**, which refreshes daily — not “demo tokens”.
- Make **Bring Your Own Key (BYOK)** the preferred next step.
- Offer **upgrade subscription** as the secondary option.
- Give not-logged-in users clear account-creation guidance.
- Preserve the user's existing runner-specific conversations, including the TurboLLM session.
- Follow SRP/SOLID ownership boundaries rather than adding history logic to the runner/replay classes.

### 1.1 Implementation status (2026-12-03)

Implemented in the current repositories:

- `NetworkMonitorService`: structured `</llm-token-limit>` frame and runner-switch detection.
- `NetworkMonitorLib`: `HistoryFromSessionId` contract field and copy support.
- `NetworkMonitorLLM`: `ISessionHistoryHandoff`, factory seeding, and start-time orchestration.
- `FreeNetworkMonitor`: token-limit dialog, navigation events, inline notice, and conversation-preserving BYOK switches.
- `NetworkMonitorChatRazorLib` and `QuantumSecure`: MAUI token-limit handling, modal, notice, and styling.
- Container/app versions were patch-bumped for the touched projects.

Design details that are more specific than the original plan:

- `Dashboard` owns the `open-account-dialog` listener and forwards the request to `MiniProfile` and `ProfileDialog`.
- Logged-in users open the in-page Profile/Subscription views. Logged-out “View plans” navigates to the existing `/subscription/` page because `ProfileDialog` is only available to signed-in users.
- `LLMFactory` exposes `GetSeededHistoryDisplayName` so `LLMService` can create the new session with the copied name and metadata rather than recreating an unnamed history.
- MAUI create-account, BYOK, and upgrade use `/start-login-proxy?redirect=...` so users who are not already logged into the web frontend still land on the requested dashboard view after authentication; logged-out plans use `/subscription/`.

---

## 2. Scope

### In scope

- New backend control message for daily-token exhaustion.
- New React popup in FreeNetworkMonitor.
- Login guidance for anonymous users.
- In-page navigation to Profile → AI Provider (BYOK) and Profile → Subscription.
- Inline chat notice after the popup is dismissed.
- Backend history handoff when switching to/from `ByokLLM`.
- Retention of the previous TurboLLM session and history.
- Tests for the new backend contract, handoff, and frontend behaviour.
- Optional MAUI/Blazor implementation if schedule allows.

### Out of scope

- Automatically re-sending the message that was rejected when tokens ran out. The user will retype it.
- Changing token accounting or daily refresh logic.
- Changing which runners consume tokens. `TurboLLM` remains the only token-limited runner.
- Replacing or refactoring the existing `ReplayHistory` implementation.
- Merging or syncing histories across runner types beyond the initial switch copy.
- Physical token/agent changes in the MAUI application.

---

## 3. Behaviour before this change

1. `NetworkMonitorService/Services/LLMService.cs` checked `tokensRemaining <= 0` for token-limited runners.
2. It builds a plain-text `</llm-error>` message mentioning TurboLLM, HugLLM and TestLLM.
3. `FreeNetworkMonitor/src/components/dashboard/Chat/useWebSocket.jsx:262-268` turns that into a persistent notistack error snackbar.
4. `Message.jsx` displays it as text only; no actions or navigation.
5. BYOK switching currently calls `restartByokSession()` → `resetSessionId()`:
   - sends `<|REMOVE_SESSION|>`
   - creates a new conversation UUID
   - removes all runner sessions for the conversation
   - loses the TurboLLM session and its history

---

## 4. Definitions

| Term | Meaning |
|---|---|
| Free daily tokens | The token allowance included with every user account, refreshed daily. |
| BYOK | Bring Your Own Key. The user connects their own OpenAI-compatible provider from the profile. |
| Token-limited runner | A runner that consumes account tokens. Currently only `TurboLLM`. |
| Runner switch | Changing the active runner type, e.g. `TurboLLM` → `ByokLLM`. |
| History handoff | Copying the prior conversation transcript into the new runner-scoped session. |
| Source session | The runner session the conversation is being copied from. |
| Target session | The new runner session the conversation is copied to. |

---

## 5. User-facing requirements

### 5.1 Trigger

The popup is shown only when the backend rejects a user message because `tokensRemaining <= 0` for a token-limited runner.

It must not be shown:

- on page load
- for generic errors
- for input-length validation
- for a runner that is not token-limited
- more than once for the same received control message

### 5.2 Logged-out user popup

**Title:**  
> You've used today's free Assistant tokens

**Body:**  
> Your free tokens refresh daily. For a more capable Assistant and a better experience, create a free account and connect your own AI provider, or choose a plan with a larger allowance.

**Actions:**

| Priority | Label | Behaviour |
|---|---|---|
| Primary | Create a free account | Starts the existing FusionAuth login/registration flow. |
| Secondary | View plans | Opens the existing in-page subscription view. |
| Tertiary | Not now | Closes the popup and adds an inline chat notice. |

### 5.3 Logged-in user popup

**Title:**  
> You've used today's free Assistant tokens

**Body:**  
> Your free tokens refresh daily. Connect your own AI provider to use the model you prefer and get a better experience. You can also upgrade for a larger daily allowance.

**Actions:**

| Priority | Label | Behaviour |
|---|---|---|
| Primary | Set up your own model | Opens Profile → AI Provider (BYOK) and scrolls/focuses the BYOK section. |
| Secondary | Upgrade plan | Opens Profile → Subscription. |
| Tertiary | Not now | Closes the popup and adds an inline chat notice. |

The primary action must be visually marked as recommended, e.g. a small `Recommended` label or badge.

### 5.4 Popup presentation

- MUI `Dialog`, `maxWidth="sm"`, responsive on mobile.
- Clear title, short body, primary/secondary action stack, and a quiet “Not now” action.
- Use an appropriate icon, e.g. key/model or sparkle, not an error/warning icon.
- Focus the primary action when opened.
- Escape and “Not now” close the dialog.
- Never stack multiple dialogs or combine with the old `</llm-error>` snackbar.
- The popup must not look like a hard failure; it is an upgrade/engagement prompt.
- The dialog and its profile/subscription follow-up must render above the expanded chat container. Keep the chat's normal layering, and temporarily lower it below the modal layer only while one of those dialogs is open.

### 5.5 Inline chat notice

After the popup is dismissed, add a compact inline notice to the chat transcript:

> Today's free Assistant tokens are used up. They refresh daily. You can set up your own model in Profile → AI Provider, or upgrade your plan.

Requirements:

- Not a snackbar.
- Styled as a neutral/system message, not an error.
- Contains no HugLLM/TestLLM wording.
- May include one compact `Open Profile` action using the same navigation as the popup.
- Added only once per exhausted-token attempt.
- Not added while the popup is still open.
- Dismissible by the user; only one token-limit notice is kept at a time.
- Cleared when a new message is sent, a new chat/session is started, or the runner changes.

### 5.6 Frequency

- The dialog is dismissible.
- If the user dismisses it and later sends another message that is rejected for the same reason, the dialog may appear again.
- It must never appear twice for the same rejection event.
- It must never appear while another instance is already open.

---

## 6. Backend control contract

### 6.1 New WebSocket frame

Replace the token-limit use of `</llm-error>` with:

```
</llm-token-limit>{"reason":"daily_allowance_exhausted","signedIn":false,"byokEnabled":true}
```

JSON fields:

| Field | Type | Purpose |
|---|---|---|
| `reason` | string | `"daily_allowance_exhausted"` for this flow. |
| `signedIn` | bool | Whether the current session user is a signed-in account. |
| `byokEnabled` | bool | Whether the service has BYOK enabled. If false, the BYOK action is hidden and “Upgrade plan” becomes primary. |

Notes:

- The payload contains no runner names and no token counts.
- Generic errors continue to use `</llm-error>`.
- Unknown `</llm-...>` control frames are already ignored safely by the MAUI chat client, so old clients will not display raw text.

### 6.2 Why a new frame

- The frontend needs structured state (`signedIn`, `byokEnabled`) to choose the right UX.
- The old plain-text error cannot support actions or navigation.
- Keeping token exhaustion separate from generic errors avoids brittle string matching and keeps responsibilities clear.

---

## 7. Frontend design — FreeNetworkMonitor

### 7.1 Message parsing

In `src/components/dashboard/Chat/useWebSocket.jsx`:

- Add a branch for `</llm-token-limit>` before `</llm-error>`.
- Parse the JSON payload.
- Set a new state object, e.g. `tokenLimitPrompt` in `useChatState`:
  ```js
  {
    open: true,
    reason: 'daily_allowance_exhausted',
    signedIn: false,
    byokEnabled: true
  }
  ```
- Do not call `setMessage` for this frame.
- Malformed JSON falls back to a generic error message; it must not crash the chat.

### 7.2 New component

Create a dedicated component, e.g.:

```
src/components/dashboard/Chat/TokenLimitDialog.jsx
```

Responsibilities:

- Render the correct logged-out or logged-in variant.
- Emit actions: `onCreateAccount`, `onSetupByok`, `onUpgrade`, `onDismiss`.
- Contain no backend or history logic.
- Use MUI components consistent with the existing chat/profile UI.

Rendered by `ChatContent.jsx` alongside `<Message … />`.

### 7.3 Navigation

Use the existing in-page Profile dialog. Do not add a new page or route for the web dashboard.

Introduce a shared UI event, e.g.:

```js
window.dispatchEvent(new CustomEvent('open-account-dialog', {
  detail: { view: 'profile', section: 'byok' }
}));
```

or:

```js
window.dispatchEvent(new CustomEvent('open-account-dialog', {
  detail: { view: 'subscription' }
}));
```

Ownership as implemented:

- `Dashboard` listens for `open-account-dialog`, stores a request with a nonce, and forwards it to `MiniProfile`.
- `MiniProfile` opens `ProfileDialog` and passes the requested section.
- `ProfileDialog` receives the requested view: `profile` or `subscription`.
- When `section === 'byok'`, `LlmProviderSettings` scrolls itself into view and focuses the provider field.
- The chat temporarily drops below the modal layer while the token or profile dialog is open, then returns to its normal layer when they close. This keeps the chat's existing priority without raising the profile dialog above its own Select menus or nested dialogs.

Action mapping as implemented:

| Action | Actual behaviour |
|---|---|
| Create a free account | Navigates to `/start-login-proxy?redirect=/dashboard?initView=profile&section=byok`, which starts the existing FusionAuth login flow and then opens Profile → AI Provider. |
| Set up your own model | Dispatches `{ view: 'profile', section: 'byok' }`; `Dashboard` opens the in-page BYOK view. If the browser is not signed in, it goes through the login proxy and returns to the same BYOK view. |
| Upgrade plan | Dispatches `{ view: 'subscription' }`; `Dashboard` opens the in-page subscription view. |
| View plans (logged out) | Navigates to `/subscription/`. The in-page `ProfileDialog` is only available to signed-in users. |

Outside the dashboard, the same actions fall back to login-proxied dashboard URLs:

- BYOK: `/start-login-proxy?redirect=/dashboard?initView=profile&section=byok`
- Upgrade: `/start-login-proxy?redirect=/dashboard?initViewSub=true`

The login proxy stores the requested path and restores it after FusionAuth authentication, so the deep link survives the login round-trip.

### 7.4 Inline notice

- Add a `system`/`notice` message type to the chat transcript, separate from `message`/snackbar.
- `useChatState` gets a new `chatNotices` list or equivalent.
- `ChatContent` renders notices above or within the transcript.
- Dismissing the dialog appends one notice.
- The notice must not be persisted across page reloads unless existing system messages already are.

### 7.5 History switch behaviour

When BYOK is saved successfully, or the runner toggles to/from `ByokLLM`:

- Do **not** call `resetSessionId()`.
- Do **not** send `<|REMOVE_SESSION|>`.
- Do **not** create a new frontend conversation UUID.
- Set the new runner type and close the socket so `useWebSocket` reconnects with the same conversation id and new runner type.
- Queue `<|REPLAY_HISTORY|>` for after the new session is ready.
- Clear the current `llmFeedback` as the existing `resetLLM()` effect does; the replay restores it from the copied backend history.

Because the backend session id is `conversation_user_runnerType`, the new runner automatically gets a new backend session id while the frontend conversation id stays stable.

### 7.6 No pending-message resend

- The rejected user message is not stored or automatically re-sent.
- After completing BYOK setup or upgrading, the user retypes and sends the message.
- The popup copy should not promise automatic retry.

---

## 8. Backend design — NetworkMonitorService

### 8.1 Token-limit response

In `NetworkMonitorService/Services/LLMService.cs` `UserInput`:

- Keep the existing `tokensRemaining <= 0 && IsLLMTokenLimited(...)` check.
- Replace the current `altText` and user-facing strings.
- Send `</llm-token-limit>` with the JSON payload.
- Remove all HugLLM/TestLLM wording and “demo TurboLLM tokens” wording.
- Keep `SendErrorSocketMessage` for unrelated errors.

Add a helper, e.g.:

```csharp
private Task SendTokenLimitSocketMessage(bool signedIn, bool byokEnabled, string requestSessionId)
```

The `byokEnabled` value comes from `_byokConfigService != null`.

### 8.2 Runner-switch detection for history handoff

In `NetworkMonitorService/Services/LLMService.cs` `StartNewSession`:

- Capture the previous runner type before overwriting `oldSessionData.LLMRunnerType`.
- Capture the previous runner session id:
  ```csharp
  oldSessionData.RunnerSessions[previousRunnerType].SessionId
  ```
- If the new runner type differs and the previous session id is non-empty:
  - set `serviceObj.HistoryFromSessionId = previousRunnerSessionId`
  - set a flag indicating this is a runner switch, not a reconnect
- Do not set `HistoryFromSessionId` for same-runner reconnects.
- Do not remove the previous runner session. It must remain available for later use.

This class already owns request-session and runner-session orchestration, so the switch decision belongs here.

---

## 9. Backend design — NetworkMonitorLLM

### 9.1 New handoff service

Create:

```
NetworkMonitorLLM/Services/History/SessionHistoryHandoff.cs
```

Interface:

```csharp
public interface ISessionHistoryHandoff
{
    Task<HistoryDisplayName?> CopyAsync(
        string sourceSessionId,
        string targetSessionId,
        string targetRunnerType,
        string targetUserId,
        CancellationToken cancellationToken = default);
}
```

Responsibilities:

- Load the source `HistoryDisplayName` from durable storage.
- Deep-copy:
  - `History`
  - `HistorySequences`
  - `NextHistorySequence`
  - `Name`
  - `UserId`
- Set:
  - `SessionId = targetSessionId`
  - `LlmType = targetRunnerType`
- Save the copy under the target session id.
- Leave the source history and source session untouched.
- Be idempotent: if the target already exists, do not overwrite it.

Dependencies:

- `IHistoryStorage`
- `ILocalLlmSessionStore`
- `RunnerSessionProfiles`

It must not know about runners, WebSockets, tokens, or UI.

### 9.2 LLMFactory responsibility

`NetworkMonitorLLM/Services/Factory/LLMFactory.cs` remains the owner of in-memory history and runner seeding.

Add a narrow method:

```csharp
void SeedHistoryForSession(string targetSessionId, HistoryDisplayName source);
```

It populates:

- `_sessionHistories[targetSessionId]`
- `_sessionHistorySequences[targetSessionId]`

and preserves source metadata needed for the new session's `HistoryDisplayName`.

`LLMFactory.CreateRunner` continues to:

- take the seeded history
- avoid re-loading from storage when history is already present
- create the correct runner for the runner type

Do not add cross-session copy logic inside `CreateRunner`.

### 9.3 LLMService orchestration

In `NetworkMonitorLLM/Services/LLMService.cs` `StartProcess`:

When `serviceObj.HistoryFromSessionId` is non-empty and the target session does not already exist:

1. Best-effort flush the source session:
   ```csharp
   await _llmFactory.SaveHistoryForSessionAsync(sourceSessionId);
   ```
2. Copy:
   ```csharp
   var seed = await _historyHandoff.CopyAsync(...);
   ```
3. Seed:
   ```csharp
   _llmFactory.SeedHistoryForSession(targetSessionId, seed);
   ```
4. Continue with normal runner/session creation.

If any step fails:

- log a warning
- continue starting the target session with empty history
- do not block the user or fail the whole session start
- do not delete or modify the source session

### 9.4 Replay ownership

- `ReplayHistory` remains in the runner classes for this change.
- The runner is a consumer of history, not the owner of history transfer.
- No history-copy code is added to `OpenAIRunner` or `LLMProcessRunner`.
- After the target session is seeded, the normal `<|REPLAY_HISTORY|>` path replays the copied transcript to the UI.

A future refactor may extract `IHistoryReplayer` from the duplicated runner implementations, but that is not part of this specification.

---

## 10. Data flow

### 10.1 Token exhaustion

```
User sends message
  → NetworkMonitorService.LLMService.UserInput
  → tokensRemaining <= 0 && IsLLMTokenLimited(runner)
  → send </llm-token-limit>{reason,signedIn,byokEnabled}
  → FreeNetworkMonitor useWebSocket
  → TokenLimitDialog opens
  → User chooses action or Not now
```

### 10.2 BYOK setup and runner switch

```
TokenLimitDialog → "Set up your own model"
  → open ProfileDialog → AI Provider (BYOK)
  → user saves provider
  → LlmProviderSettings fires byok-config-changed { hasConfig: true }
  → Chat switches runner to ByokLLM
  → same frontend conversation id
  → no <|REMOVE_SESSION|>
  → WebSocket reconnects with runner=ByokLLM
  → NetworkMonitorService.StartNewSession detects runner change
  → sets HistoryFromSessionId
  → NetworkMonitorLLM copies history to target ByokLLM session
  → new session ready
  → <|REPLAY_HISTORY|> replays transcript
```

### 10.3 History retention

- `conversation_user_TurboLLM` remains intact.
- `conversation_user_ByokLLM` is created with a copy of the transcript.
- `HistoryList` filters by `llmType` (`HistoryList.jsx:19`), so the user sees the correct conversation per runner.
- No old history is deleted.

---

## 11. SOLID ownership summary

| Responsibility | Owner |
|---|---|
| Detect token exhaustion and emit structured control frame | `NetworkMonitorService.LLMService` |
| Detect runner switch and supply source session id | `NetworkMonitorService.LLMService.StartNewSession` |
| Carry handoff contract | `LLMServiceObj` |
| Copy history between sessions | New `ISessionHistoryHandoff` |
| Own in-memory session history and seed runners | `LLMFactory` |
| Orchestrate start/session creation | `NetworkMonitorLLM.LLMService.StartProcess` |
| Consume history and replay transcript | `OpenAIRunner` / `LLMProcessRunner` |
| Render popup and navigation | FreeNetworkMonitor React components |

No new responsibility is added to `ILLMRunner` or `ReplayHistory`.

---

## 12. Error handling and edge cases

| Case | Behaviour |
|---|---|
| Malformed `</llm-token-limit>` JSON | Log warning, show generic error, do not crash. |
| User dismisses popup | Close dialog, add inline notice. |
| User triggers another rejected send | May show dialog again; never stack. |
| BYOK save fails | Do not switch runner; keep current session. |
| History source missing | Start target with empty history; log warning. |
| History copy fails | Start target with empty history; log warning; do not block. |
| Target history already exists | Do not overwrite; reuse existing target state. |
| BYOK not enabled on service | Hide BYOK action; make upgrade primary. |
| Anonymous user | Show Create a free account and View plans; no BYOK action. |
| Old MAUI client receives new frame | Unknown `</llm-...>` frame is ignored; no raw text displayed. |

---

## 13. Security and privacy

- The history handoff is server-side and must verify the source session belongs to the same user as the target.
- Never copy a session across different `UserId` values.
- Do not send history content in the control frame.
- Do not expose provider keys or BYOK ciphertext in any popup, log, or control message.
- The `signedIn` and `byokEnabled` values are non-sensitive.
- Existing authentication and BYOK authorization remain unchanged.

---

## 14. MAUI / NetworkMonitorChatRazorLib

### Decision

Implemented in this change.

### Implementation

- `WebSocketService.ProcessControlMessage` handles `</llm-token-limit>`, parses the JSON payload, and falls back to a generic error for malformed payloads.
- `ChatStateService` stores `TokenLimitPrompt` and `TokenLimitNotice`.
- `Chat.razor` renders the modal and the inline notice after dismissal.
- Modal navigation links:
  - Create account: `AppConstants.FrontendUrl/start-login-proxy?redirect=/dashboard?initView=profile&section=byok`
  - View plans (logged out): `AppConstants.FrontendUrl/subscription/`
  - Upgrade: `AppConstants.FrontendUrl/start-login-proxy?redirect=/dashboard?initViewSub=true`
  - BYOK: `AppConstants.FrontendUrl/start-login-proxy?redirect=/dashboard?initView=profile&section=byok`
- BYOK, upgrade, and create-account links go through the login proxy because the MAUI Assistant can be signed in to the service without an active browser session on the frontend. The login proxy stores the requested dashboard view and restores it after FusionAuth authentication, so the user still lands on Profile → AI Provider (or Subscription) instead of the dashboard home.
- The dashboard now parses `initView=profile` and `section=byok`, so the MAUI BYOK deep link opens the profile dialog on the correct section.
- Modal and notice styling lives in `QuantumSecure/wwwroot/css/chat.css`.
- External links use normal anchors. The MAUI Blazor WebView handlers open `target="_blank"` navigations in the system browser on both Android (API 29+) and Windows.

### Compatibility

- The new backend frame is safe for older MAUI clients because unknown `</llm-...>` messages are ignored.
- Current MAUI clients now show the guidance modal.

---

## 15. Testing

### NetworkMonitorService

- Token-exhausted response sends `</llm-token-limit>` with correct `signedIn` and `byokEnabled`.
- No HugLLM/TestLLM or “demo tokens” strings remain in the token-limit path.
- Same-runner reconnect does not set `HistoryFromSessionId`.
- Runner-type change sets `HistoryFromSessionId` from the previous runner session.
- Previous runner session is not removed.

### NetworkMonitorLLM

- Handoff copies history, sequences, name and user id.
- Source history remains unchanged.
- Target history is saved under the target session id with `LlmType = ByokLLM`.
- Missing source starts empty without failure.
- Existing target is not overwritten.
- Seeded runner receives the copied history and can replay it.

### FreeNetworkMonitor

- `</llm-token-limit>` opens the dialog, not the snackbar.
- Logged-out variant shows Create account / View plans / Not now.
- Logged-in variant shows Set up your own model / Upgrade plan / Not now.
- `byokEnabled=false` hides BYOK and promotes upgrade.
- Actions open the correct in-page profile/subscription views.
- Dismiss adds exactly one inline notice.
- No `HugLLM` or `TestLLM` text appears in the popup or notice.
- BYOK switch preserves the conversation id and does not send `<|REMOVE_SESSION|>`.
- Existing TurboLLM history remains available under TurboLLM.

### MAUI

- New frame opens the modal.
- Buttons open the correct external pages.
- Dismissal adds the inline notice.

### Verification run (2026-12-03)

- `NetworkMonitorLLM` build: passed.
- Relevant `NetworkMonitorLLM` tests: 19/19 passed.
- `NetworkMonitorService` build: passed.
- Relevant `NetworkMonitorService` tests: 31/31 passed.
- `NetworkMonitorChatRazorLib-Linux` build: passed.
- Frontend automated tests were not run because Node.js/npm is unavailable in this environment.

---

## 16. Acceptance criteria

1. A token-limited user with zero tokens sees the new popup, not a snackbar.
2. The popup copy never mentions HugLLM, TestLLM, TurboLLM, or “demo” tokens.
3. Anonymous users are guided to create a free account and view plans.
4. Signed-in users are guided first to BYOK, with upgrade as the secondary option.
5. Signed-in BYOK and upgrade actions open the existing in-page profile/subscription views; logged-out “View plans” opens `/subscription/`.
6. Dismissing the popup produces a neutral inline chat notice.
7. Saving a BYOK provider switches to `ByokLLM` without losing the current conversation.
8. The original TurboLLM session and history remain available for later use.
9. The new runner replays the copied transcript after the switch.
10. No regression in generic `</llm-error>` handling.
11. Relevant backend and frontend tests pass.

---

## 17. Assumptions requiring confirmation

1. The frontend conversation id remains stable across the BYOK switch; only the backend runner-scoped session id changes.
2. The TurboLLM and ByokLLM histories are intentionally separate after the switch. Switching back to TurboLLM returns to the original TurboLLM thread, not the later Byok transcript.
3. The popup may reappear on a later rejected send after dismissal.
4. “View plans” for anonymous users opens `/subscription/`, which already handles the login-first flow.
5. MAUI guidance is implemented in this change; older clients ignore the new frame until updated.
6. No automatic retry of the rejected message is required.
