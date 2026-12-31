---
title: A Mini Coding Agent
difficulty: Advanced
time: 8–14 hours
summary: Build a small coding agent that explores a repository, edits files with exact replacements, runs tests in a sandbox, and fixes bugs on its own, with permissions and a full audit log.
---

The best way to understand coding agents is to build a small one.

## Requirements

### Tools
- [ ] `list_files(glob)`, `grep(pattern, path)`, `read_file(path, start_line, end_line)` with compact, truncated output
- [ ] `edit_file(path, old, new)` with exact, unique string replacement and helpful errors; `create_file(path, content)`
- [ ] `run(command)` that executes **inside a Docker container** with the repository mounted, no network, a time limit and resource limits
- [ ] Every path the model passes is checked to stay inside the repository

### Behavior
- [ ] A system prompt with the work loop (explore, plan, edit, verify, report) and a definition of done: the test suite passes
- [ ] Reads a project instructions file (`AGENT.md`) from the repository if present
- [ ] Final report: files changed, how it verified, anything uncertain
- [ ] Limits on steps, cost and time

### Permissions
- [ ] Reads and test runs are automatic; edits are automatic only inside the repository; any `run` command not on an allowlist (`pytest`, `python`, `ls`…) asks the user first
- [ ] An audit log (JSON lines) of every tool call, its arguments, result size and approval decision

### Proof
- [ ] Create a small Python project with a test suite and **five planted bugs** of different kinds (off-by-one, wrong condition, missing edge case, wrong import, a failing test that reveals a spec change)
- [ ] Run your agent on each bug from a fresh checkout; record success, steps and cost in a table in the README
- [ ] Describe one failure and what you changed to fix it

## Stretch goals

- [ ] Use the provider's bash and text editor tool schemas instead of your own definitions, and compare
- [ ] Make it commit each successful fix to a git branch with a descriptive message
