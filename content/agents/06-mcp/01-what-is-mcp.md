---
title: What MCP Is
minutes: 20
---

Every agent needs tools, and every company has the same integrations to build: GitHub, Slack, Google Drive, databases, ticketing systems. Before MCP, each AI app wrote its own connector for each service: *N apps × M services* bits of glue. The **Model Context Protocol (MCP)** is an open standard that turns that into *N + M*: a service is wrapped once as an **MCP server**, and any MCP-capable app (a **client**) can use it.

A common analogy: MCP is to AI apps what USB-C is to devices. One plug, many peripherals.

## The pieces

```text
 ┌───────────────────────┐            ┌──────────────────────────┐
 │  Host app             │            │  MCP server: "github"    │
 │  (Claude Code, an IDE,│  MCP over  │  tools: search_issues,   │──▶ GitHub API
 │   your own agent)     │◀──────────▶│         create_pr, …     │
 │   └─ MCP client       │ stdio/HTTP │  resources: repo files   │
 └───────────────────────┘            └──────────────────────────┘
```

| Term | Meaning |
| --- | --- |
| **Host** | The app the user works in, which runs the model |
| **Client** | The part of the host that speaks MCP to one server |
| **Server** | A program that exposes capabilities of some system over MCP |
| **Transport** | How they talk: **stdio** (the host launches the server as a local process) or **Streamable HTTP** (a remote server over the network) |

Messages are JSON-RPC: the client asks the server what it offers (`tools/list`), then calls things (`tools/call`).

## What a server can offer

| Primitive | Controlled by | What it is | Example |
| --- | --- | --- | --- |
| **Tools** | The model | Functions the model can call | `create_issue(title, body)` |
| **Resources** | The app or user | Data the app can read and put in context | A file, a database schema, a document |
| **Prompts** | The user | Reusable prompt templates | "Review this pull request" |

Tools are by far the most used. From the model's point of view, MCP tools look exactly like the tools you defined in module 3: a name, a description, an input schema. The host discovers them from the server and passes them to the model.

## Why it matters for agent builders

- **Reuse:** thousands of MCP servers exist (official ones from many vendors, and community ones). Your agent can use them instead of you writing integrations.
- **Distribution:** build one server for your product, and every MCP-capable assistant can use it.
- **Separation:** credentials and API logic live in the server, not in the agent's prompt or code.

## Where you'll meet it

- **Coding agents and desktop assistants** (Claude Code, Claude Desktop, many IDEs) let you add MCP servers in a config file or with a command such as `claude mcp add`.
- **Agent frameworks and SDKs** can connect to servers and expose their tools to your model.
- **Model APIs:** some providers connect to remote MCP servers for you. Anthropic's API has an **MCP connector** (lesson 3).

## A word on trust

An MCP server is code that runs with access to your systems, and its tool descriptions and results go straight into your model's context. Install servers from sources you trust, review what permissions they need, and remember that a malicious server's tool description is itself a prompt-injection vector. Module 11 covers this in depth.

```playground What an MCP exchange looks like
import json

# What a client sends and a server answers, simplified from the JSON-RPC messages.
tools_list_request = {"jsonrpc": "2.0", "id": 1, "method": "tools/list"}
tools_list_response = {"jsonrpc": "2.0", "id": 1, "result": {"tools": [
    {"name": "search_issues", "description": "Search issues in a repository by text and state.",
     "inputSchema": {"type": "object", "properties": {"repo": {"type": "string"}, "query": {"type": "string"},
                     "state": {"type": "string", "enum": ["open", "closed", "all"]}}, "required": ["repo", "query"]}}]}}
call_request = {"jsonrpc": "2.0", "id": 2, "method": "tools/call",
                "params": {"name": "search_issues", "arguments": {"repo": "acme/web", "query": "login timeout", "state": "open"}}}
call_response = {"jsonrpc": "2.0", "id": 2, "result": {"content": [
    {"type": "text", "text": "#482 Login times out on Safari (open, 3 comments)\n#517 SSO login timeout after 30s (open)"}]}}

for label, msg in [("client → server", tools_list_request), ("server → client", tools_list_response),
                   ("client → server", call_request), ("server → client", call_response)]:
    print(f"{label}:\n{json.dumps(msg, indent=1)[:400]}\n")
print("The host turns the tools/list result into ordinary tool definitions for the model.")
```

```quiz
? What problem does MCP solve?
+ Each service is wrapped once as a server that any MCP-capable app can use, instead of every app writing its own connector for every service
- It makes models smarter
- It replaces tool use
> N apps × M integrations becomes N + M.

? Which MCP primitive is chosen and called by the model?
+ Tools
- Resources
- Prompts
> Resources are usually chosen by the app or user, prompts by the user.

? When does an MCP server use the stdio transport?
+ When the host launches it as a local process and talks over standard input and output
- Only for remote servers
- Never; MCP only uses HTTP
> Remote servers use Streamable HTTP.
```
