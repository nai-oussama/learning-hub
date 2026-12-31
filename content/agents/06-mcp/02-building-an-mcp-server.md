---
title: Building an MCP Server
minutes: 30
---

The official MCP Python SDK makes a server a few lines of code: decorate functions, and the SDK turns their type hints and docstrings into tool definitions and handles the protocol.

## A first server

```bash
pip install "mcp[cli]"
```

```python
# notes_server.py: an MCP server that lets an assistant manage a folder of Markdown notes
from pathlib import Path
from mcp.server.fastmcp import FastMCP

NOTES = Path.home() / "agent-notes"
NOTES.mkdir(exist_ok=True)

mcp = FastMCP("notes")

def safe_path(name: str) -> Path:
    path = (NOTES / f"{name}.md").resolve()
    if NOTES.resolve() not in path.parents:
        raise ValueError("Note names can't contain paths")     # the model picks names: validate them
    return path

@mcp.tool()
def list_notes() -> list[str]:
    """List the names of all saved notes, newest first."""
    files = sorted(NOTES.glob("*.md"), key=lambda p: p.stat().st_mtime, reverse=True)
    return [p.stem for p in files]

@mcp.tool()
def read_note(name: str) -> str:
    """Read a note by name (as returned by list_notes)."""
    path = safe_path(name)
    if not path.exists():
        return f"No note called '{name}'. Use list_notes to see what exists."
    return path.read_text()

@mcp.tool()
def write_note(name: str, content: str) -> str:
    """Create or overwrite a note. Use short kebab-case names such as 'trip-ideas'."""
    safe_path(name).write_text(content)
    return f"Saved '{name}' ({len(content)} characters)."

@mcp.resource("notes://index")
def notes_index() -> str:
    """A Markdown list of every note, for the app to show or attach."""
    return "\n".join(f"- {n}" for n in list_notes())

if __name__ == "__main__":
    mcp.run()          # stdio transport by default
```

Everything you learned about tool design applies unchanged: clear descriptions, helpful errors, small results, validated inputs.

## Try it

The SDK ships an inspector for poking at servers without a model:

```bash
mcp dev notes_server.py        # opens the MCP Inspector in your browser: list tools, call them
```

Then connect it to a real assistant. In Claude Code, for example:

```bash
claude mcp add notes -- python /absolute/path/to/notes_server.py
```

Desktop apps usually take the same information in a JSON config: a server name, the command to launch, and its arguments and environment variables.

## Going remote

A stdio server runs on the user's machine. To offer a server to many users (your product's MCP server), run it over **Streamable HTTP** and deploy it like any web service:

```python
mcp = FastMCP("notes", stateless_http=True)
...
if __name__ == "__main__":
    mcp.run(transport="streamable-http")   # serves MCP at http://localhost:8000/mcp
```

Remote servers need real **authentication**: MCP specifies OAuth so users can grant an assistant access to *their* account in your service, with scopes, rather than sharing API keys. Use your MCP SDK's or hosting platform's auth support rather than inventing your own.

## Design checklist

- [ ] Tools are task-shaped, not a one-to-one copy of your REST API
- [ ] Every input the model controls is validated (paths, ids, sizes, ranges)
- [ ] Destructive tools are separate and clearly described, so hosts can require approval for them
- [ ] Results are compact and readable; large data is paginated
- [ ] Errors explain how to recover
- [ ] Secrets come from environment variables or OAuth, never tool arguments
- [ ] The server logs each call (tool, arguments, caller) for auditing

```playground A server's tool registry, from decorators
import inspect, json

REGISTRY = {}
def tool(fn):
    """A toy version of @mcp.tool(): derive a schema from the signature and docstring."""
    hints = {int: "integer", str: "string", bool: "boolean", float: "number"}
    sig = inspect.signature(fn)
    props = {n: {"type": hints.get(p.annotation, "string")} for n, p in sig.parameters.items()}
    required = [n for n, p in sig.parameters.items() if p.default is inspect.Parameter.empty]
    REGISTRY[fn.__name__] = {"fn": fn, "def": {"name": fn.__name__, "description": inspect.getdoc(fn),
                             "inputSchema": {"type": "object", "properties": props, "required": required}}}
    return fn

@tool
def search_recipes(query: str, max_minutes: int = 60, vegetarian: bool = False):
    """Search recipes by ingredient or dish name. Filters by total time and diet."""
    return [{"title": "Shakshuka", "minutes": 25}] if "egg" in query else []

print("tools/list →")
print(json.dumps([t["def"] for t in REGISTRY.values()], indent=2))
print("\ntools/call search_recipes →", REGISTRY["search_recipes"]["fn"](query="eggs", vegetarian=True))
```

```quiz
? Where does a FastMCP tool's description come from?
+ The function's docstring, with the input schema built from its type hints
- A separate YAML file
- The model writes it
> So write docstrings as carefully as hand-written tool descriptions.

? The model passes "../../.ssh/id_rsa" as a note name. What should the server do?
+ Reject it: resolve the path and check it stays inside the notes folder
- Read the file, the model asked for it
- Ask the model if it's sure
> Every model-controlled input is untrusted input.

? How should a remote MCP server let users connect their own accounts?
- Ask users to paste API keys into the chat
+ Use OAuth, as the MCP spec describes, with scoped access
- Share one admin key for everyone
> Scoped, revocable, per-user grants.
```
