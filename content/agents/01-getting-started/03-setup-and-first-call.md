---
title: Setup & Your First API Call
minutes: 25
---

Time to talk to a real model. This program's code examples use **Python** and **Anthropic's Claude API**, because it's a strong choice for agents and its SDK is easy to read. The concepts (messages, tools, the loop, structured output, evals) carry over directly to OpenAI, Google, open-weight models and every agent framework; only names change.

## 1. Python and a project folder

You need Python 3.10 or newer. Create a folder with its own virtual environment so packages don't collide:

```bash
mkdir agents-lab && cd agents-lab
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install anthropic
```

## 2. Credentials

The model runs on the provider's servers, so every request must be authenticated. On your own computer, the easiest option is Anthropic's command-line tool, which signs you in through the browser and stores a token for the SDK to pick up:

```bash
brew install anthropics/tap/ant     # macOS; see Anthropic's CLI quickstart for Linux and Windows
ant auth login                      # opens a browser tab: sign in to the Claude Console and pick a workspace
```

You need a **Claude Console** account for this (it's separate from a claude.ai chat subscription), and API usage is billed to the Console organization you pick.

The alternative is an **API key**, created in the Console and set as an environment variable. You'll need a key anyway when your code runs somewhere else (a server, CI):

```bash
export ANTHROPIC_API_KEY="sk-ant-..."     # never commit this; never put it in front-end code
```

:::warning Keys are passwords
An API key spends your money. Keep it in an environment variable or a secrets manager, add `.env` to `.gitignore` before your first commit, and never ship it in a website or mobile app. If one leaks, revoke it in the Console immediately.
:::

## 3. Your first request

```python
# first_call.py
import anthropic

client = anthropic.Anthropic()      # finds your credentials automatically

response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    messages=[{"role": "user", "content": "In one sentence, what is an AI agent?"}],
)

for block in response.content:
    if block.type == "text":
        print(block.text)

print(response.stop_reason)         # why it stopped: "end_turn" means it finished normally
print(response.usage)               # input and output tokens: this is what you pay for
```

```bash
python first_call.py
```

The pieces:

| Field | Meaning |
| --- | --- |
| `model` | Which model to use. Check the provider's model list for current names |
| `max_tokens` | The most tokens the reply may contain. Hitting it cuts the answer off, so leave plenty of room |
| `messages` | The conversation so far: alternating `user` and `assistant` turns |
| `response.content` | A **list of blocks**, not a string. Text, thinking and tool calls are different block types |
| `response.stop_reason` | `end_turn` (finished), `max_tokens` (cut off), `tool_use` (wants a tool; module 3), `refusal` (declined) |
| `response.usage` | Token counts for billing and monitoring |

## 4. The API has no memory

Each request is independent. To have a conversation, you send the whole history every time:

```python
messages = [
    {"role": "user", "content": "My name is Ana and I'm building a travel agent."},
]
reply = client.messages.create(model="claude-opus-5-5", max_tokens=16000, messages=messages)
messages.append({"role": "assistant", "content": reply.content})     # keep the model's reply
messages.append({"role": "user", "content": "What's my name, and what am I building?"})
reply = client.messages.create(model="claude-opus-5-5", max_tokens=16000, messages=messages)
```

That's exactly what an agent loop does, many times over: append the model's turn, append the results of its actions, call again.

```playground How the conversation grows
import json

messages = []
def send(role, content):
    messages.append({"role": role, "content": content})
    size = len(json.dumps(messages))
    print(f"{len(messages)} messages, ~{size // 4} tokens sent on the next call")

send("user", "My name is Ana and I'm building a travel agent.")
send("assistant", "Nice to meet you, Ana! What should the travel agent do first?")
send("user", "Find flights and check them against my budget.")
send("assistant", "Got it. I'll need a flight search tool and your budget.")
send("user", "What's my name?")
print("\nThe model can answer 'Ana' only because the first message is resent every time:")
print(json.dumps(messages[0]))
```

## 5. Streaming

For anything a person waits on, **stream** the response so text appears as it's generated. Streaming also avoids timeouts on long outputs:

```python
with client.messages.stream(
    model="claude-opus-5-5",
    max_tokens=64000,
    messages=[{"role": "user", "content": "Explain the agent loop to a new developer."}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
    final = stream.get_final_message()     # the complete response, with usage and stop_reason
```

## 6. Thinking and effort

Current Claude models think before they answer when it helps. You control how hard with **effort**:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    thinking={"type": "adaptive"},               # the model decides when and how much to think
    output_config={"effort": "high"},            # low | medium | high | xhigh | max
    messages=[{"role": "user", "content": "Plan a 3-step approach to migrating a database with no downtime."}],
)
```

Use lower effort for simple, high-volume tasks and higher effort for hard planning, coding and multi-step tool use. Measure: more effort costs more tokens and time.

## 7. Errors

The SDK retries transient failures for you (rate limits, timeouts) a couple of times. Catch what's left by type:

```python
try:
    response = client.messages.create(...)
except anthropic.RateLimitError:
    print("Still rate limited after retries. Slow down or try later.")
except anthropic.APIStatusError as e:
    print(f"API error {e.status_code}: {e.message}")
except anthropic.APIConnectionError:
    print("Network problem.")
```

:::exercise Explore the response
Run `first_call.py` three times with the same prompt. Is the answer identical? Then print `response.usage` and work out what the call cost using the provider's price page. Finally, set `max_tokens=20` and look at what happens to the text and to `stop_reason`.
:::

```quiz
? Why does a multi-turn chat resend the earlier messages on every request?
+ The API is stateless: the model only sees what's in the current request
- To make responses faster
- Because the SDK requires a minimum length
> Your code owns the conversation history. That's also what makes agent loops possible.

? response.stop_reason is "max_tokens". What happened?
- The model finished normally
+ The reply hit the max_tokens limit and was cut off
- The model wants to call a tool
> Raise max_tokens (and stream long outputs), or ask for a shorter answer.

? Where should your API key live when you run code on your laptop?
+ In an environment variable or a credential store, never in the code or a repository
- In the Python file, so it's easy to find
- In the front-end JavaScript
> Or skip the key entirely locally with a browser sign-in, and use a secret store on servers.
```
