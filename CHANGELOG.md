# Changelog

## 2.1.11

### Patch Changes

- 8ba53fd: Point repository, support, and documentation links at the new `copilot-chat-userland/opencode` home. The Marketplace extension ID is unchanged.

## 2.1.10

### Patch Changes

- 0b66252: Fix repeated tool names and harden request encoding
  
  - Gateways that resend the full function name on every streamed delta no longer produce concatenated tool names.
  - History conversion drops empty turns, starts with a user turn, forwards tool-result images to the model, and no longer sends lone UTF-16 surrogates.
  - API-key fingerprints ignore surrounding whitespace, retries share one total deadline, and the picker shows cached-input prices.
  
  Shared provider plumbing now comes from the copilot-chat-kit submodule, so fixes land in every Copilot Chat provider extension at once.
- c018451: Resync supplemental model mirrors with current models.dev metadata and refresh the bundled fallback catalog for currently served Go and Console ids.

## 2.1.9

### Patch Changes

- a49df7b: Stabilize reasoning segment identity so thinking stays in one bubble

  The chat renderer assigns fallback ids and timing to id-less thinking
  parts as they render; the next delta then reads as a different reasoning
  run and the model stops merging, splitting one reasoning stream into a
  bubble per delta ("thinking cut off"). Reporters now send a stable
  request-scoped segment id on every thinking part, keeping all deltas of
  a segment mergeable for the whole stream.

## 2.1.8

### Patch Changes

- 822e871: Keep streamed reasoning in one thinking bubble when usage arrives mid-stream

  Copilot Chat merges a provider's thinking deltas only while the previous
  reported part is also thinking, so interleaved usage data parts split
  reasoning into one "Thought" bubble per delta and made long reasoning
  appear cut off. Usage data parts are now held back while a thinking
  segment is open and flushed when the segment closes.

## 2.1.7

### Patch Changes

- 99b8726: Re-mirror supplemental model metadata from models.dev canonicals (kimi-k2.5 cache rate, qwen plus-tier family and token-budget controls).

## 2.1.6

### Patch Changes

- f405eab: Count tool results, tool arguments, thinking, and image inputs when budgeting Copilot Chat context, and explain how to recover from context-window errors.

## 2.1.5

### Patch Changes

- de5b931: Route MiniMax M3.1 Flash to the chat completions endpoint on both gateways,
  matching the documented Go route instead of the MiniMax Messages fallback.

## 2.1.4

### Patch Changes

- 11763ba: Map aborted requests to a friendly "Request cancelled or timed out" message in
  shared error formatting instead of surfacing the raw AbortError text.

## 2.1.3

### Patch Changes

- e70234a: Resync model metadata with the current lineups: add Go supplemental mirrors for the discovery-served `kimi-k2.6`, `grok-4.6`, and `qwen3.6-plus` ids (mirrored from their Console canonical entries) and refresh the offline fallback catalog with currently served ids.

## 2.1.2

### Patch Changes

- c4b5352: Resolve OpenCode gateway URLs by model protocol, including Gemini on Go and metadata fallback. Derive discovery and inference URLs from shared canonical OpenCode constants while supporting legacy cached gateway bases.

## 2.1.1

### Patch Changes

- 4a81054: Document Copilot SDK reasoning controls and their supported effort tiers, and add regression coverage for discovery and native request translation. Existing provider request behavior is preserved.

## 2.1.0

### Minor Changes

- 4d8d943: Console device sign-in now requests organization scoping (`supports_org_scope`) during device authorization and honors a server-granted organization (`org_id`) from the token grant and refresh responses.

  - Sessions that Console scoped to an organization can no longer switch organizations locally — sign in again to choose a different one, and refreshes reject a scope change.
  - Multi-organization accounts without a server scope are no longer pinned to the first organization automatically; pick one after sign-in or from Manage (single-organization accounts still self-select).
  - Refreshes that return a new organization notify model catalogs so they re-provision for the new organization.
  - Entries no longer carry an `entryId`: model IDs are the raw hosted IDs (the host namespaces them per entry group), key entries are scoped by their API-key fingerprint, and deleting or re-adding an entry re-provisions its credential without stale-handle rejection.

