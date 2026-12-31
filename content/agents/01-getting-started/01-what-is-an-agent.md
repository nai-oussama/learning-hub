---
title: What an AI Agent Is
minutes: 15
---

An **AI agent** is a system where a language model decides, step by step, what to do next to reach a goal: which tool to call, what to look up, when to try again, and when it's done. Instead of answering one question, it works in a **loop**: it looks at the situation, takes an action, sees what happened, and decides again.

```text
          ┌──────────────────────────────────────────┐
          ▼                                          │
   ┌─────────────┐    ┌──────────────┐    ┌───────────────────┐
   │   Context   │───▶│  Model picks │───▶│  Run the action   │
   │ goal + what │    │  next action │    │ (tool, code, API) │
   │  happened   │    └──────┬───────┘    └───────────────────┘
   └─────────────┘           │ "done"
                             ▼
                        final answer
```

That loop is the whole idea. Everything else in this program (tools, memory, MCP, evals, safety) is about making that loop capable, reliable and safe.

## A spectrum, not a switch

Not every AI feature should be an agent. It helps to think of a spectrum, from fully scripted to fully model-driven:

| Level | Who decides the steps | Example |
| --- | --- | --- |
| **Single call** | You (one step) | "Summarize this support ticket" |
| **Workflow** | You write the steps in code; the model fills each one in | Classify the ticket → pick a template → draft a reply → check its tone |
| **Agent** | The model decides the steps as it goes | "Resolve this ticket": it searches the docs, checks the customer's account, tries a fix, asks a follow-up |

Anthropic's widely read guide [*Building effective agents*](https://www.anthropic.com/engineering/building-effective-agents) makes the same split: **workflows** are systems where LLMs and tools are orchestrated through predefined code paths; **agents** are systems where the LLM dynamically directs its own process and tool usage.

## When you actually need an agent

Agents cost more (many model calls instead of one), are slower, and are harder to test. Reach for one only when all four answers are *yes*:

1. **Complexity:** is the task multi-step and hard to fully specify in advance? ("Fix this failing test" yes; "extract the date from this invoice" no.)
2. **Value:** is the outcome worth the extra cost and time?
3. **Viability:** can a model actually do this kind of task well today?
4. **Recoverability:** can mistakes be caught and undone (tests, review, rollback, approval)?

If any answer is *no*, use a single call or a workflow. The best agent builders are the ones who know when not to build an agent.

## What agents are good at today

- **Coding:** reading a codebase, making a change across files, running the tests, fixing what broke.
- **Research:** searching many sources, reading them, and writing a cited summary.
- **Operations and support:** looking things up across internal systems and taking routine actions.
- **Data work:** exploring a dataset with code, making charts, answering questions.
- **Computer use:** operating apps and websites that have no API.

The common thread: tasks with a clear goal, a way to check progress (tests pass, the answer is cited, the form is submitted), and tools that let the model see and act.

## The parts of an agent

| Part | What it is | Module |
| --- | --- | --- |
| **Model** | The LLM that reasons and picks actions | 1–2 |
| **Instructions** | The system prompt: role, goal, rules, style | 2 |
| **Tools** | Functions the model can call: search, read a file, run code, send an email | 3 |
| **Loop / harness** | The code that calls the model, runs its tools, and feeds results back | 3, 9 |
| **Context and memory** | What the model can see right now, and what it remembers across sessions | 5 |
| **Environment** | Where actions happen: a sandbox, a browser, a computer, your systems via MCP | 6–7 |
| **Guardrails and evals** | What stops bad actions, and how you know it works | 10–11 |

## A tiny agent, with a pretend model

The playground below can't call a real model (that needs an API key, which must never sit in a web page). Instead it uses a **scripted stand-in** that answers the way a real model would. The loop around it is real, and it's the same shape you'll write with the real API in module 3.

```playground The agent loop, in miniature
# A scripted stand-in for a model: it looks at the conversation so far and picks the next action.
def fake_model(history):
    seen = [h for h in history if h["role"] == "tool"]
    if not seen:
        return {"action": "tool", "tool": "search_flights", "args": {"to": "Lisbon"}}
    if len(seen) == 1:
        return {"action": "tool", "tool": "check_budget", "args": {"price": 180}}
    return {"action": "done", "answer": "Book flight TP1351 to Lisbon for 180 euros: it fits your budget."}

TOOLS = {
    "search_flights": lambda to: [{"flight": "TP1351", "to": to, "price": 180}, {"flight": "FR8341", "to": to, "price": 95, "bags": "none"}],
    "check_budget": lambda price: {"budget": 250, "fits": price <= 250},
}

history = [{"role": "user", "content": "Find me a flight to Lisbon with a checked bag, under my budget."}]
for step in range(1, 10):                       # always cap the number of steps
    decision = fake_model(history)
    if decision["action"] == "done":
        print(f"step {step}: DONE → {decision['answer']}")
        break
    result = TOOLS[decision["tool"]](**decision["args"])
    print(f"step {step}: called {decision['tool']}({decision['args']}) → {result}")
    history.append({"role": "tool", "content": result})
```

Notice three things that every agent has: the **history** grows with each step, the **tools** are plain functions, and the loop has a **step limit**, so a confused model can't run forever.

```quiz
? What makes a system an agent rather than a workflow?
- It uses a language model
- It calls more than one tool
+ The model decides which steps to take and when it's finished, instead of following a path fixed in code
> In a workflow, your code decides the steps. In an agent, the model does.

? A feature extracts the total from uploaded invoices. Should it be an agent?
+ No: it's one well-defined step, so a single call (with structured output) is cheaper, faster and easier to test
- Yes, agents are always more accurate
- Only if it uses tools
> Use the simplest approach that works. Agents earn their cost on open-ended, multi-step tasks.

? Why does every agent loop need a step limit?
- To save memory
+ So a model that gets confused or stuck can't keep calling tools forever
- The API requires it
> Caps on steps, time and cost are basic safety rails for any loop.
```
