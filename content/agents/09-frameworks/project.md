---
title: The Same Agent, Three Ways
difficulty: Intermediate
time: 6–10 hours
summary: Rebuild one agent with your own loop, a framework of your choice and an agent harness or hosted platform, then compare code size, control, debuggability, cost and results.
---

Choose a task with real tools, for example: "Given a GitHub repository URL, clone it, find the five largest functions, and write a short refactoring proposal for each to `proposals.md`."

## Requirements

- [ ] **Version A, from scratch:** your own loop and tool implementations (reuse earlier projects)
- [ ] **Version B, a framework:** the same agent with a framework of your choice (the SDK tool runner, LangGraph, Pydantic AI, the OpenAI Agents SDK…)
- [ ] **Version C, a harness or hosted platform:** the Claude Agent SDK, or Claude Managed Agents, or another hosted agent service
- [ ] All three get the same system prompt and the same five test repositories
- [ ] Add one **hook or approval step** in each version (for example, block any command that writes outside the work folder) and note how hard it was in each

## Compare

- [ ] A README table with, for each version: lines of code you wrote, success on the five repositories, average cost, average time, and how easy it was to see the exact prompt and tool calls
- [ ] A paragraph on which you'd choose for (a) a quick internal tool, (b) a product feature serving thousands of users, (c) a nightly job

## Stretch goals

- [ ] Make one version durable: run it as a background job with checkpoints and kill the worker mid-run to prove it resumes
- [ ] Run version C on a schedule every night and post the result to a channel or file