## 2.0.1

### Patch Changes

- 1691ec5: Align thinking controls with live-verified gateway behavior (probed 2026-10-09)

  - GLM 5.1/5.2/5.3 are thinking-only on both gateways: `reasoning_effort: "none"` and `thinking: {type: "disabled"}` are rejected, so Off now maps to the lowest accepted effort (`low`) and the effort picker offers `off/low/high/max`
  - MiniMax M3 accepts `thinking: {type: "disabled"}` when off (both gateways); `enabled` stays omitted from the M3 payload since the Go gateway rejects it (adaptive/disabled only)
  - MiMo models accept only `low/high` efforts — `medium` was removed from the picker (rejected upstream)
  - Supplemental mirrors updated from live probes: glm-5.1/glm-5 and mimo-v2-pro/mimo-v2-omni gain verified effort lists, omen-alpha and hy3-preview gain `max`, and hy3-preview's shape now matches its accepted toggle+effort set

## 2.0.0

### Major Changes

- 659ac20: Require an explicit stable entryId for native API-key entries. Separate model selection identities from credential, catalog, and usage scopes, reject stale handles after key rotation, and validate account aliases. Serialize discovery journal mutations and keep account details out of journal records.

  Add entryId to existing key entries and reselect models. All model IDs are qualified, including the default device-session profile; display-name inference and older usage migration are removed.

### Minor Changes

- c8c976b: Account separation across OpenCode providers, with a simpler split of
  responsibilities. The extension now manages only OpenCode Console
  device-code accounts (named profiles): one signed-in session token
  authenticates both the Console and Go gateways, so a Go entry can reference
  a different account by profile, or both gateways can share one account.
  Service-account keys are never stored by the extension; command-managed
  key sign-ins are removed and keys stay user-managed in VS Code provider
  entries (with an optional stable entry label that keeps model IDs and usage
  scopes stable across key rotation).
  Model IDs are now qualified per credential so multiple entries of one vendor
  cannot collide; the default Console device profile and the command-managed Go
  credential keep unqualified IDs for compatibility with earlier model selections.
  Signed-out sessions no longer race credential refreshes, 401 retries only
  refresh session-backed credentials, Go device-code sign-in prompts for an
  account profile, account listings derive from stored sessions, credential
  changes re-provision every provider entry automatically, sign-in flows end
  with an "Add OpenCode entry" step, and the new **Review entries
  and accounts** action reconciles stored accounts against the model entries
  VS Code's Language Models editor knows about. Inline completion requests
  authenticate with the chosen account's session via
  `opencode.inlineSuggestionsAccount`.

### Patch Changes

- 02c0b0e: Preserve thinking before answers and parallel tool calls, and explicitly close thinking when visible output or stream completion begins. Keep Responses item IDs, call IDs, and output indexes linked so interleaved arguments reach the correct tool. Preserve chat calls when a gateway alternates indexed and ID-only deltas.

  Parse the final SSE block before validating completion, and generate distinct fallback IDs for simultaneous tool calls and Google calls arriving in separate stream events.

- 00e6c7a: Fail chat responses with an explicit error when the upstream stream ends without
  a completion reason, is cut off by the model's output token limit or content
  filter, or stalls past the request/stream idle timeout, instead of stopping
  mid-inference silently. Responses-stream parallel tool calls now flush
  individually as each completes, a completed message item no longer flushes
  in-flight sibling tool calls, and chat tool deltas without an index no longer
  fragment into malformed calls.

## 1.0.1

### Patch Changes

- 22704e7: Route npm-less `qwen3.8-max` requests on the zen/consumer gateway to its
  documented (and live-verified) chat-completions endpoint. The gateway now
  rejects `qwen3.8-max` on `/messages` with a `ModelProtocolUnsupported`
  error; the Go gateway keeps the messages shape.

## 1.0.0

### Major Changes

