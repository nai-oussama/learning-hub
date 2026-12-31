---
title: Choosing a Framework
minutes: 20
---

You've built agents from scratch, so you know what every framework is doing underneath: a loop, tool schemas, message history, maybe parallel calls and state. That knowledge is the best protection against the most common framework mistake: adopting abstractions you don't understand and then being unable to debug them.

## Four levels of "how much is done for you"

| Level | You write | Examples |
| --- | --- | --- |
| **Raw API + your own loop** | Everything | The module 3 loop |
| **SDK helpers** | Tool functions; the SDK runs the loop | Anthropic's tool runner, OpenAI's and Google's equivalents |
| **Agent frameworks** | Agents, tools, graphs or flows | OpenAI Agents SDK, LangGraph, Pydantic AI, Vercel AI SDK, CrewAI, Mastra, Google ADK |
| **Agent harnesses** | A prompt and options; built-in tools and loop | Claude Agent SDK (the Claude Code harness as a library) |
| **Hosted agent platforms** | Configuration; the provider runs the loop *and* the sandbox | Claude Managed Agents and similar services |

Nothing on this list is "the right one". They trade control for convenience.

## What frameworks add

- **The loop and tool plumbing** (schemas from functions, parallel calls, retries)
- **State and persistence** (resume a run, store threads)
- **Graphs or flows** for workflows with branches and loops (LangGraph's specialty)
- **Multi-agent primitives** (handoffs, subagents)
- **Tracing** and integration with observability tools
- **Provider abstraction** (swap models across vendors)
- **Guardrails, human-in-the-loop interrupts, streaming to UIs**

## Questions to ask

1. **Can I see exactly what's sent to the model?** If you can't print the final prompt and tool list, you can't debug.
2. **Can I drop down a level** when the abstraction doesn't fit (custom approval, unusual control flow)?
3. **Does it support the provider features I need** (caching, structured output, thinking, server tools, MCP)? Abstraction layers often lag behind provider features.
4. **Does it persist state durably** if a run takes hours?
5. **Is it maintained,** and does it have a stable API?

## A pragmatic default

- Single calls and simple workflows: **the provider SDK directly.** You'll rarely need more.
- A single agent with your own tools: **the SDK's tool runner**, or your own loop when you need control.
- Complex stateful workflows with branches, checkpoints and human interrupts: **a graph framework** such as LangGraph.
- A general-purpose agent that works with files, code and the shell: **an agent harness** such as the Claude Agent SDK, rather than rebuilding one.
- An agent you don't want to host at all: **a managed platform**.

```playground The same agent, three levels of abstraction
levels = {
    "raw loop": """
messages = [...]
while True:
    r = client.messages.create(model=M, tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": r.content})
    if r.stop_reason != "tool_use": break
    messages.append({"role": "user", "content": run_tools(r.content)})""",
    "tool runner": """
@beta_tool
def get_weather(city: str) -> str: ...
for msg in client.beta.messages.tool_runner(model=M, tools=[get_weather], messages=[...]):
    print(msg)""",
    "agent harness": """
async for msg in query(prompt="Fix the failing test in tests/test_tax.py",
                       options=ClaudeAgentOptions(allowed_tools=["Read", "Edit", "Bash"])):
    print(msg)""",
}
for name, code in levels.items():
    lines = [l for l in code.strip().splitlines() if l.strip()]
    print(f"── {name}: {len(lines)} lines you write ──{code}\n")
print("Fewer lines means more decisions made for you. Know which ones.")
```

```quiz
? What's the most important question to ask of any agent framework?
+ Can I see exactly what is sent to the model, and drop down a level when I need to?
- How many GitHub stars does it have?
- Does it have the longest feature list?
> Debuggability and escape hatches matter more than features.

? You need a simple classification call in a product. What do you use?
+ The provider's SDK directly
- A multi-agent framework
- A hosted agent platform
> Don't add layers you don't need.

? Why might a framework be a problem for a new provider feature?
+ Abstraction layers often lag behind, so the feature may be missing or awkward until the framework supports it
- Frameworks block all new features
- New features only work in raw HTTP
> Check that the features you depend on are supported.
```
