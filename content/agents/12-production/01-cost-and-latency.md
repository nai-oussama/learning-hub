---
title: Cost & Latency
minutes: 25
---

A demo agent that costs $2 and takes 3 minutes per task is fine. The same agent serving 10,000 tasks a day is a $600,000-a-month bill and a lot of waiting users. Most agents can be made several times cheaper and faster without losing quality, if you measure first and change one lever at a time.

## Measure first

Log `usage` from every model call (input, output, cache reads and writes) and wall-clock time per step. Then compute what matters: **cost and latency per completed task**, not per call. A cheaper configuration that fails more often, or needs more steps, may cost more per success.

## The levers, roughly in order

### 1. Prompt caching (usually the biggest, easiest win)

Agents resend the same prefix (tools, system prompt, earlier conversation) on every step. Caching it makes those tokens far cheaper and faster. On Anthropic's API, mark the end of the stable part with `cache_control`:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    tools=TOOLS,                                     # stable: part of the cached prefix
    system=[{"type": "text", "text": LONG_SYSTEM_PROMPT,
             "cache_control": {"type": "ephemeral"}}],
    messages=messages,
)
print(response.usage.cache_creation_input_tokens, response.usage.cache_read_input_tokens)
```

Cache reads cost about a tenth of normal input; writing to the cache costs a little more than normal input. Caches match **exact prefixes**, so anything that changes (a timestamp, a shuffled tool list, a per-request id) must come *after* the cached part. Check `cache_read_input_tokens` to confirm it's working.

### 2. Less context

Lean tool results, clearing old results, compaction, subagents (module 5). Every token removed is saved on every later step.

### 3. Fewer steps

Better tool design (one task-shaped tool instead of three), parallel tool calls, programmatic tool calling (one script instead of many round trips), and clear instructions so the agent doesn't wander.

### 4. Effort and model choice

Lower effort means fewer thinking tokens and more consolidated tool calls; try it on routine tasks and measure. Smaller models for sub-tasks (classification, summarizing search results, simple subagents). But measure the simplest option first: the most capable model at a lower effort often matches a cascade of smaller models, with less complexity.

### 5. Batch what isn't urgent

Work that doesn't need an immediate answer (nightly reports, bulk classification, evals) can go through a batch API at a large discount: Anthropic's Message Batches API costs half the normal price, with results within 24 hours (usually much sooner).

## Latency

Users feel **time to first output** and **total time**:

- **Stream** everything a person waits on (lesson 3).
- **Parallelize** independent tool calls and subagents.
- **Cache** (cached prefixes are also faster to process).
- **Show progress** for long tasks ("Searching orders… Checking tracking…"), so waiting feels purposeful.
- **Lower effort** where depth isn't needed; some providers also offer faster (and pricier) inference modes.

```playground Where does the money go?
steps = 12
system_and_tools = 9000          # tokens: stable prefix
per_step_growth = 1800           # tokens: each step's model turn + tool result
out_per_step = 300
PRICE = {"in": 4.00, "cache_read": 0.40, "cache_write": 5.00, "out": 20.00}   # $ per million tokens (example prices)

def run_cost(cache=False, lean=False):
    growth = per_step_growth // 3 if lean else per_step_growth
    total, history = 0.0, 0
    for s in range(steps):
        prefix = system_and_tools + history        # everything before this step's new content
        if cache:
            read = prefix if s > 0 else 0
            write = growth if s > 0 else prefix + growth
            total += read * PRICE["cache_read"] + write * PRICE["cache_write"]
        else:
            total += (prefix + growth) * PRICE["in"]
        total += out_per_step * PRICE["out"]
        history += growth
    return total / 1e6

base = run_cost()
for label, c in [("no optimizations", base), ("prompt caching", run_cost(cache=True)),
                 ("lean tool results", run_cost(lean=True)), ("both", run_cost(cache=True, lean=True))]:
    print(f"{label:18} ${c:.4f} per task   ({c / base:.0%} of baseline)   → ${c * 10000 * 30:,.0f}/month at 10k tasks/day")
```

```quiz
? Why is prompt caching especially valuable for agents?
+ Each step resends the same long prefix (tools, system prompt, earlier turns), which caching makes much cheaper and faster
- It caches the model's answers so it doesn't need to think
- It reduces output tokens
> Cache reads cost a fraction of normal input tokens.

? Caching isn't hitting even though the system prompt is "the same". What's a likely cause?
+ Something before the cache breakpoint changes per request, such as a timestamp or a reordered tool list
- The prompt is too short to matter
- Caching only works on weekends
> Caches match exact prefixes; keep changing content after them.

? What's the right way to judge a cheaper configuration?
+ Cost per completed task at the same quality, measured on your eval set
- Cost per API call
- Whether the model name is cheaper
> Retries and extra steps can make "cheap" expensive.
```
