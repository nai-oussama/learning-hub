---
title: Your Own MCP Server
difficulty: Intermediate
time: 6–10 hours
summary: Wrap a real API or dataset as a well-designed MCP server, use it from an assistant and from your own agent, and document it so others can install it.
---

Pick something useful to you: your to-do app's API, a public API (weather, transit, books, a sports league), a local SQLite database, or your own files.

## Requirements

### Server
- [ ] Built with an official MCP SDK, with 4–8 **task-shaped** tools (not one per endpoint)
- [ ] At least one **resource** (for example a schema, a list of entities, or a README)
- [ ] Every model-controlled input validated; destructive or write tools clearly separated and described
- [ ] Compact, readable results with pagination where needed; errors that explain how to recover
- [ ] Credentials read from environment variables; nothing secret in the repository
- [ ] Each call logged (tool, arguments, duration, success)

### Use it
- [ ] Explore it in the MCP Inspector and fix anything confusing
- [ ] Connect it to an MCP-capable assistant (for example Claude Code or Claude Desktop) and complete three real tasks with it; save the transcripts
- [ ] Write your own agent in Python that connects with the MCP client SDK, requires approval before write tools, and completes the same tasks

### Ship it
- [ ] A README with what it does, install and configuration instructions for at least one host, the tool list, and the permissions/credentials it needs
- [ ] A short "design notes" section: one tool you merged or renamed after watching the model use it, and why

## Stretch goals

- [ ] Add a Streamable HTTP transport and deploy it; connect to it with a provider's MCP connector
- [ ] Add OAuth so each user connects their own account
