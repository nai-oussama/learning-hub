---
title: Context Engineering
minutes: 25
---

Prompt engineering is about writing a good instruction. **Context engineering** is the bigger job: deciding what the model sees at every step of a long run (instructions, tool definitions, history, tool results, documents, memories) so it has what it needs and isn't drowning in what it doesn't.

## Context is a budget

Everything in the context window costs money and latency on every step, and the more you add, the easier it is for the important parts to get lost. A useful way to think about it: **the smallest set of high-signal tokens that lets the model do the next step well.**

What fills an agent's context, roughly in order of how fast it grows:

| Part | Grows | Control it with |
| --- | --- | --- |
| Tool results | Fast: every step | Small, filtered results; clearing old results |
| Model turns (incl. thinking) | Every step | Compaction; clearing old thinking |
| Retrieved documents | Per lookup | Retrieve less, better (next lesson) |
| Tool definitions | Fixed, but large with many tools | Fewer tools; tool search |
| System prompt | Fixed | Keep it focused; cache it |

## Strategy 1: Keep tool results lean

The cheapest token is one you never add. Return summaries, not dumps; paginate; truncate with a note; let the model ask for more detail when it needs it (`read_file(path, start_line, end_line)` rather than always the whole file).

## Strategy 2: Clear what's stale

After the agent has read a 3,000-token search result and acted on it, it rarely needs the raw text again. **Clearing** old tool results (replacing them with a short placeholder) keeps the transcript lean without losing the shape of what happened. Some APIs do this server-side: Anthropic's **context editing** (beta) can automatically clear old tool results and thinking blocks when the context passes a threshold.

## Strategy 3: Compaction

When a long run approaches the context limit, **summarize** the history so far into a compact note (what the goal is, what's been done, what was learned, what's next), and continue from that summary instead of the full transcript. You can do it yourself (ask the model for a summary, start a fresh conversation with it), or use a provider feature: Anthropic's API offers server-side **compaction** (beta) that summarizes earlier context automatically when it reaches a trigger size. If you use it, append the model's full response content back to your messages each turn so the compaction state is kept.

Good compaction keeps decisions, open questions, file paths and ids, and drops raw outputs that were already processed.

## Strategy 4: Write things down

For long tasks, have the agent keep **notes outside the context**: a progress file, a to-do list, a scratchpad tool. After compaction or in a new session, it reads the notes and picks up where it left off. This is how coding agents work on tasks that last hours: a `PROGRESS.md` and a test suite tell the next context window what's done.

## Strategy 5: Split the work

When a subtask needs lots of reading (searching a codebase, reading twenty documents), hand it to a **subagent** with its own fresh context that returns only a short summary. The main agent's context stays clean. Module 8 covers this.

## Caching: make the stable part cheap

Order your context from most stable to least stable: tools, then system prompt, then the conversation. Providers cache a stable **prefix**: on Anthropic's API, reading cached input costs about a tenth of the normal input price, and it's faster. A timestamp or random id at the top of your system prompt silently breaks the cache on every request, so keep anything that changes near the end.

```playground Clear old tool results to stay under budget
import json

def tokens(x): return len(json.dumps(x)) // 4

messages = [{"role": "user", "content": "Audit our 6 microservices for outdated dependencies."}]
for i in range(1, 7):
    messages.append({"role": "assistant", "content": f"[tool_use] read_lockfile(service_{i})"})
    messages.append({"role": "user", "content": f"[tool_result] service_{i} lockfile: " + "pkg@1.2.3 " * 300})
print(f"before: {len(messages)} messages, ~{tokens(messages):,} tokens")

def clear_old_tool_results(msgs, keep_last=2):
    tool_msgs = [i for i, m in enumerate(msgs) if str(m["content"]).startswith("[tool_result]")]
    for i in tool_msgs[:-keep_last]:
        service = msgs[i]["content"].split()[1]
        msgs[i] = {"role": "user", "content": f"[tool_result cleared: {service} lockfile, already reviewed]"}
    return msgs

clear_old_tool_results(messages)
print(f"after:  {len(messages)} messages, ~{tokens(messages):,} tokens")
for m in messages[-5:]:
    print("   ", m["content"][:70])
```

```quiz
? An agent has read and acted on a large search result ten steps ago. What's a sensible context strategy?
+ Clear the old result (replace it with a short placeholder) so it stops costing tokens every step
- Keep it forever in case it's needed
- Restart the whole task
> The transcript keeps the shape of what happened without carrying the raw text.

? Why does putting the current time at the top of the system prompt hurt?
+ It changes the prefix on every request, so prompt caching never hits
- Models can't read times
- It makes the prompt too long
> Put changing content after the stable, cacheable prefix.

? How do long-running agents continue after their context is compacted or a new session starts?
- They can't
+ They read notes they wrote outside the context, such as a progress file and a to-do list, plus the summary
- They re-run every previous step
> Externalized state is the agent's memory between context windows.
```
