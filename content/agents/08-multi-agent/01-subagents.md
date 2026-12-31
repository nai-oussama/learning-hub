---
title: Subagents
minutes: 25
---

A **subagent** is an agent your agent starts to do part of the job: it gets its own instructions, its own tools and, most importantly, its **own fresh context window**. It works on its piece, then returns a short result. The main agent never sees the subagent's dozens of tool calls, only its conclusion.

## Why split work this way

The main reason is **context**, not parallelism. Suppose answering a question requires reading 30 files. If the main agent reads them, its context fills with 30 files of text it'll never need again, and every later step pays for them. If a subagent reads them and returns "the retry logic lives in `src/net/retry.py`, lines 40–88; it uses exponential backoff capped at 30s", the main agent gets the 40 tokens it actually needed.

| Benefit | How |
| --- | --- |
| **Clean context** | Exploration noise stays in the subagent |
| **Focus** | A narrow task with a narrow prompt and tool set |
| **Parallelism** | Several subagents can run at once |
| **Cheaper models** | Subagents doing simple work (search, summarize) can use a smaller model |
| **Least privilege** | A research subagent gets read-only tools |

## Subagent as a tool

The simplest implementation: make "run a subagent" a tool of the main agent. The tool's code runs a whole agent loop and returns its final text.

```python
def run_subagent(task: str, tools: list, tool_functions: dict) -> str:
    """Run a separate agent with a fresh context and return only its final report."""
    response, _ = run_agent(                       # the loop from module 3
        task=task,
        tools=tools,
        tool_functions=tool_functions,
        system="You are a research subagent. Investigate the task using your tools, then reply "
               "with a concise report (under 200 words) with file paths and line numbers. "
               "Don't make changes.",
        max_steps=30,
    )
    return next(b.text for b in response.content if b.type == "text")

explore_tool = {
    "name": "explore",
    "description": "Delegate a read-only investigation (finding where something is implemented, "
                   "how a module works, what calls a function) to a subagent with its own context. "
                   "Give it a specific question. Returns a short report.",
    "input_schema": {"type": "object", "properties": {"question": {"type": "string"}}, "required": ["question"]},
}
```

## Writing the handoff

A subagent starts with **nothing** but what you give it. It doesn't see the conversation, the user's preferences or what the main agent already tried. So the task must be self-contained:

- ❌ `"Look into the bug."`
- ✅ `"In the repository at /work, find why POST /invoices returns 500 when the client has no VAT number. The traceback points to src/billing/tax.py. Report the cause and the lines involved. Don't edit anything."`

And ask for a specific **output shape** ("under 200 words, include file paths"), so the main agent can use it.

## What to delegate

Good subagent tasks are **separable** (they don't need constant back-and-forth), **context-heavy** (lots of reading, little output) and **verifiable**. Examples: searching a codebase, reading and summarizing a set of documents, researching one sub-question, reviewing a diff for one kind of problem, running and diagnosing a test suite.

Poor ones: tightly coupled work where each step depends on the other agent's latest decisions, such as two subagents editing the same file.

```playground Context saved by delegating
import json

files = {f"src/module_{i}.py": "def handler():\n    pass\n" * 150 for i in range(30)}

def approx_tokens(x): return len(json.dumps(x)) // 4

# Main agent reads everything itself:
main_context = sum(approx_tokens(content) for content in files.values())
print(f"main agent reads 30 files itself: +{main_context:,} tokens in its context, resent on every later step")

# A subagent reads them in its own context and returns a short report:
report = "Retry logic: src/module_17.py lines 40-88, exponential backoff capped at 30 s; called from module_3 and module_22."
print(f"subagent does it:                +{approx_tokens(report):,} tokens in the main context")
later_steps = 15
print(f"\nover {later_steps} later steps, that's ~{main_context * later_steps:,} vs ~{approx_tokens(report) * later_steps:,} input tokens")
```

```quiz
? What's the main benefit of a subagent?
+ It does context-heavy work in its own fresh context and returns only a short result, keeping the main agent's context clean
- It makes every task faster
- It always uses a better model
> Parallelism and cheaper models are bonuses; context isolation is the core.

? Why must a subagent's task description be self-contained?
+ The subagent sees nothing of the main conversation, only what's in its task
- Subagents can't read long prompts
- To save tokens
> Include the goal, the relevant facts, constraints and the output shape.

? Which task is a poor fit for subagents?
- Searching a large codebase for where a feature lives
- Summarizing twenty documents
+ Two agents editing the same file in an interleaved back-and-forth
> Tightly coupled work suffers from handoff losses and conflicts.
```
