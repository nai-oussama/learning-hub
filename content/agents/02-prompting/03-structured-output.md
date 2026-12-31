---
title: Structured Output
minutes: 25
---

Agents and workflows pass model output to code: a category to route on, fields to save, a plan to execute. Code needs **structured data**, not prose. "Please reply in JSON" works most of the time, and "most of the time" is a bug waiting to happen. Modern APIs can guarantee the shape.

## Three levels of reliability

| Approach | Reliability | Use when |
| --- | --- | --- |
| Ask for JSON in the prompt | Usually works; sometimes adds prose, trailing commas, missing fields | Quick prototypes |
| Ask for JSON, then **validate** and retry on failure | Reliable, but costs retries | Providers without schema support |
| **Constrained output with a schema** | The output is guaranteed to match the schema | Production |

## Schemas with Pydantic

In Python, describe the shape with a Pydantic model and let the SDK handle the schema and parsing:

```python
from typing import Literal
from pydantic import BaseModel
import anthropic

class Ticket(BaseModel):
    category: Literal["billing", "bug", "feature_request", "account", "other"]
    urgency: Literal["low", "medium", "high"]
    summary: str
    customer_email: str | None

client = anthropic.Anthropic()
response = client.messages.parse(
    model="claude-opus-5-5",
    max_tokens=16000,
    messages=[{"role": "user", "content": "Ticket from jo@acme.io: we were charged twice and "
                                          "our accountant needs a corrected invoice today!"}],
    output_format=Ticket,
)
ticket = response.parsed_output          # a validated Ticket instance
print(ticket.category, ticket.urgency)   # billing high
```

With a raw JSON Schema instead:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    messages=[...],
    output_config={"format": {"type": "json_schema", "schema": {
        "type": "object",
        "properties": {
            "category": {"type": "string", "enum": ["billing", "bug", "feature_request", "account", "other"]},
            "summary": {"type": "string"},
        },
        "required": ["category", "summary"],
        "additionalProperties": False,
    }}},
)
data = json.loads(next(b.text for b in response.content if b.type == "text"))
```

## Designing good schemas

- **Enums for anything your code branches on.** `"category": "billing"` is easy to route; `"category": "It's about a billing problem"` isn't.
- **Allow "I don't know."** Add `null`, `"unknown"` or `"other"`, or the model will invent a value to fill a required field.
- **Order fields so reasoning comes first** when you want it: a `reasoning` field before `decision` lets the model think in the output before committing.
- **Keep it flat and small.** Deep nesting and dozens of optional fields make outputs worse. Split big extractions into steps.
- **Describe fields.** Pydantic `Field(description=...)` becomes part of the schema, and the model reads it.

```python
from pydantic import Field

class Decision(BaseModel):
    reasoning: str = Field(description="Two or three sentences weighing the options.")
    decision: Literal["approve", "reject", "needs_human"]
    confidence: float = Field(ge=0, le=1)
```

## Structured output vs. tools

Tools (module 3) also produce structured data: the model fills in a tool's input schema. Use:

- **Structured output** when you want the model's *final answer* in a shape (classify, extract, decide).
- **Tools** when the model should *take actions* along the way and you'll feed results back.

They combine: an agent can use tools for twenty steps and then give its final report as structured output.

## Validate anyway

A schema guarantees shape, not truth. The model can still fill a valid `customer_email` field with the wrong address, or pick a plausible but wrong category. Check business rules in code (does this customer exist? is this amount within limits?), and measure accuracy with evals.

```playground Validate model output and retry
import json

# Two pretend model replies: the first is broken, the second is valid.
replies = iter([
    'Sure! Here is the JSON:\n{"category": "billing", "urgency": "very high", "summary": "Charged twice"}',
    '{"category": "billing", "urgency": "high", "summary": "Charged twice; needs corrected invoice today", "customer_email": "jo@acme.io"}',
])

SCHEMA = {"category": {"billing", "bug", "feature_request", "account", "other"},
          "urgency": {"low", "medium", "high"}}

def validate(text):
    data = json.loads(text)                      # raises if it isn't pure JSON
    for field, allowed in SCHEMA.items():
        if data.get(field) not in allowed:
            raise ValueError(f"{field}={data.get(field)!r} not in {sorted(allowed)}")
    if not data.get("summary"):
        raise ValueError("summary is missing")
    return data

for attempt in range(1, 4):
    text = next(replies)
    try:
        print(f"attempt {attempt}: ✅", validate(text))
        break
    except (json.JSONDecodeError, ValueError) as e:
        print(f"attempt {attempt}: ❌ {type(e).__name__}: {e}")
        # In real code: send the error back to the model and ask it to fix the output.
print("\nWith constrained output (a schema), the first attempt can't be malformed, so the retry loop is only for business rules.")
```

```quiz
? Why use enums in a schema for fields your code branches on?
+ The model can only return one of the allowed values, so routing code never meets an unexpected string
- Enums make the model faster
- JSON doesn't support free text
> Free text would need fuzzy matching; an enum is exact.

? A required field has no sensible value for some inputs. What happens if the schema doesn't allow null or "unknown"?
- The request fails
+ The model is likely to invent a value to satisfy the schema
- The field is left out
> Give the model an honest way to say it doesn't know.

? A schema guarantees the output is valid JSON with the right fields. What does it not guarantee?
- That the output parses
+ That the values are correct
- That required fields are present
> Shape is guaranteed; truth isn't. Validate business rules and measure accuracy.
```
