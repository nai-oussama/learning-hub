---
title: Tool Use and Agents
minutes: 45
---

On its own, an LLM can only produce text. Give it **tools** (functions it can ask your code to run) and it can look up live data, do exact calculations, query databases and take actions. Let it call tools in a loop until a goal is reached, and you have an **agent**.

## How tool use works

1. You describe your tools to the model: a name, a description, and a JSON schema for the inputs.
2. The model decides whether a tool would help. If so, it responds with a **tool call** (the tool name and arguments) instead of a final answer. `stop_reason` is `"tool_use"`.
3. **Your code** runs the function and sends the result back.
4. The model continues, possibly calling more tools, until it can answer.

The model never runs anything itself. It asks; your code decides and executes. That's what makes tool use controllable.

## Defining a tool

```python
tools = [{
    "name": "get_order_status",
    "description": "Look up the shipping status of a customer's order by order ID. "
                   "Use when the customer asks where their order is or when it will arrive.",
    "input_schema": {
        "type": "object",
        "properties": {
            "order_id": {"type": "string", "description": "The order ID, e.g. 'A-10293'"},
        },
        "required": ["order_id"],
    },
}]
```

The description is a prompt: say what the tool does, when to use it, and what the inputs mean. Vague descriptions are the most common cause of tools being misused or ignored.

## The agent loop

Here's the loop written out by hand, so you can see every step:

```python
import anthropic, json

client = anthropic.Anthropic()

def get_order_status(order_id: str) -> dict:
    orders = {"A-10293": {"status": "shipped", "eta": "2026-10-14", "carrier": "DHL"}}
    return orders.get(order_id, {"error": f"No order found with ID {order_id}"})

TOOLS = {"get_order_status": get_order_status}

messages = [{"role": "user", "content": "Where is my order A-10293?"}]
while True:
    response = client.messages.create(
        model="claude-opus-5-5", max_tokens=4096, tools=tools, messages=messages,
    )
    messages.append({"role": "assistant", "content": response.content})   # keep the full content
    if response.stop_reason != "tool_use":
        break                                                             # the model is done

    results = []
    for block in response.content:
        if block.type == "tool_use":
            output = TOOLS[block.name](**block.input)                     # YOUR code runs the tool
            results.append({"type": "tool_result", "tool_use_id": block.id,
                            "content": json.dumps(output)})
    messages.append({"role": "user", "content": results})                 # all results in one message

print(next(b.text for b in response.content if b.type == "text"))
```

Details that matter:

- Append the assistant's **entire** `response.content`, not just its text, so the tool calls stay in the history.
- Each `tool_result` must reference the `tool_use_id` it answers. If the model calls several tools at once, return all the results together in one user message.
- When a tool fails, return an error message as the result (with `"is_error": True`). The model can often recover by fixing its arguments or trying another approach.

## The tool runner: less boilerplate

The Python SDK can run this loop for you. Decorate ordinary functions and the SDK builds the schemas from their type hints and docstrings:

```python
from anthropic import beta_tool

@beta_tool
def get_order_status(order_id: str) -> str:
    """Look up the shipping status of a customer's order.

    Args:
        order_id: The order ID, e.g. 'A-10293'.
    """
    return json.dumps(lookup_order(order_id))

runner = client.beta.messages.tool_runner(
    model="claude-opus-5-5",
    max_tokens=4096,
    tools=[get_order_status],
    messages=[{"role": "user", "content": "Where is my order A-10293?"}],
)
for message in runner:          # one iteration per model turn; stops when the model is done
    print(message.content)
```

Use the runner by default and drop to a hand-written loop when you need unusual control.

## See the loop without an API key

This playground simulates the conversation with a scripted stand-in for the model, so you can watch exactly what goes back and forth:

