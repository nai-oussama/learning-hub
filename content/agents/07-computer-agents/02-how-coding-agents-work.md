---
title: How Coding Agents Work
minutes: 25
---

Coding agents (Claude Code, Codex, Cursor's and Copilot's agent modes, Aider, and many more) are the most widely used agents today, and their design teaches a lot about agents in general. Under the hood they're the loop from module 3 with a carefully chosen tool set, a lot of context engineering, and strong verification.

## The tool set

Almost every coding agent has some version of:

| Tool | Purpose |
| --- | --- |
| **Read file** (with line ranges) | Look at code without loading everything |
| **Search** (`grep`, `glob`) | Find where things are: agentic search over the live repository |
| **Edit file** (exact string replacement or patches) | Change specific lines instead of rewriting whole files |
| **Write file** | Create new files |
| **Bash / terminal** | Run tests, builds, linters, git, package managers |
| **Web fetch / search** | Read docs and error messages |
| **Subagents / tasks** | Delegate exploration or parallel work (module 8) |

Anthropic's API includes ready-made schemas for two of these that the models are trained on: a **bash tool** (`bash_20250124`) and a **text editor tool** (`text_editor_20250728`, with `view`, `str_replace`, `create` and `insert` commands). As with the memory tool, the model issues the commands and *your* code executes them, in your sandbox.

## Why edits use exact string replacement

Rewriting a 900-line file to change one line wastes tokens and risks silently changing other lines. A `str_replace` edit (find this exact text, which must appear exactly once, replace it with that) is cheap, precise, and fails loudly when the model's picture of the file is out of date. That failure is useful: it makes the agent re-read the file.

## The work loop

Good coding agents follow the same rhythm a careful engineer does:

```text
 understand ──▶ plan ──▶ edit ──▶ verify ──┐
     ▲                                       │ tests fail / lint errors / wrong output
     └───────────────────────────────────────┘
```

1. **Explore:** search and read before changing anything.
2. **Plan:** for bigger changes, write a short plan (sometimes for a human to approve).
3. **Edit** in small steps.
4. **Verify:** run the tests, the type checker, the linter, the app. Read the errors. Fix. Repeat.
5. **Report:** what changed, how it was verified, what's uncertain.

The verify step is what makes coding agents work as well as they do. Code has an unusually good **feedback signal**: tests either pass or they don't. When you design agents for other domains, look for an equivalent signal.

## Project instructions

Coding agents read a project instructions file at the start of each session (`CLAUDE.md`, `AGENTS.md` and similar): how to build and test, conventions, things to avoid. It's long-term memory written by the team. Keep it short and concrete: commands, conventions and gotchas, not general advice.

```markdown
# CLAUDE.md
- Run tests with `make test`; a single file with `pytest path/to/test_x.py`.
- Use the repository's `api_client` wrapper for HTTP; never call `requests` directly.
- Database migrations go in `migrations/`, created with `make migration name=...`.
- Don't edit files in `vendor/`.
```

## Long tasks

For work that spans hours or several context windows, coding agents rely on:

- **Externalized state:** a progress file, a to-do list, and git commits as checkpoints.
- **Tests as the source of truth** about what's done.
- **Compaction or fresh sessions** that pick up from those notes (module 5).
- **Git** for safety: work on a branch, commit often, so any step can be undone.

## Permissions

Coding agents run commands on real machines, so they ship with **permission systems**: read-only actions allowed, edits allowed in the project, shell commands allowed from an allowlist or after asking, and network or destructive commands needing explicit approval. Many also support running in a container or VM for full autonomy safely. Module 11 generalizes this.

```playground A str_replace edit tool
files = {"app.py": "def total(items):\n    return sum(i.price for i in items)\n\ndef tax(amount):\n    return amount * 0.2\n"}

def str_replace(path, old, new):
    text = files.get(path)
    if text is None:
        return f"Error: {path} not found"
    count = text.count(old)
    if count == 0:
        return f"Error: old text not found in {path}. View the file again; it may have changed."
    if count > 1:
        return f"Error: old text appears {count} times in {path}. Include more surrounding lines to make it unique."
    files[path] = text.replace(old, new)
    return f"Edited {path}"

print(str_replace("app.py", "return amount * 0.2", "return round(amount * 0.23, 2)"))   # unique: works
print(str_replace("app.py", "return", "yield"))                                         # ambiguous: refused
print(str_replace("app.py", "def subtotal(", "def sub("))                               # stale: refused
print("\n" + files["app.py"])
```

```quiz
? Why do coding agents edit with exact string replacement instead of rewriting files?
+ It's cheap and precise, and it fails loudly when the agent's view of the file is out of date
- Models can't write whole files
- It's required by git
> A failed match is a signal to re-read the file.

? What makes coding unusually well suited to agents?
+ A strong, automatic feedback signal: tests, type checkers and builds say whether a change works
- Code is shorter than prose
- Models were only trained on code
> Look for an equivalent verification signal when designing agents for other domains.

? What belongs in a project instructions file such as CLAUDE.md?
+ Concrete commands, conventions and gotchas specific to the project
- A full copy of the documentation
- General advice like "write good code"
> Short, specific, and maintained like code.
```
