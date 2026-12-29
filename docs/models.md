# Models and pricing

## Live metadata

The extension discovers the catalog available to each configured provider entry
from that gateway's live `models` endpoint: `https://opencode.ai/inference/v1/models`
for Console and `https://opencode.ai/inference/go/v1/models` for Go. The former
Zen gateway is now Console's pay-as-you-go inference service. Live responses
provide names, context windows, maximum output lengths, reasoning support and
effort options, image input, and tool-calling support used by Copilot Chat.
Console free-tier entries can be filtered to cost-free models only.

Console device-code profiles skip public discovery: models come from the selected
organization's configuration on the Console server and never show public or
other-organization models. Console service-account key entries use the public
discovery catalog like Go.

Requests resolve each model's SDK metadata to its wire protocol, with model-family
fallbacks when metadata is unavailable. Generic OpenCode gateway bases are mapped
to the canonical `/inference` routes: `openai/v1` for Chat Completions and Responses,
`anthropic/v1` for Messages, and `google/v1beta/models` for Gemini, with `/go` after
`/inference` for Go models. This includes Gemini contributor models on Go, whose
Google route is absent from the legacy `/zen/go/v1` gateway. Custom endpoints and
explicit protocol-specific bases are preserved.
The Console server, discovery URLs, and inference URLs share one OpenCode origin
constant. Legacy `/zen` bases in cached descriptors are normalized on use.

Fields the live responses omit are enriched from the canonical `opencode` and
`opencode-go` providers in a six-hour models.dev snapshot
(`https://models.dev/api.json`) stored in VS Code `globalState`. Stale metadata
is returned immediately while refresh runs and remains available during
models.dev outages. Models served by discovery before models.dev catalogs them
use a small supplemental entry — currently the Go-only ids `hy3-preview`,
`deepseek-flash`, `minimax-m2.5`, `kimi-k2.5`, `glm-5.1`, `glm-5`,
`qwen3.5-plus`, `mimo-v2-pro`, `mimo-v2-omni`, `omen-alpha`, `kimi-k2.6`,
`grok-4.6`, and `qwen3.6-plus`, plus the Console-only ids `jev-1.13` and
`jev-1.13-free` —
which is superseded by the canonical upstream entry once it lands. Discovery
also serves legacy alias ids (currently the Go id `deepseek-flash` for
`deepseek-v4.1-flash`); the alias is hidden whenever the canonical id appears
in the same discovery response.

Successful Console and Go catalog results are cached per entry (mode, free-only
scope, and a fingerprint of the credential) for up to 24 hours in
`globalState`. When discovery fails or no key is configured, the extension
falls back to the cached catalog and then to a bundled snapshot:

| Gateway | Model | Context |
| --- | --- | ---: |
| Console | DeepSeek V4.1 Flash Free | 200K |
| Console | Nemotron 3.5 Super VL Free | 1M |
| Console | Big Pickle | 200K |
| Console | Kimi K2.5 | 256K |
| Go | Kimi K2.6 | 256K |
| Go | DeepSeek V4.1 Flash | 1M |
| Go | MiniMax-M3 | 1M |
| Go | Qwen3.7 Plus | 1M |
| Go | GLM-5.3 | 1M |
| Go | Kimi K3 | 1M |

Live catalog results remain authoritative when they differ from this snapshot.

## Context window size

Each model entry exposes a Context Window control in the Copilot Chat model
picker (`src/models/options.ts`): Auto, fixed tiers below the model's input
limit, and Maximum.
[Context Window control](https://github.com/copilot-chat-userland/kit/blob/main/docs/context-window.md)
describes the tiers, how older turns are trimmed, and how the context indicator
reads the selection.

Tiers fit below the model's advertised input limit, and trimming applies across
all four endpoint dialects. Thinking Budget remains available by right-clicking
the model in **Chat: Manage Language Models**.

## Pricing

The model picker displays each model's input, cached-input, and output pricing
when the live catalog or models.dev metadata reports a cost. Models with a
`-free` suffix plus `big-pickle` are shown as Free. When no discovered pricing
is available, the extension falls back to the official rates below
(USD per 1M tokens):

| Model | Input | Cached input | Output |
| --- | ---: | ---: | ---: |
| Kimi K2.6 | $0.95 | $0.16 | $4.00 |
| DeepSeek V4 Flash | $0.15 | $0.003 | $0.60 |
| MiniMax-M3 | $0.30 | $0.06 | $1.20 |
| Qwen3.7 Plus | $0.40 | $0.04 | $1.60 |

Prices never override the discovered catalog values; they only fill gaps.

## Copilot SDK sessions

[Copilot SDK sessions](https://github.com/copilot-chat-userland/kit/blob/main/docs/copilot-sdk-sessions.md)
discover reasoning efforts through a separate path from Local chat and accept a
fixed set of effort names.

OpenCode's native `off`, `on`, and `auto` choices remain available in Local
chat, but the SDK picker filters them out. Toggle-only models therefore have no
SDK Thinking Level control, and graded models omit Off in SDK sessions. Use
Local chat for those choices, Thinking Budget, and Context Window; the SDK
picker does not expose the separate budget or context controls.
