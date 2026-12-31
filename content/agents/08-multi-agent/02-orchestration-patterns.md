---
title: Multi-Agent Orchestration
minutes: 25
---

Once you have subagents, you can arrange several agents in a system. The vocabulary varies between frameworks, but a few shapes cover most real designs.

## Pattern 1: Orchestrator and workers

A lead agent plans, delegates subtasks to workers (often in parallel), and synthesizes the results. It's the orchestrator-workers workflow from module 4, but the orchestrator and the workers are full agents with tools and loops.

```text
                 ┌──▶ worker agent: sub-question A ─┐
 lead agent ─────┼──▶ worker agent: sub-question B ─┼──▶ lead agent synthesizes
 (plans)         └──▶ worker agent: sub-question C ─┘     (may send follow-ups)
```

This is how deep-research systems work: Anthropic has written about its multi-agent research system, where a lead agent spawns subagents to explore different aspects of a question in parallel and then combines their findings. It reported large gains over a single agent on broad research questions, at the cost of using many times more tokens.

## Pattern 2: Handoffs (routing between specialists)

One agent handles the conversation until the task belongs to a specialist, then **hands off** control: the specialist takes over the conversation (with the relevant context). Customer service is the classic case: a triage agent hands off to billing, technical or returns agents. Frameworks such as the OpenAI Agents SDK make handoffs a first-class concept.

## Pattern 3: Pipelines of agents

Agents in a fixed sequence, each doing a stage: researcher → writer → editor → fact-checker. It's prompt chaining with agents as the steps. The order is in your code.

## Pattern 4: Debate and review

Agents check each other: one proposes, another critiques; or several draft independently and a judge picks. The evaluator-optimizer pattern with agents.

## Shared state

Agents in a system need to share information. Options:

| Option | How | Good for |
| --- | --- | --- |
| **Return values** | Each worker returns a report to its parent | Most cases; simplest |
| **Shared files or a store** | Workers write results to files or a database; the lead reads them | Big outputs that shouldn't pass through anyone's context |
| **Messages** | Agents message each other | Longer-lived teams of agents |

Writing big results to files and passing *references* ("findings in `research/pricing.md`") keeps everyone's context small.

## Design rules

1. **Give the lead agent a delegation guide:** how many subagents for what size of task, how to write self-contained tasks, and when to do the work itself. Without one, leads either spawn twenty agents for a simple question or never delegate.
2. **Scale effort to the task:** a simple fact needs one agent and a few tool calls; a broad comparison might need several workers.
3. **Make results comparable:** ask every worker for the same output shape, so synthesis is easy.
4. **Trace everything** (module 10): multi-agent failures are hard to debug without seeing each agent's steps.

```playground Orchestrator with parallel workers
import asyncio, random

async def worker(subtask):
    await asyncio.sleep(random.uniform(0.1, 0.4))      # pretend this agent searches and reads
    facts = {"pricing": "Plan A €12/mo, Plan B €20/mo", "reviews": "A: 4.1★ (2k reviews), B: 4.6★ (900)",
             "features": "B adds SSO and audit logs; A has a free tier"}
    return {"subtask": subtask, "finding": facts[subtask], "sources": [f"https://example.com/{subtask}"]}

async def orchestrator(goal):
    plan = ["pricing", "reviews", "features"]           # in reality: the lead agent plans this with a model call
    print(f"lead: '{goal}' → {len(plan)} workers in parallel")
    results = await asyncio.gather(*(worker(s) for s in plan))
    for r in results:
        print(f"  worker[{r['subtask']}]: {r['finding']}  ({r['sources'][0]})")
    return "lead: B costs more but adds SSO and rates higher; choose A only if the free tier matters."

print(await orchestrator("Compare tools A and B for a 10-person team"))
```

```quiz
? What's the trade-off of multi-agent research systems versus a single agent?
+ They can cover broad questions better and faster through parallel exploration, but use many times more tokens
- They're always cheaper
- They never need a lead agent
> Use them where breadth justifies the cost.

? In a handoff pattern, what happens?
+ Control of the conversation passes from one agent to a specialist agent better suited to the task
- Two agents answer at the same time
- The user is transferred to a human
> Triage agents handing off to billing or technical agents are the classic example.

? Workers produce long reports. How can you keep the lead agent's context small?
+ Have workers write full results to files and return short summaries with references
- Ask workers to write shorter
- Use a bigger context window
> Pass references, not payloads.
```
