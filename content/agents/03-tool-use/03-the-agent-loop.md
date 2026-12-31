---
title: Writing the Agent Loop
minutes: 30
---

Put the last lesson's round trip in a loop, keep going until the model stops asking for tools, and you have an agent. This lesson writes that loop by hand, so nothing about it is magic, and then shows the SDK helper that writes it for you.

## The loop

```python
import json
import anthropic

client = anthropic.Anthropic()

def run_agent(task, tools, tool_functions, system, max_steps=20):
    messages = [{"role": "user", "content": task}]
    for step in range(max_steps):
        response = client.messages.create(
            model="claude-opus-5-5",
            max_tokens=16000,
            system=system,
            tools=tools,
            messages=messages,
        )
        messages.append({"role": "assistant", "content": response.content})

        if response.stop_reason != "tool_use":          # end_turn, max_tokens, refusal...
            return response, messages

        results = []
        for block in response.content:
            if block.type != "tool_use":
                continue
            try:
                output = tool_functions[block.name](**block.input)
                results.append({"type": "tool_result", "tool_use_id": block.id,
                                "content": json.dumps(output)})
            except Exception as e:
                results.append({"type": "tool_result", "tool_use_id": block.id,
                                "content": f"Error: {e}", "is_error": True})
        messages.append({"role": "user", "content": results})

    raise RuntimeError(f"Agent didn't finish within {max_steps} steps")
```

That's it. Thirty lines, and it's a real agent: give it `search_docs`, `get_account` and `create_ticket` and it'll work through a support request on its own. Every serious agent framework is, at its core, this loop plus conveniences.

## Reading the stop reason

| `stop_reason` | What to do |
| --- | --- |
| `tool_use` | Run the tools, append results, loop |
| `end_turn` | The model is done: read its final text |
| `max_tokens` | The reply was cut off. Raise `max_tokens`, or continue the turn |
| `pause_turn` | A long server-side tool step paused; append the response and call again to continue |
| `refusal` | The model declined; don't run anything, surface it |

Check `stop_reason` *before* running tools. A response cut off by `max_tokens` can contain a half-written tool call.

## Watching it work

```playground A support agent loop (with a stand-in model)
import json
from types import SimpleNamespace as NS

# --- tools: plain Python functions ---
def get_customer(email):
    return {"customer_id": "cus_8Hq2", "name": "Jo Silva", "plan": "Pro"} if email == "jo@acme.io" else None
def search_orders(customer_id, status="any"):
    return [{"order_id": "ord_51", "status": "delivered", "total": "€89.00", "item": "Desk lamp"},
            {"order_id": "ord_52", "status": "shipped", "total": "€24.50", "item": "Cable kit"}]
def get_tracking(order_id):
    return {"order_id": order_id, "carrier": "CTT", "eta": "2027-01-04", "last_scan": "Lisbon hub"}
TOOLS = {f.__name__: f for f in (get_customer, search_orders, get_tracking)}

# --- a scripted stand-in model: picks the next call from what it has seen so far ---
def fake_model(messages):
    seen = {c.name for m in messages if m["role"] == "assistant" for c in m["content"] if c.type == "tool_use"}
    def call(name, **args): return NS(stop_reason="tool_use", content=[NS(type="tool_use", id=f"toolu_{name}", name=name, input=args)])
    if "get_customer" not in seen: return call("get_customer", email="jo@acme.io")
    if "search_orders" not in seen: return call("search_orders", customer_id="cus_8Hq2", status="any")
    if "get_tracking" not in seen: return call("get_tracking", order_id="ord_52")
    return NS(stop_reason="end_turn", content=[NS(type="text", text="Hi Jo! Your cable kit (ord_52) is with CTT at the Lisbon hub and should arrive on 4 January.")])

# --- the loop: identical in shape to the real one ---
messages = [{"role": "user", "content": "Where's my latest order? I'm jo@acme.io"}]
for step in range(1, 11):
    response = fake_model(messages)
    messages.append({"role": "assistant", "content": response.content})
    if response.stop_reason != "tool_use":
        print(f"\nstep {step}: final answer → {response.content[0].text}")
        break
    results = []
    for block in response.content:
        if block.type == "tool_use":
            out = TOOLS[block.name](**block.input)
            print(f"step {step}: {block.name}({block.input}) → {json.dumps(out, ensure_ascii=False)[:80]}")
            results.append({"type": "tool_result", "tool_use_id": block.id, "content": json.dumps(out)})
    messages.append({"role": "user", "content": results})
print(f"\nThe transcript has {len(messages)} messages. That whole list is resent on every step.")
```

## The SDK's tool runner

Writing the loop yourself is the best way to understand it, and you'll want a manual loop whenever you need fine control (human approval before certain tools, custom logging, conditional execution). For everything else, Anthropic's Python SDK has a **tool runner** that turns typed functions into tools and runs the loop for you:

```python
import anthropic
from anthropic import beta_tool

client = anthropic.Anthropic()

@beta_tool
def get_weather(city: str, unit: str = "celsius") -> str:
    """Get the current weather for a city.

    Args:
        city: City name, e.g. "Lisbon".
        unit: "celsius" or "fahrenheit".
    """
    return f"19°C and sunny in {city}"

runner = client.beta.messages.tool_runner(
    model="claude-opus-5-5",
    max_tokens=16000,
    tools=[get_weather],
    messages=[{"role": "user", "content": "Should I pack sunglasses for Lisbon?"}],
)
for message in runner:          # one message per model turn; stops when the model is done
    print(message.content)
```

The schema comes from the function signature and the docstring, so the docstring *is* the tool description: write it as carefully as you would by hand. (The tool runner is a beta feature; other providers' SDKs and frameworks such as the OpenAI Agents SDK and LangGraph have equivalents.)

:::tip Thinking between tool calls
With adaptive thinking on, current Claude models can reason between tool calls: look at a result, reconsider the plan, then pick the next call. That's a big part of why modern agents recover from surprises. Keep the model's full response, thinking blocks included, when you append it to `messages`, as the loop above does with `response.content`.
:::

```quiz
? When should the agent loop stop?
+ When the model's response stop_reason is no longer tool_use (or the step limit is reached)
- After exactly three tool calls
- When a tool returns an error
> The model signals it's finished by replying without requesting tools.

? A tool raises an exception. What should the loop do?
- Stop the agent
+ Return a tool_result with is_error set and a helpful message, so the model can adapt
- Retry the same call forever
> Errors are information the model can act on: try another approach, fix arguments, or report back.

? When would you write the loop by hand instead of using a tool runner?
+ When you need fine control, such as human approval before certain tools, custom logging or conditional execution
- Always, runners are unreliable
- Never
> Runners are convenient; manual loops give you control over every step.
```
