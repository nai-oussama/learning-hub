---
title: Messages & System Prompts
minutes: 20
---

Every request to a chat model is a list of **messages** plus, usually, a **system prompt**. Knowing what goes where, and why, is the foundation of everything else in this module.

## The three roles

| Role | Who writes it | What it's for |
| --- | --- | --- |
| **system** | You, the developer | Who the assistant is, its goal, rules, tools to prefer, output format. Stable across the conversation |
| **user** | The end user, or your code | Requests, documents, data, and (in agents) tool results |
| **assistant** | The model | Its replies, and its tool calls |

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    system="You are Atlas, a travel-planning assistant for Wayfare. Answer in plain English, "
           "use metric units, and never book anything without the user's explicit confirmation.",
    messages=[
        {"role": "user", "content": "I have 4 days in Portugal in May. Ideas?"},
    ],
)
```

The system prompt carries more weight than user text: it's where the **operator** (you) sets the rules. Users can ask for many things, but a well-written system prompt defines the boundaries.

## What belongs in a system prompt

A strong system prompt for an assistant or agent usually covers:

1. **Role and context:** who it is, who it's helping, what product it's part of.
2. **The goal:** what a successful interaction achieves.
3. **How to work:** which tools to prefer, when to ask a clarifying question, when to stop.
4. **Constraints:** what it must never do, and why.
5. **Output:** format, length, tone.

```text
You are the support agent for Ledgerly, an invoicing app for freelancers.

Goal: resolve the customer's issue in as few messages as possible, or hand off to a
human with a clear summary when you can't.

How to work:
- Look up the customer's account with get_account before answering account questions.
- Search the help center with search_docs before explaining how a feature works; quote it.
- If a fix needs a refund, a plan change or a data deletion, don't do it yourself:
  call escalate_to_human with a one-paragraph summary.

Style: friendly, concise, no jargon. Use short paragraphs, not bullet-point walls.
```

## Explain the why

Models follow instructions better when they understand the reason. Compare:

- ❌ `NEVER use ellipses.`
- ✅ `Your replies are read aloud by a text-to-speech engine, so avoid ellipses: it can't pronounce them.`

The second version lets the model generalize: it'll also avoid other things a speech engine can't read, like emoji or tables.

## Be specific, and show examples

Vague prompts get generic results. Say exactly what you want, and when format matters, show an example (a **few-shot** prompt):

```text
Classify the support ticket into exactly one category: billing, bug, feature_request, account, other.

<example>
Ticket: "I was charged twice this month."
Category: billing
</example>
<example>
Ticket: "The export button does nothing in Safari."
Category: bug
</example>
```

Use examples that are varied and representative, because models copy what they see, including mistakes and quirks.

## Structure long prompts with tags

When a prompt mixes instructions, documents and data, wrap each part in descriptive tags so the model can tell them apart, and so instructions can refer to them:

```text
<instructions>
Answer the question using only the contract below. Quote the clause you rely on.
If the contract doesn't say, answer "Not specified in the contract."
</instructions>

<contract>
...
</contract>

<question>Can the client terminate early, and with how much notice?</question>
```

For long documents, put the documents **first** and the question **last**: models tend to answer better when the request comes after the material.

## Mid-conversation instructions

Sometimes your code needs to give the model new operator-level information partway through (a mode change, an updated rule, the current time). Rewriting the system prompt every turn is expensive because it invalidates cached context. Some APIs let you add a system message later in the conversation instead. In Anthropic's API, current models accept a `{"role": "system", ...}` message inside `messages`, after a user turn:

```python
messages = history + [
    {"role": "user", "content": "Okay, go ahead."},
    {"role": "system", "content": "The user has upgraded to Pro: plan-limited features are now available."},
]
```

```playground Build a system prompt from parts
def build_system_prompt(product, goal, tools, rules, style):
    parts = [f"You are the assistant for {product}.", f"\nGoal: {goal}", "\nHow to work:"]
    parts += [f"- {t}" for t in tools]
    parts.append("\nRules:")
    parts += [f"- {r}" for r in rules]
    parts.append(f"\nStyle: {style}")
    return "\n".join(parts)

prompt = build_system_prompt(
    product="Wayfare, a trip-planning app",
    goal="Help the user plan a trip they're excited about, within their budget.",
    tools=["Use search_flights before quoting any prices; prices change hourly.",
           "Ask at most one clarifying question before suggesting options."],
    rules=["Never book without explicit confirmation, because bookings cost the user money.",
           "Say so if you don't know; don't invent opening hours or prices."],
    style="Warm, concise, metric units, short paragraphs.",
)
print(prompt)
print(f"\n~{len(prompt) // 4} tokens. Keep this stable so it can be cached across requests.")
```

```quiz
? Where should rules that apply to the whole conversation go?
+ In the system prompt
- In the first assistant message
- In every user message
> The system prompt is the operator's channel, and keeping it stable also lets it be cached.

? Why explain the reason behind an instruction?
- Models ignore instructions without reasons
+ The model can generalize the intent to cases the rule didn't spell out
- It makes the prompt shorter
> Context about why lets the model make better judgment calls.

? You're asking a question about a 50-page document. Where should the question go?
- Before the document
+ After the document, at the end of the prompt
- In the system prompt only
> Putting long material first and the request last tends to give better answers.
```
