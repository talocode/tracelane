# TraceLane

**Agent run tracing** — spans for LLM, tool, retrieval, and handoff steps with tokens, credits, and failure receipts.

Part of **[Talocode](https://talocode.site)**. Hosted at `/v1/tracelane/*`.

| | |
|--|--|
| **npm** | `npm install @talocode/tracelane` |
| **Cloud** | `https://api.talocode.site/v1/tracelane/*` |
| **Auth** | `TALOCODE_API_KEY` |

## Why TraceLane?

Production agents fail silently. You need a **receipt chain**: which tool ran, what failed, cost, and duration — not only the final answer.

## Install

```bash
npm install @talocode/tracelane
```

## Local engine

```ts
import { createRun, startSpan, endSpan, completeRun } from '@talocode/tracelane'

const run = createRun({ name: 'support-agent' })
const span = startSpan(run.id, { name: 'search', kind: 'tool' })
endSpan(run.id, span.id, { status: 'ok', costCredits: 5 })
const done = completeRun(run.id)
```

## Cloud client

```ts
import { TraceLaneClient } from '@talocode/tracelane'
const t = new TraceLaneClient({ apiKey: process.env.TALOCODE_API_KEY })
const run = await t.createRun({ name: 'job' })
```

## Routes / credits

| Action | Credits |
|--------|---------|
| Create run | 1 |
| Start/end span | 0 |
| Complete run | 1 |
| List / get | 0–1 |
| Export | 2 |

v0.1 store is process-local (in-memory).

## Talocode ecosystem

| Project | What it is |
|---------|------------|
| **[VerifyLane](https://github.com/talocode/verifylane)** | Deterministic verification for agent code |
| **[TraceLane](https://github.com/talocode/tracelane)** | Agent run / span tracing |
| **[HandoffLane](https://github.com/talocode/handofflane)** | Schema handoff validation |
| **[StyleLane](https://github.com/talocode/stylelane)** | Repo constitution / taste packs |
| **[SearchLane](https://github.com/talocode/searchlane)** | Agent web search & research |
| **[Tera](https://github.com/talocode/tera)** | AI chat / writing / coding API |
| **[Codra](https://github.com/talocode/codra)** | Coding agent |
| **[StackLane](https://github.com/talocode/stacklane)** | Cloud keys, credits, spend caps |
| **[GateLane](https://github.com/talocode/gatelane)** | MCP gateway |
| **[Agent Browser](https://github.com/talocode/agent-browser)** | Browser automation |

More: [github.com/talocode](https://github.com/talocode) · [talocode.site](https://talocode.site) · [docs.talocode.site](https://docs.talocode.site)

## License

MIT © Talocode

