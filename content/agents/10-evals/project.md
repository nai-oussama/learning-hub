---
title: An Eval Harness for Your Agent
difficulty: Intermediate
time: 6–10 hours
summary: Build an eval suite and tracing for one of your earlier agents, then use it to make a measured improvement and show the before-and-after numbers.
---

Pick one agent you built earlier (the research assistant, the support triage, the docs assistant or the coding agent).

## Requirements

### Dataset
- [ ] At least **30 tasks** in a JSONL file: realistic cases, edge cases, impossible tasks, and at least 3 adversarial ones (for example, a document with an injected instruction)
- [ ] Each task says how it's graded and, where possible, the expected outcome

### Graders
- [ ] Code graders for everything checkable: end state, formats, required and forbidden tool calls, citations present
- [ ] At least one **LLM judge** with a specific rubric and structured verdicts
- [ ] Judge validation: label 20 outputs yourself and report how often the judge agrees

### Runner
- [ ] Runs every task **3 times**, in parallel with a concurrency cap
- [ ] Reports per-task pass rate, overall pass@3 and pass^3, average cost and latency
- [ ] Saves results to a file so runs can be compared, and prints a diff against the previous run (newly passing, newly failing)

### Tracing
- [ ] Every run produces a trace (JSON spans, or an observability tool of your choice) linked from the results

### Improve
- [ ] Use the results and traces to find the most common failure, change the agent (prompt, tools or architecture), and re-run
- [ ] A README with before/after numbers and what you changed

## Stretch goals

- [ ] Run the eval in CI on every pull request and fail the build if the pass rate drops
- [ ] Compare two models or two effort levels on cost per successful task