```playground The agent loop, step by step
import json

def get_weather(city):
    return {"Cairo": {"temp_c": 31, "sky": "sunny"}, "London": {"temp_c": 14, "sky": "rain"}}.get(city, {"error": "unknown city"})

def convert_c_to_f(celsius):
    return {"fahrenheit": round(celsius * 9 / 5 + 32, 1)}

TOOLS = {"get_weather": get_weather, "convert_c_to_f": convert_c_to_f}

# A scripted stand-in for the model: it decides what to do from the conversation so far
def fake_model(messages):
    tool_results = [b for m in messages if m["role"] == "user" and isinstance(m["content"], list) for b in m["content"]]
    if not tool_results:
        return {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "call_1", "name": "get_weather", "input": {"city": "Cairo"}}]}
    if len(tool_results) == 1:
        temp = json.loads(tool_results[0]["content"])["temp_c"]
        return {"stop_reason": "tool_use", "content": [{"type": "tool_use", "id": "call_2", "name": "convert_c_to_f", "input": {"celsius": temp}}]}
    w, f = (json.loads(r["content"]) for r in tool_results)
    return {"stop_reason": "end_turn", "content": [{"type": "text", "text": f"It's {w['sky']} in Cairo: {w['temp_c']}°C ({f['fahrenheit']}°F)."}]}

messages = [{"role": "user", "content": "What's the weather in Cairo, in Fahrenheit?"}]
step = 0
while True:
    step += 1
    response = fake_model(messages)
    messages.append({"role": "assistant", "content": response["content"]})
    print(f"--- model turn {step}: stop_reason = {response['stop_reason']}")
    if response["stop_reason"] != "tool_use":
        print("final answer:", response["content"][0]["text"])
        break
    results = []
    for call in response["content"]:
        output = TOOLS[call["name"]](**call["input"])
        print(f"    model asked for {call['name']}({call['input']}) → your code returned {output}")
        results.append({"type": "tool_result", "tool_use_id": call["id"], "content": json.dumps(output)})
    messages.append({"role": "user", "content": results})

print(f"\nThe conversation grew to {len(messages)} messages:")
for m in messages:
    print(" ", m["role"].ljust(9), json.dumps(m["content"], ensure_ascii=False)[:90])
```

## From tools to agents

An **agent** is a model using tools in a loop to pursue a goal, deciding its own next steps. Examples: a coding agent that reads files, edits code and runs tests until they pass, or a research agent that searches, reads and writes a report.

Agents are powerful but less predictable, slower and more expensive than a single call. Use the simplest design that works:

| Design | Example | Control |
|---|---|---|
| **One call** | classify a ticket | highest |
| **A workflow** (fixed steps, your code decides the order) | extract → validate → summarize → route | high |
| **An agent** (the model decides the steps) | "investigate why this test fails and fix it" | lower: needs guardrails |

## Guardrails for agents

- **Least privilege:** only the tools the task needs; read-only where possible.
- **Human approval** before irreversible or costly actions (payments, emails, deletes, deployments).
- **Limits:** a maximum number of steps, a token or time budget, and timeouts on tools.
- **Validate tool inputs** in your code, never trusting the model's arguments blindly, especially for file paths, SQL and shell commands.
- **Log everything:** every tool call and result, for debugging and auditing.
- Remember **prompt injection**: tool results (web pages, emails, files) are untrusted data and may contain instructions aimed at the model.

## MCP: tools as plug-ins

The **Model Context Protocol (MCP)** is an open standard for packaging tools and data sources as servers that any compatible application can connect to. Instead of writing a GitHub integration for every app, you run a GitHub MCP server, and any MCP-capable client or agent can use it.

:::exercise Practice
1. In the playground, add a `get_forecast(city, days)` tool and extend `fake_model` to call it.
2. Design tool schemas for a calendar assistant: `list_events`, `create_event` and `cancel_event`. Which should require human confirmation, and why?
3. Locally, with an API key: build a "data analyst" agent with one tool, `run_sql(query)`, against a small SQLite database. Make the tool reject anything except `SELECT` statements.
:::

```quiz
? Who executes the function when a model "calls a tool"?
- The model provider's servers
+ Your application code, after the model requests it
- The model itself, inside the response
> The model asks; your code decides and runs it.

? After running the tools from one model turn, what do you send back?
+ One user message containing a tool_result for each tool_use, matched by ID
- One message per tool result
- Only the text of the final result
> All results together, each referencing its tool_use_id.

? When should you build an agent rather than a fixed workflow?
- Always: agents are more advanced
+ When the steps can't be known in advance and the task's value justifies less predictability and more cost
- When you need the cheapest solution
> Prefer the simplest design that works.
```
