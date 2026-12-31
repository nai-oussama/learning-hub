---
title: Prompt Chaining & Routing
minutes: 25
---

Before you build a free-roaming agent, see whether a **workflow** does the job. Workflows break a task into steps your code controls, with a model call at each step. They're cheaper, faster, easier to test and easier to debug, and for many products they're all you need. This module covers the five patterns from Anthropic's *Building effective agents*, starting with the two simplest.

## The building block: an augmented LLM

Every pattern is built from the same unit: one model call, optionally with tools, retrieval or memory, and a clear input and output. In code, that's just a function:

```python
def llm(prompt: str, system: str = "", model: str = "claude-opus-5-5") -> str:
    response = client.messages.create(
        model=model, max_tokens=16000, system=system,
        messages=[{"role": "user", "content": prompt}],
    )
    return next(b.text for b in response.content if b.type == "text")
```

## Pattern 1: Prompt chaining

Split a task into a fixed sequence of steps. Each call's output is the next call's input. Add **gates** (checks in code) between steps to catch problems early.

```text
 input ─▶ [outline] ─▶ gate: has 3–6 sections? ─▶ [draft] ─▶ [edit for tone] ─▶ output
                              │ no
                              └──▶ retry or stop
```

```python
outline = llm(f"Write an outline for a blog post about: {topic}. Return one section title per line.")
sections = [s for s in outline.splitlines() if s.strip()]
if not 3 <= len(sections) <= 6:
    raise ValueError("Outline has the wrong number of sections")       # the gate
draft = llm(f"Write the post following this outline:\n{outline}")
final = llm(f"Edit this post so it's friendly and concise. Keep all facts:\n{draft}")
```

**Use it when** a task naturally breaks into fixed steps, and you'd rather have each step be easy than have one call be clever. Each step gets a focused prompt, and you can test and improve steps independently.

## Pattern 2: Routing

Classify the input first, then send it to a specialized prompt, tool set or model:

```text
              ┌──▶ billing prompt + billing tools
 ticket ─▶ [classify] ──▶ technical prompt + docs search
              └──▶ refund policy prompt ──▶ human approval
```

```python
from typing import Literal
from pydantic import BaseModel

class Route(BaseModel):
    category: Literal["billing", "technical", "refund", "other"]

route = client.messages.parse(
    model="claude-haiku-5-5",            # a small, cheap model is often enough to classify
    max_tokens=1024,
    messages=[{"role": "user", "content": f"Classify this support ticket:\n{ticket}"}],
    output_format=Route,
).parsed_output.category

HANDLERS = {"billing": handle_billing, "technical": handle_technical,
            "refund": handle_refund, "other": handle_other}
reply = HANDLERS[route](ticket)
```

**Use it when** inputs fall into distinct categories that are better handled separately. Optimizing one prompt for every kind of request makes it worse at all of them. Routing also lets you send easy requests to cheaper models and hard ones to stronger models.

```playground Chain with a gate, and a router
# Stand-in "model" functions so the workflow logic is visible and runnable.
def fake_classify(ticket):
    t = ticket.lower()
    return "refund" if "refund" in t else "billing" if "invoice" in t or "charged" in t else "technical" if "error" in t or "crash" in t else "other"

def fake_outline(topic):
    return "Why agents fail\nGive them tools\nMeasure everything"

HANDLERS = {
    "billing":   lambda t: "→ billing prompt + invoice tools",
    "technical": lambda t: "→ technical prompt + docs search",
    "refund":    lambda t: "→ refund prompt, then a human approves",
    "other":     lambda t: "→ general assistant",
}
for ticket in ["I was charged twice on my last invoice", "The app crashes with error 500 on export",
               "I want a refund for March", "Do you have a student discount?"]:
    route = fake_classify(ticket)
    print(f"{ticket!r:45} route={route:9} {HANDLERS[route](ticket)}")

print("\nChaining with a gate:")
outline = fake_outline("agents").splitlines()
print("outline:", outline)
print("gate:", "✅ passes" if 3 <= len(outline) <= 6 else "❌ fails: retry or stop before writing the draft")
```

## Workflows are where you put your knowledge

The real advantage of a workflow is that **your understanding of the problem is in the code**: you decided the steps, the checks and the routes. An agent has to rediscover that structure on every run, and sometimes gets it wrong. When you know the steps, encode them.

```quiz
? What's a "gate" in prompt chaining?
+ A check in code between steps that stops or retries the chain when an intermediate output is wrong
- A special model
- A rate limiter
> Gates catch problems early, before later steps build on a bad result.

? Why route tickets to separate prompts instead of writing one prompt for all of them?
+ Each category gets a focused prompt and tools; one prompt optimized for everything tends to be worse at each
- Routing is required by the API
- It uses fewer tokens per request in every case
> Routing also lets cheaper models handle easy categories.

? When is a workflow a better choice than an agent?
+ When you know the steps in advance and can write them in code
- Never; agents are always better
- Only when there are no tools
> Encode the structure you already know. Save agents for when the steps can't be predicted.
```
