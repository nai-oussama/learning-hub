---
title: How LLMs Work, for Builders
minutes: 25
---

You don't need to train a model to build great agents, but you do need an accurate mental model of what one is and isn't. Most agent bugs come from assuming the model works like a program, a database or a person, when it's none of those.

## A model predicts the next token

A large language model reads text as **tokens** (pieces of words: `agent`, `ic`, ` AI`) and repeatedly predicts the next one. Everything it does, from answering a question to calling a tool, is that same prediction, shaped by training to follow instructions and use tools well.

Consequences that matter for builders:

- **It only knows what's in its context** (the text you send this request) plus what it learned in training. It has no memory of your last request unless you send it again.
- **Its training has a cutoff date.** Anything newer (today's prices, your company's docs, yesterday's news) must come from a tool or your prompt.
- **It can be confidently wrong.** A fluent answer isn't a checked answer. Give it ways to verify (search, run code, read the file) and check its output where it matters.
- **It's probabilistic.** The same prompt can produce different outputs. Design for variation: validate outputs, and test on many examples, not one.

## The context window

The **context window** is everything the model can see in one request: the system prompt, the tool definitions, the conversation, tool results, documents. Modern models have large windows (hundreds of thousands to a million tokens), but bigger isn't free:

- **You pay for every token** you send, on every request. An agent loop resends the growing history each step.
- **More text can mean less focus.** Burying the important instruction under 200 pages of logs makes it easier to miss.
- **Latency grows** with input size.

So a key agent skill is **context engineering**: putting the right information in front of the model at the right time, and keeping the rest out. You'll spend all of module 5 on it.

```playground Count tokens and cost, roughly
# Real tokenizers differ per model; ~4 characters per token is a common rule of thumb for English.
def approx_tokens(text):
    return max(1, round(len(text) / 4))

system = "You are a support agent for Acme. Be concise. Use the tools to look things up." * 3
tools_json = '{"name": "search_docs", "description": "Search the help center", ...}' * 6
turn = "Customer: my invoice shows the wrong VAT number, can you fix it?"

PRICE_IN, PRICE_OUT = 4.00, 20.00        # dollars per million tokens (an example price list)
history = system + tools_json
total_in = total_out = 0
for step in range(1, 9):                 # an 8-step agent run
    history += turn + " tool result: " + "account data " * 120   # ~400 tokens of tool output per step
    tin, tout = approx_tokens(history), 150
    total_in += tin; total_out += tout
    print(f"step {step}: sends ~{tin:>5} input tokens")

cost = total_in / 1e6 * PRICE_IN + total_out / 1e6 * PRICE_OUT
print(f"\nwhole run: ~{total_in:,} input + {total_out:,} output tokens ≈ ${cost:.4f}")
print("Notice: the history is resent every step, so input tokens grow fastest.")
```

## Input and output tokens

Providers price **input** (what you send) and **output** (what the model writes) separately, and output usually costs several times more per token. For agents, input dominates, because every step resends the history. That's why **prompt caching** (paying a fraction for a prefix the provider has seen recently) matters so much for agents; you'll use it in module 12.

## Model sizes and the trade-off triangle

Providers offer families of models: large, most capable ones; mid-size ones; and small, fast, cheap ones. As an example, Anthropic's current lineup includes **Claude Opus** (most capable for everyday hard work), **Claude Sonnet** (balanced), and **Claude Haiku** (fast and cheap), with prices per million input tokens ranging from about $0.10 to $4 for these tiers. OpenAI, Google and open-weight models have similar tiers.

You're always trading **capability**, **cost** and **latency**. Common patterns:

- Start with the most capable model to find out what's *possible*, then try cheaper ones and measure whether quality holds.
- Use a smaller model for simple, high-volume sub-tasks (classifying, extracting, summarizing search results) and a stronger one for planning and hard reasoning.
- Judge by **cost per completed task**, not cost per call: a cheap model that needs three retries isn't cheap.

## Thinking (reasoning)

Modern models can **think** before answering: they produce internal reasoning, then the answer. This helps a lot on multi-step problems and tool use. Many APIs let you control how much effort goes into it. In Anthropic's API, current models use **adaptive thinking**, where the model decides how much to think, and an **effort** setting (`low` to `max`) trades thoroughness against tokens. Thinking tokens are billed as output, so higher effort costs more and takes longer; it's worth it for hard agent tasks and often not for simple ones.

## Sampling and determinism

You may see parameters like `temperature`. Lower values make outputs more predictable, higher ones more varied. Newer reasoning models often fix or ignore these, and you shouldn't rely on any setting to make outputs perfectly repeatable. Reliability comes from good prompts, structured output, validation and evals, not from a magic temperature.

## What models are bad at (so tools should do it)

| Weak spot | Give it a tool instead |
| --- | --- |
| Exact arithmetic on big numbers, dates and time zones | A calculator or code execution |
| Facts after the training cutoff, or private data | Search, retrieval, database queries |
| Counting characters, precise string manipulation | Code |
| Remembering earlier sessions | A memory tool or a database |
| Knowing whether its own code works | Running the tests |

A good rule: **if a deterministic program can do it, let a tool do it.** Keep the model for judgment, language and deciding what to do next.

```quiz
? An agent loop runs 10 steps. Why do input tokens usually dominate its cost?
+ Each step resends the whole growing history (system prompt, tools, previous steps and results)
- Input tokens are more expensive than output tokens
- The model reads its output twice
> That's why prompt caching and keeping context lean matter so much for agents.

? A model confidently states a library function that doesn't exist. What's the best fix in an agent?
- Ask it to be more careful
+ Give it a way to verify, such as reading the docs or running the code, and feed back the error
- Raise the temperature
> Models can be fluently wrong. Tools that check reality turn guesses into verified work.

? How should you choose between a large and a small model for an agent?
+ Measure quality and cost per completed task on your own examples, starting from the capable model and stepping down where quality holds
- Always use the cheapest model
- Always use the largest model
> The right choice depends on the task, and only measurement tells you.
```