- Launch OpenCode Bridge for Copilot Chat v1.0.0 under the new extension ID `grikomsn.opencode-bridge-for-copilot-chat` and restore Visual Studio Marketplace publishing. Remove the temporary GitHub update notifier in favor of VS Code updates. Users of the previous extension should disable or uninstall it, install the new listing, and sign in again; existing `opencode.*` settings retain their names.

## 0.8.0

### Minor Changes

- 1416b17: Transition OpenCode Zen into OpenCode Console, matching upstream's consolidation of the Zen gateway into the Console.

  - The `opencodezen` provider group is removed; former Zen entries now live in the OpenCode Console group against the same `https://opencode.ai/zen/v1` gateway. Console and Go both accept a service-account API key and the Console device-code flow, mirroring upstream's two sign-in methods. Stored Zen API keys, `opencode.defaultMode` values, inline-suggestion gateway values, and usage history migrate automatically.
  - Console model catalogs: service-account keys load the shared public `/models` catalog with free-only filtering, while device-code profiles keep the organization-scoped `/api/config` discovery.
  - Refreshed live model catalogs with new Console models (`jev-1.13`, `jev-1.13-free`, `fledge-alpha-free`) and new Go models (`deepseek-v4-pro`, `mimo-v2.6-flash`, `mimo-v2.6-pro`, `gpt-6-luna`, `grok-4.7`, `qwen3.8-max/flash`), with supplemental metadata for discovery-only ids not yet in models.dev.

## 0.7.3

### Patch Changes

- 8815699: Correct the offline DeepSeek V4 Flash rate to the published Go price and route future Grok and Qwen model ids to their family endpoint even when models.dev omits a package name.

## 0.7.2

### Patch Changes

- 6810020: Mirror canonical upstream metadata for discovery-only Go models before models.dev catalogs them: `deepseek-flash` (DeepSeek V4.1 Flash with limits, image input, reasoning efforts, and published costs), plus the anonymous-discovery ids `minimax-m2.5`, `kimi-k2.5`, `glm-5.1`, `glm-5`, and `qwen3.5-plus`. Also filter internal OpenCode smoke-test ids (`test*`) that leak into authenticated Zen discovery, instead of listing them as unenriched picker entries.

## 0.7.1

### Patch Changes

- 1c8ad84: Open Console device sign-in at `https://opencode.ai/console/device` instead of doubling the `/console` path.

## 0.7.0

### Minor Changes

- 0722c9b: Remove all local OpenCode credential and session importing. OpenCode Console accounts must now use an explicit device-code sign-in initiated from VS Code, and credentials remain in VS Code Secret Storage.

## 0.6.0

### Minor Changes

- 3f2f1bc: Adds a Context Window picker control (Auto, 64K, 128K, 200K, Maximum) that caps how much conversation history each request sends, clamped to the model's advertised input limit across all endpoint dialects.

### Patch Changes

- 3f2f1bc: Fix Auto context size being interpreted as zero input tokens by VS Code, collapsing the context indicator to the output reserve and triggering premature compaction.

  Keep tool results adjacent to their calls instead of inserting an empty user message, fixing strict upstream tool-loop validation.

## 0.5.0

### Minor Changes

- cfe0456: Add experimental, opt-in inline code suggestions (ghost text) powered by the OpenCode gateway with thinking forced off. Enable with `opencode.inlineSuggestions`, choose the gateway (`inlineSuggestionsGateway`, default `go`) and model (`inlineSuggestionsModel`, default `qwen3.7-plus`), and tune debounce, timeout, token budget, and context windows. A new **OpenCode: Set Inline Suggestions Model** command (also in the Manage menu) lists compatible models ordered cheap-and-fast first with measured badges, and can switch the gateway when a Zen-only model is picked; a custom model id remains enterable. Measured on the live gateway: `qwen3.7-plus` (Go) and `qwen3.6-plus` (Zen) complete fill-in-the-middle prompts with zero hidden reasoning. Suggestions never appear in the Copilot Chat prompt box unless separately enabled, and document context is never logged.

### Patch Changes

- c4fc6a3: Resync OpenCode Zen and Go model routing with the updated model catalog: route Go MiniMax M3 and Qwen3.8/3.7 tiers through the native Messages dialect, default Grok 4/Build and Muse Spark families to the Responses gateway when discovery metadata is unavailable, and enrich discovery-only models (currently Hy3 preview) with sibling metadata until models.dev catalogs them.

