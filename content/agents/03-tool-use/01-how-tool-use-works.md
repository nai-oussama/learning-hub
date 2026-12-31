---
title: How Tool Use Works
minutes: 25
---

A model on its own can only produce text. **Tool use** (also called function calling) lets it ask *your code* to do something: search, read a file, query a database, send an email. The model never runs anything itself. It writes a structured request; your code decides whether and how to run it, and sends back the result.

## The round trip

```text
 your code                                   model
    │  messages + tool definitions  ────────▶  │
    │                                          │  "I need the weather in Lisbon"
    │  ◀──────── tool_use: get_weather({"city": "Lisbon"})
    │
    │  run get_weather("Lisbon") → "19°C, sunny"
    │
    │  messages + tool_result("19°C, sunny") ─▶ │
    │  ◀──────── "It's 19°C and sunny in Lisbon, a great day for the Alfama."
```

## 1. Define a tool

A tool definition is a **name**, a **description** the model reads to decide when to use it, and a **JSON Schema** for its input:

```python
tools = [{
    "name": "get_weather",
    "description": "Get the current weather for a city. Use this whenever the user asks about "
                   "weather, temperature or whether to bring an umbrella.",
    "input_schema": {
        "type": "object",
        "properties": {
            "city": {"type": "string", "description": "City name, e.g. 'Lisbon' or 'Porto, Portugal'"},
            "unit": {"type": "string", "enum": ["celsius", "fahrenheit"]},
        },
        "required": ["city"],
    },
}]
```

## 2. The model asks for it

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    tools=tools,
    messages=[{"role": "user", "content": "Do I need a jacket in Lisbon today?"}],
)
print(response.stop_reason)       # "tool_use"
for block in response.content:
    print(block.type)             # often "text" ("Let me check…"), then "tool_use"
```

A `tool_use` block has an `id`, the tool `name`, and the `input` the model filled in according to your schema: `{"city": "Lisbon"}`.

## 3. You run it and send back the result

```python
tool_call = next(b for b in response.content if b.type == "tool_use")
result = get_weather(**tool_call.input)                     # your own function

messages = [
    {"role": "user", "content": "Do I need a jacket in Lisbon today?"},
    {"role": "assistant", "content": response.content},     # the model's turn, including the tool_use
    {"role": "user", "content": [{
        "type": "tool_result",
        "tool_use_id": tool_call.id,                        # must match the tool_use block
        "content": result,
    }]},
]
final = client.messages.create(model="claude-opus-5-5", max_tokens=16000, tools=tools, messages=messages)
```

Note that the tool result goes in a **user** message: from the model's point of view, it's information arriving from outside.

## Several tools at once

A single response can contain **several** `tool_use` blocks (for example, the weather in three cities). Run them (in parallel if you can), then return **all** the results together in **one** user message, each with its matching `tool_use_id`.

## Who decides to call a tool?

By default the model decides (`tool_choice: auto`): it may answer directly, or call one or more tools. Some providers and models also let you force a specific tool; current Claude models don't, and instead you steer with the prompt ("Use the get_weather tool to answer") and check for a `tool_use` block. You can also forbid tools for one request with `tool_choice={"type": "none"}`.

## Strict schemas

Normally the model follows your schema closely but not with a guarantee. Set `"strict": True` on a tool (and `"additionalProperties": False` with a `required` list in the schema) and the input is guaranteed to validate, which removes a whole class of parsing errors.

```playground One tool call, end to end (with a stand-in model)
from types import SimpleNamespace as NS

def get_weather(city, unit="celsius"):
    data = {"Lisbon": 19, "Porto": 15, "Oslo": 3}
    return f"{data.get(city, 12)}°{'C' if unit == 'celsius' else 'F'}, {'sunny' if city == 'Lisbon' else 'cloudy'}"

# The stand-in returns objects shaped like the real API's response.
def fake_create(messages, tools):
    last = messages[-1]["content"]
    if isinstance(last, str):        # a fresh question: ask for a tool
        return NS(stop_reason="tool_use", content=[
            NS(type="text", text="Let me check the weather."),
            NS(type="tool_use", id="toolu_01", name="get_weather", input={"city": "Lisbon"})])
    result = last[0]["content"]      # we got a tool_result back: answer with it
    return NS(stop_reason="end_turn", content=[NS(type="text", text=f"It's {result} in Lisbon: a light jacket for the evening is plenty.")])

messages = [{"role": "user", "content": "Do I need a jacket in Lisbon today?"}]
resp = fake_create(messages, tools=["get_weather"])
print("1. stop_reason:", resp.stop_reason)

call = next(b for b in resp.content if b.type == "tool_use")
print("2. model asked for:", call.name, call.input)

result = get_weather(**call.input)
print("3. our code ran it:", result)

messages += [{"role": "assistant", "content": resp.content},
             {"role": "user", "content": [{"type": "tool_result", "tool_use_id": call.id, "content": result}]}]
final = fake_create(messages, tools=["get_weather"])
print("4. final answer:", final.content[0].text)
```

```quiz
? Who actually executes a tool?
- The model, on the provider's servers
+ Your code: the model only writes a structured request, and you decide whether to run it
- The SDK, automatically and always
> (Some providers also offer server-side tools they run themselves, but for tools you define, your code runs them.)

? The model returns two tool_use blocks in one response. How should you send the results back?
+ Both tool_result blocks together in a single user message, each with its tool_use_id
- One user message per result
- Only the first result
> Returning them together also keeps the model comfortable making parallel calls.

? What does the model use to decide when to call a tool?
- The tool's name only
+ The tool's name, description and input schema, read alongside the conversation
- Random chance
> The description is the tool's documentation for the model. Write it carefully (next lesson).
```
