---
title: When One Agent Is Better
minutes: 15
---

Multi-agent systems are exciting, and they're often the wrong choice. Every extra agent adds cost, latency, handoff losses and new ways to fail. The question isn't "could this be multi-agent?" but "does splitting it beat one well-equipped agent, measurably?"

## The costs

- **Tokens:** each agent has its own system prompt, tool definitions and loop. Multi-agent systems commonly use several times (sometimes over ten times) the tokens of one agent on the same task.
- **Lost context:** every handoff is a summary, and summaries drop details. The worker didn't know the user hates verbose answers; the reviewer didn't know why the writer chose that structure.
- **Conflicting decisions:** parallel agents make choices independently. Two workers building parts of one app may pick incompatible styles, libraries or data formats.
- **Debugging:** a wrong final answer could come from any agent, any handoff or the synthesis. Traces get large.
- **Coordination overhead:** the lead spends turns planning, delegating and reading reports.

## When it pays off

| Signal | Why multi-agent helps |
| --- | --- |
| The task is **broad** and splits into independent parts | Parallel exploration; each part gets a clean context |
| Parts need **lots of reading** but produce little output | Context isolation |
| Parts need **different permissions** | A read-only researcher, a writer with edit rights |
| Some parts suit **a cheaper model** | Route bulk work to small models |
| You need **independent review** | A fresh agent isn't anchored on the author's reasoning |

## When it doesn't

- The work is **sequential and tightly coupled** (most coding tasks on one feature; writing one coherent document).
- One agent **already succeeds** at it: measure before splitting.
- The total context fits comfortably in one agent, especially with clearing and compaction (module 5).
- Latency matters more than breadth.

## A sensible progression

1. Start with **one agent** with good tools and a good prompt.
2. Add **context management** (lean results, clearing, compaction, notes).
3. Add **subagents for exploration** (read-only, return summaries). This is the multi-agent step with the best cost/benefit ratio.
4. Only then consider **parallel workers** or **specialist teams**, and keep them if evals show the gain is worth the cost.

```playground Is splitting worth it?
def compare(name, single, multi):
    s_cost, s_quality, s_time = single
    m_cost, m_quality, m_time = multi
    print(f"{name}")
    print(f"  single agent: ${s_cost:.2f}, quality {s_quality:.0%}, {s_time} min")
    print(f"  multi-agent:  ${m_cost:.2f}, quality {m_quality:.0%}, {m_time} min")
    gain = m_quality - s_quality
    verdict = "worth it" if gain >= 0.10 and m_cost / s_cost < 8 else "not worth it"
    print(f"  → {gain:+.0%} quality for {m_cost / s_cost:.1f}x cost: {verdict}\n")

# Made-up eval results, the kind you'd measure yourself (module 10):
compare("Broad market research (10 competitors)", single=(0.90, 0.55, 22), multi=(4.10, 0.82, 7))
compare("Fix one bug in one module",            single=(0.35, 0.86, 6),  multi=(1.40, 0.84, 9))
compare("Summarize one 30-page report",         single=(0.12, 0.90, 1),  multi=(0.60, 0.91, 2))
```

```quiz
? What's often the multi-agent step with the best cost/benefit ratio?
+ Read-only subagents for exploration that return short summaries
- A team of ten specialists
- Debate between five agents on every answer
> They keep the main context clean at modest cost.

? Two parallel workers each build half of a web page. What's a likely problem?
+ They make independent, incompatible decisions about styles, structure or libraries
- They finish too quickly
- They can't use tools
> Tightly coupled work suits one agent, or very explicit shared conventions.

? How should you decide whether a multi-agent design is better?
+ Measure it against a single-agent baseline on the same tasks: quality, cost and latency
- If it's more complex, it's better
- Ask the model
> Evals decide architecture.
```