## 0.4.9

### Patch Changes

- d8adfcb: Temporarily distribute releases as sideloadable VSIX files through GitHub Releases instead of Visual Studio Marketplace, with a daily in-extension check that guides users when a newer VSIX is available.

## 0.4.8

### Patch Changes

- a9ea46b: Refresh Zen and Go fallback models against live discovery: replace delisted Zen free models with Big Pickle and Nemotron 3 Ultra Free, and add GLM-5.3 and Kimi K3 to the Go fallbacks.

## 0.4.7

### Patch Changes

- adcc24e: Register OpenCode Go and Zen token pricing and relative cost tiers with VS Code.

## 0.4.6

### Patch Changes

- 3b6a561: Harden streamed responses by recovering final Responses text, rejecting incomplete tool arguments, retrying transient network failures, and allowing bounded multi-parameter compatibility retries.

## 0.4.5

### Patch Changes

- 1acb8d8: Refresh the public Zen and Go catalogs before applying models.dev metadata so newly added models appear and removed models no longer linger in the picker.

## 0.4.4

### Patch Changes

- 75e4d8a: Clarify that Console profile selection controls usage and management, and offer the VS Code chat model picker to switch the account used for inference.

## 0.4.3

### Patch Changes

- 0926186: Restore the selected Console profile for usage and management after restart, clarify that native model entries retain their own account routing, and keep legacy default Console entries valid.

## 0.4.2

### Patch Changes

- 2a74245: Retry the gateway's generic transient HTTP 500 response before surfacing it to Copilot Chat.

## 0.4.1

### Patch Changes

- 60723d4: Serialize tool-only Chat Completions messages with provider-compatible empty content instead of `null`.

## 0.4.0

### Minor Changes

- 7a43924: Support multiple native Zen and Go API-key entries plus isolated named OpenCode Console OAuth profiles, catalogs, refresh state, organizations, and usage snapshots.

## 0.3.1

### Patch Changes

- 393f13b: Align the README, package metadata, and lockfile identity with the extension's provider groups, image-input support, discovery keywords, and model-specific thinking controls.

## 0.3.0

### Minor Changes

- 678a3ae: Publish OpenCode under its unique Marketplace identity with the same release metadata and documentation conventions as the sibling providers.

## 0.2.0

### Minor Changes

- 94e17ab: Add OpenCode Zen, OpenCode Go, and OpenCode Console authentication and model discovery for Copilot Chat.

### Patch Changes

- 94e17ab: Add shared cross-group usage tracking and status details, a live connection test, configurable catalog freshness, and secret-safe diagnostics and debug logging.
- 94e17ab: Remove redundant provider labels from the VS Code model picker.
- 94e17ab: Add native per-model Thinking Effort and Qwen budget controls, preserve multi-turn reasoning and tool identity, sanitize tool schemas, report native usage, budget context safely, cache authenticated catalogs, and retry recoverable provider failures.
- 94e17ab: Filter disabled OpenCode Console models from the VS Code model picker.
- 94e17ab: Make authenticated OpenCode model discovery authoritative and enrich Zen and Go models with one shared, persisted models.dev metadata snapshot.
- 94e17ab: Group OpenCode Zen, Go, and Console models separately in the Copilot Chat picker and align Kimi and MiniMax thinking payloads with OpenCode.
- 94e17ab: Show model thinking-effort controls in the Copilot Chat composer even when an OpenCode Console catalog omits reasoning capability metadata, and align Qwen budgets, generic reasoning fallbacks, Kimi K2.7 labeling, legacy picker fields, and per-family defaults with the upstream OpenCode provider.
- 94e17ab: Default ordered OpenCode reasoning controls to High, binary thinking controls to On, and provider-managed Qwen thinking to Auto.
- 94e17ab: Make VS Code Secret Storage authoritative for Console authentication and limit local opencode.db integration to an optional read-only, one-way session import.

All notable changes to this project will be documented in this file.
