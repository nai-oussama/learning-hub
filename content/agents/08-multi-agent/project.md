---
title: A Deep Research System
difficulty: Advanced
time: 10–16 hours
summary: Build a lead agent that plans research, runs parallel worker agents with web tools, and writes a cited report, then measure it against a single-agent baseline.
---

## Requirements

### Agents
- [ ] A **lead agent** that reads the question, decides how many workers are needed (with written guidance: 1 for a simple fact, 2–5 for comparisons or broad topics), and writes a self-contained task for each
- [ ] **Worker agents** with web search and page fetching (from the module 3 project), a step limit, and a required output shape: findings, sources, confidence, open questions
- [ ] Workers run **in parallel** (`asyncio.gather`), with a concurrency cap
- [ ] Workers write their full notes to files; they return short summaries with the file path
- [ ] The lead can send **one round of follow-up tasks** if findings conflict or leave gaps
- [ ] The final report cites a source for every claim and lists remaining uncertainty

### Observability
- [ ] A trace of the whole run: each agent, each tool call, tokens and cost per agent, and wall-clock time
- [ ] A simple text or HTML view of the trace as a tree (lead → workers → tool calls)

### Evaluation
- [ ] Ten research questions of mixed breadth (some simple facts, some broad comparisons)
- [ ] A single-agent baseline with the same tools
- [ ] For each question: cost, time, number of sources cited, and your 1–5 quality rating (or a model-graded rubric from module 10)
- [ ] A README with a results table and your conclusion: when the multi-agent version is worth it

## Stretch goals

- [ ] Use a cheaper model for workers and a stronger one for the lead; compare cost and quality
- [ ] Add a citation-checker agent that verifies each cited claim appears in the cited page
