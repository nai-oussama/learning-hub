---
title: Connecting Agents to MCP Servers
minutes: 25
---

You've built a server. Now the other side: making *your own agent* use MCP servers, yours or anyone's. There are two ways: run an MCP client in your code, or let the model provider connect for you.

## Option 1: An MCP client in your agent

The MCP Python SDK includes a client. Connect, list the server's tools, hand them to the model as ordinary tool definitions, and forward the model's calls:

```python
import asyncio
import anthropic
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

client = anthropic.AsyncAnthropic()
server = StdioServerParameters(command="python", args=["notes_server.py"])

async def main(task: str):
    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()
            listed = await session.list_tools()
            tools = [{"name": t.name, "description": t.description, "input_schema": t.inputSchema}
                     for t in listed.tools]

            messages = [{"role": "user", "content": task}]
            for _ in range(20):
                response = await client.messages.create(
                    model="claude-opus-5-5", max_tokens=16000, tools=tools, messages=messages)
                messages.append({"role": "assistant", "content": response.content})
                if response.stop_reason != "tool_use":
                    return response
                results = []
                for block in response.content:
                    if block.type == "tool_use":
                        out = await session.call_tool(block.name, block.input)
                        text = "\n".join(c.text for c in out.content if c.type == "text")
                        results.append({"type": "tool_result", "tool_use_id": block.id,
                                        "content": text, "is_error": out.isError})
                messages.append({"role": "user", "content": results})

asyncio.run(main("Make a note called 'lisbon' with three things to do in Lisbon."))
```

This is the module 3 loop with one change: the tools come from a server instead of your own functions. You keep full control: you can filter which tools the model sees, require approval for some, log every call, and combine tools from several servers (prefix names, such as `notes__write_note`, to avoid clashes).

## Option 2: The provider connects for you

For **remote** servers (Streamable HTTP), some model APIs can connect directly, so you don't run a client at all. Anthropic's **MCP connector** (beta) takes the server URL in the request:

```python
response = client.beta.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    betas=["mcp-client-2025-11-20"],
    mcp_servers=[{
        "type": "url",
        "url": "https://mcp.example.com/mcp",
        "name": "tickets",
        "authorization_token": user_oauth_token,      # the user's token for that service
    }],
    tools=[{"type": "mcp_toolset", "mcp_server_name": "tickets"}],
    messages=[{"role": "user", "content": "Summarize my open high-priority tickets."}],
)
```

The API discovers the tools, the model calls them, and the API runs the calls against the server, all inside one request. You can turn tools on or off per server with the toolset's `configs`, for example to expose only read-only tools.

| | Your own client | Provider connector |
| --- | --- | --- |
| Local (stdio) servers | Yes | No, remote only |
| Control per call (approval, logging, filtering) | Full | Limited to configuration |
| Code you run | Client + loop | Just the request |
| The server must be reachable from | Your machine | The provider's servers (public internet) |

## Choosing servers

- **Prefer official servers** from the vendor of the service, or well-maintained open-source ones you've read.
- **Grant the least access:** read-only tokens when the task only reads; repository-scoped tokens rather than account-wide ones.
- **Expose only the tools you need.** A server with 40 tools fills the context and confuses tool choice. Filter to the handful the agent needs, or use tool search.
- **Pin versions** of local servers, and review updates: a server update can change tool descriptions, which changes your agent's behavior.

## Too many tools: tool search

Connecting several servers can mean hundreds of tools, and every definition costs tokens on every request. Instead of loading them all, give the model a way to **search** for the tool it needs and load only that one. Some APIs support this directly (Anthropic's tool search tool marks most tools as `defer_loading` so only the ones the model searches for are loaded); you can also build it yourself as a `find_tool(query)` tool.

```playground Merge tools from several servers safely
servers = {
    "github": [{"name": "search_issues", "readonly": True}, {"name": "create_issue", "readonly": False},
               {"name": "merge_pull_request", "readonly": False}],
    "notes":  [{"name": "list_notes", "readonly": True}, {"name": "write_note", "readonly": False}],
    "calendar": [{"name": "list_events", "readonly": True}, {"name": "delete_event", "readonly": False}],
}
ALLOW = {"github": {"search_issues", "create_issue"}, "notes": {"list_notes", "write_note"}, "calendar": {"list_events"}}
NEEDS_APPROVAL = {"github__create_issue"}

exposed = []
for server, tools in servers.items():
    for t in tools:
        full = f"{server}__{t['name']}"                      # prefix to avoid name clashes
        if t["name"] not in ALLOW[server]:
            print(f"hidden:   {full}")
            continue
        exposed.append(full)
        print(f"exposed:  {full}{'  (asks a human first)' if full in NEEDS_APPROVAL else ''}")

def route(tool_name):
    server, name = tool_name.split("__", 1)
    return f"→ forward to MCP server '{server}', tool '{name}'"
print("\n", route("calendar__list_events"))
```

```quiz
? Why would you run your own MCP client instead of using a provider's connector?
+ To use local stdio servers and keep per-call control such as approvals, logging and filtering
- Connectors don't support tools
- Clients are always faster
> The connector is simpler; your own client gives more control.

? You connect five servers exposing 150 tools in total. What's the problem, and a fix?
+ Every tool definition costs context tokens and makes tool choice harder; expose only the needed tools or use tool search
- Nothing; models handle any number of tools equally well
- MCP limits you to 10 tools
> Fewer visible tools usually means better tool selection and lower cost.

? What token should you give an MCP server for an agent that only reads issues?
+ A read-only token scoped to the repositories it needs
- Your personal admin token
- No token; disable authentication
> Least privilege limits the damage if the agent is tricked or makes a mistake.
```
