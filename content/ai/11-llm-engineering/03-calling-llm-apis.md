---
title: Calling LLM APIs
minutes: 45
---

Time to write code that talks to a frontier model. This lesson uses **Claude** through Anthropic's official Python SDK. The concepts (messages, system prompts, streaming, structured output, tools) carry over to every major provider.

:::note Run these locally
These examples call a paid API, so run them on your machine rather than in the browser. Create an API key in the [Claude Console](https://platform.claude.com/), then:

```bash
pip install anthropic pydantic
export ANTHROPIC_API_KEY="sk-ant-..."     # never commit keys to Git
```

The SDK reads the key from the environment automatically. Usage is billed per token, so start with small `max_tokens` while experimenting and set a spending limit in the Console.
:::

## Your first request

```python
import anthropic

client = anthropic.Anthropic()        # reads ANTHROPIC_API_KEY

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Explain gradient descent to a 12-year-old in 3 sentences."}],
)

for block in response.content:        # the response is a list of content blocks
    if block.type == "text":
        print(block.text)

print(response.usage.input_tokens, response.usage.output_tokens)   # what you were billed for
```

- `model` picks the model.
- `max_tokens` caps the length of the reply. If the reply hits it, `response.stop_reason` is `"max_tokens"` and the text is cut off.
- `messages` is the conversation so far, alternating `"user"` and `"assistant"` turns.

## Choosing a model

Providers offer a range of models trading capability against price and speed. Claude's current line-up:

| Model | ID | Price per million tokens (in / out) | Use for |
|---|---|---|---|
| Claude Opus 5.5 | `claude-opus-5-5` | $4 / $20 | the default: hard reasoning, coding, agents |
| Claude Sonnet 5.5 | `claude-sonnet-5-5` | $2 / $10 | fast, capable everyday work at lower cost |
| Claude Haiku 4.5 | `claude-haiku-4-5` | $1 / $5 | high-volume simple tasks: classification, extraction, routing |

Start with a capable model to see what's possible, build an evaluation set (lesson 6), and only then test whether a cheaper model holds up on it. Model line-ups change often; check the provider's model list for the latest.

## System prompts and conversations

```python
SYSTEM = """You are a patient tutor for a beginner machine learning course.
Explain with small concrete examples. If the student's question contains a misconception, point it out kindly."""

history = []

def chat(user_text: str) -> str:
    history.append({"role": "user", "content": user_text})
    response = client.messages.create(
        model="claude-opus-5-5",
        max_tokens=2048,
        system=SYSTEM,
        messages=history,                   # the API is stateless: send the whole conversation
    )
    reply = next(b.text for b in response.content if b.type == "text")
    history.append({"role": "assistant", "content": reply})
    return reply

print(chat("Why do we need a validation set if we already have a test set?"))
print(chat("Can you give me an example with numbers?"))
```

## Effort

Current Claude models think before answering when it helps. You control how much effort they put in, from `low` to `max`. Lower effort is faster and cheaper; higher effort helps on hard problems:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=4096,
    output_config={"effort": "low"},       # low | medium | high | xhigh | max
    messages=[{"role": "user", "content": "Classify this review as positive or negative: 'Battery died in a day.'"}],
)
```

Use `low` for simple, high-volume tasks, and raise it for complex reasoning, coding and agents. Measure on your own evaluation set rather than guessing.

## Streaming

For chat interfaces, stream tokens as they're generated so users see the answer appear immediately:

```python
with client.messages.stream(
    model="claude-opus-5-5",
    max_tokens=4096,
    messages=[{"role": "user", "content": "Write a short story about a neural network that learns to paint."}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
    final = stream.get_final_message()      # the complete message, with usage
```

## Structured output

When code consumes the response, don't parse free text with regexes. Define a schema and let the API guarantee the output matches it. With Pydantic:

```python
from pydantic import BaseModel

class TicketTriage(BaseModel):
    category: str          # billing | bug | feature_request | other
    urgency: int           # 1 (low) to 5 (critical)
    summary: str
    needs_human: bool

ticket = "I was charged twice for March and support hasn't answered in 3 days. Fix this now!"

response = client.messages.parse(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": f"Triage this support ticket:\n<ticket>{ticket}</ticket>"}],
    output_format=TicketTriage,
)

triage = response.parsed_output           # a validated TicketTriage object
print(triage.category, triage.urgency, triage.needs_human)
```

This is how you turn an LLM into a dependable component: text in, typed data out.

## Errors, retries and refusals

Network calls fail. The SDK automatically retries rate limits (429), server errors and connection problems with exponential backoff (twice by default). Handle the rest explicitly, most specific first:

```python
try:
    response = client.messages.create(model="claude-opus-5-5", max_tokens=1024, messages=messages)
except anthropic.RateLimitError:
    ...   # still rate limited after retries: back off, queue the work, or alert
except anthropic.BadRequestError as e:
    ...   # your request is invalid: a bug to fix, don't retry
except anthropic.APIStatusError as e:
    ...   # other HTTP errors: log e.status_code
except anthropic.APIConnectionError:
    ...   # network problems
```

Models can also **decline** a request for safety reasons. That's not an exception: the response arrives with `stop_reason == "refusal"`. Always check `stop_reason` before using the content. You can ask the API to automatically retry declined requests on a suitable fallback model:

```python
response = client.beta.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    betas=["server-side-fallback-2026-07-01"],
    fallbacks="default",                   # let the API choose an appropriate fallback model
    messages=messages,
)
if response.stop_reason == "refusal":
    print("The request was declined.")
```

## Prompt caching: a free win

If many requests share a long, identical beginning (a big system prompt, a document, tool definitions), the provider can **cache** it. Cached input tokens cost around a tenth of the normal price and process faster:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    system=[{
        "type": "text",
        "text": LONG_HANDBOOK_TEXT,                 # identical on every call
        "cache_control": {"type": "ephemeral"},     # cache everything up to and including this block
    }],
    messages=[{"role": "user", "content": question}],   # changes every call, so it comes after the breakpoint
)
print(response.usage.cache_read_input_tokens)   # > 0 on later calls means the cache was hit
```

Caching matches an exact prefix, so keep the stable parts first and identical between calls, and put the cache breakpoint after them. A timestamp at the top of your system prompt silently breaks it. Very short prompts aren't cached at all; caching pays off for long, repeated context.

:::exercise Practice (locally, with an API key)
1. Build a command-line chat loop with a system prompt, and print the token usage and estimated cost after each turn.
2. Use structured output to extract `{name, company, role, email}` from 10 messy email signatures you write. How many come back perfect?
3. Run the same classification prompt at effort `low` and `high` on 20 examples. Compare accuracy, latency and cost.
:::

```quiz
? Why must a chat app send the full history with each request?
+ The API is stateless and doesn't remember previous calls
- To increase the response length
- The API requires at least three messages
> Your application owns the conversation state.

? What's the advantage of structured output over asking for JSON in the prompt?
- It's always cheaper
+ The API guarantees the response matches your schema, so parsing can't fail
- It makes responses more creative
> Typed data in, typed data out.

? What does stop_reason == "refusal" mean?
- The network request failed
+ The model declined the request, so the content shouldn't be used as a normal answer
- The response hit max_tokens
> Check stop_reason before reading the content.
```
