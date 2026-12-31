---
title: Tracing & Observability
minutes: 20
---

Evals tell you *how often* the agent succeeds. **Traces** tell you *why* it failed. A trace is the full record of one run: every model call with its input and output, every tool call with arguments and results, timings, tokens and cost, arranged as a tree.

## What to record

For every run:

- [ ] A run id, user (or tenant) id, agent version (prompt + tools + model), start and end time
- [ ] Each **model call:** model, input tokens (and cached tokens), output tokens, latency, stop reason
- [ ] Each **tool call:** name, arguments, result size, duration, success or error
- [ ] Subagent runs as **child spans** of the tool call that started them
- [ ] The final outcome, plus any user feedback (thumbs up/down, a correction)

## Spans and trees

Observability tools model a run as nested **spans**:

```text
run  "resolve ticket #8812"                         38.2s  $0.21
├─ llm  claude-opus-5-5                           4.1s   in 6,200 (cached 5,100) / out 310
├─ tool get_customer(email=jo@acme.io)              0.2s   ✓
├─ llm  claude-opus-5-5                           3.8s
├─ tool explore("where is VAT computed?")          21.5s   ✓  ← a subagent
│  ├─ llm  claude-haiku-5-5  …
│  └─ tool grep("vat", "src/") …
└─ llm  claude-opus-5-5                           5.0s   end_turn
```

OpenTelemetry has emerging conventions for generative-AI spans, and most LLM observability tools (Langfuse, LangSmith, Arize Phoenix, Braintrust, Weights & Biases Weave, Helicone and others) accept traces from common frameworks with a few lines of setup. You can also start with structured JSON logs and a script.

## Using traces

- **Debugging:** find the step where it went wrong: a bad tool result, a misread instruction, a wrong tool choice.
- **Cost hunting:** which steps or tools dominate tokens? Is caching hitting?
- **Finding eval cases:** failed production runs become new eval tasks.
- **Monitoring:** dashboards of success rate, cost per task, latency, error rates and tool failure rates, with alerts on changes.

## Privacy

Traces contain whatever users and tools put into the agent: personal data, documents, credentials if you're unlucky. Treat traces like production data: access control, retention limits, and redaction of secrets and sensitive fields before they're stored.

## Read transcripts

The most useful habit in agent engineering costs nothing: **read raw transcripts regularly**, especially failures. Dashboards show that something changed; transcripts show what the model actually saw and did. Many fixes are obvious once you see the transcript ("oh, the tool returned an empty list and it assumed the customer didn't exist").

```playground Build a trace and find the expensive step
import json

trace = []
def span(kind, name, ms, tin=0, tout=0, cached=0, ok=True, parent=None):
    trace.append({"kind": kind, "name": name, "ms": ms, "in": tin, "out": tout, "cached": cached, "ok": ok, "parent": parent})

span("llm", "plan", 4100, 6200, 310, cached=5100)
span("tool", "get_customer", 200)
span("llm", "decide", 3800, 6900, 120, cached=6200)
span("tool", "explore (subagent)", 21500)
span("llm", "subagent step 1", 2100, 3000, 200, parent="explore (subagent)")
span("tool", "grep", 300, parent="explore (subagent)")
span("llm", "subagent step 2", 2400, 41000, 250, parent="explore (subagent)")   # a huge tool result got pasted in
span("llm", "answer", 5000, 7400, 420, cached=6900)

PRICE_IN, PRICE_CACHED, PRICE_OUT = 4 / 1e6, 0.4 / 1e6, 20 / 1e6
def cost(s): return (s["in"] - s["cached"]) * PRICE_IN + s["cached"] * PRICE_CACHED + s["out"] * PRICE_OUT

for s in trace:
    indent = "   └─ " if s["parent"] else "├─ "
    print(f"{indent}{s['kind']:4} {s['name']:22} {s['ms'] / 1000:5.1f}s  ${cost(s):.4f}")
worst = max(trace, key=cost)
print(f"\nmost expensive span: '{worst['name']}' with {worst['in']:,} input tokens. Look at its input: probably an untruncated tool result.")
```

```quiz
? What does a trace give you that an eval score doesn't?
+ The step-by-step record of a run, showing where and why it went wrong
- A success rate
- Faster runs
> Evals measure; traces explain.

? How should a subagent's work appear in a trace?
+ As child spans under the tool call that started it
- As a separate, unrelated trace
- It shouldn't appear
> Nesting keeps multi-agent runs debuggable.

? Why do traces need access control and redaction?
+ They contain user data, documents and sometimes secrets that passed through the agent
- They're too large
- Regulations ban logging
> Treat traces like production data.
```
