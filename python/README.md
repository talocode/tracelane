# TraceLane (Python)

**Agent run tracing** — spans for LLM, tool, retrieval, and handoff steps with tokens, credits, and failure receipts.

Part of **[Talocode](https://talocode.site)**. Hosted at `/v1/tracelane/*`.

| | |
|--|--|
| **Package** | `pip install talocode-tracelane` |
| **Import** | `from tracelane import TraceLaneClient` |
| **npm** | `@talocode/tracelane` |
| **Repo** | [github.com/talocode/tracelane](https://github.com/talocode/tracelane) |
| **License** | MIT |

## Why TraceLane?

Production agents fail silently. You need a **receipt chain**: which tool ran, what failed, cost, and duration.

## Install

```bash
pip install -U talocode-tracelane
```

## Quickstart

```python
import os
from tracelane import TraceLaneClient

c = TraceLaneClient(api_key=os.environ["TALOCODE_API_KEY"])
run = c.create_run(name="demo")
span = c.start_span(run["id"], name="search", kind="tool")
c.end_span(run["id"], span["id"], status="ok", cost_credits=5)
done = c.complete_run(run["id"])
print(done)
```

## Credits

| Action | Credits |
|--------|---------|
| Create run | 1 |
| Span start/end | 0 |
| Complete run | 1 |
| Export | 2 |

## Talocode ecosystem

| Project | Role |
|---------|------|
| **[TraceLane](https://github.com/talocode/tracelane)** | This package |
| **[VerifyLane](https://github.com/talocode/verifylane)** | Deterministic verification |
| **[HandoffLane](https://github.com/talocode/handofflane)** | Handoff schema validation |
| **[StyleLane](https://github.com/talocode/stylelane)** | Constitution packs |
| **[SearchLane](https://github.com/talocode/searchlane)** | Agent search |
| **[StackLane](https://github.com/talocode/stacklane)** | Cloud control plane |

More: [github.com/talocode](https://github.com/talocode) · [docs.talocode.site](https://docs.talocode.site)

## License

MIT © Talocode
