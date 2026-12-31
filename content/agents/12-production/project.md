---
title: Capstone: Ship a Production Agent
difficulty: Advanced
time: 20–40 hours
summary: Design, build, evaluate, secure and deploy a complete agent that solves a real problem for real users, with a web interface, tracing, evals in CI and a written design review.
---

Choose a real problem for real users, ideally people other than you: a support agent for a small business's FAQ and orders, a research assistant for a study group, an operations agent for a club's bookings, a coding helper for a team's repository.

## Requirements

### Design (write this first)
- [ ] A one-page design doc: the users, the task, why an agent (and not a workflow) is justified, the tools, the risks, and what "success" means in numbers

### Build
- [ ] An agent with task-shaped tools (at least one via MCP), context management, and memory if the task benefits
- [ ] Structured output wherever code consumes results
- [ ] A web interface with streaming text, progress events for tool calls, inline approvals, and a stop button
- [ ] Long runs in a background worker or a hosted agent platform

### Safety
- [ ] A permission policy enforced in code; approvals for consequential actions with full details
- [ ] Sandboxed code execution if it runs code; secrets only on the server
- [ ] Output guardrails; per-user rate limits and spending caps; a kill switch

### Quality
- [ ] An eval suite of 40+ tasks including edge cases and attacks, with code graders and a validated LLM judge
- [ ] Evals run in CI; the README shows the latest pass rate, pass^3, cost and latency per task
- [ ] Tracing for every run, with redaction

### Ship
- [ ] Deployed and used by at least three real people; collect their feedback
- [ ] Prompt caching on, with cache hit rates shown
- [ ] A final write-up: architecture diagram, key decisions, eval results, what failed in real use and what you changed, cost per task, and what you'd do next
