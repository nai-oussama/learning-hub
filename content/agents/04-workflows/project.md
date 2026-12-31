---
title: Content Pipeline with Workflows
difficulty: Intermediate
time: 5–8 hours
summary: Build a workflow that turns a product changelog into release notes, a blog post and social posts, using routing, parallel generation, gates and an evaluator loop, and compare it with a single prompt.
---

## The pipeline

Input: a raw changelog (a list of merged pull request titles and descriptions; write a realistic one with 20+ entries, including some internal-only changes).

- [ ] **Route:** classify each entry as `user_facing`, `internal` or `security` with structured output (a small model is fine). Drop `internal`
- [ ] **Chain:** group user-facing entries into themes, then write release notes from the themes
- [ ] **Gate:** check in code that every user-facing entry is mentioned in the release notes; if not, retry with the missing entries named
- [ ] **Parallelize:** from the approved release notes, generate a blog post, a short social post and an email update concurrently (`asyncio.gather`)
- [ ] **Evaluate and optimize:** check each output against a written style guide (length, tone, banned words, must mention security fixes plainly) with deterministic checks where possible and a model judge with a rubric for the rest; revise up to 3 times
- [ ] Log each step's duration, tokens and cost

## Compare

- [ ] Write a **single-prompt** version that does everything in one call
- [ ] Run both on three different changelogs; compare coverage (entries mentioned), style-guide violations, total cost and total time
- [ ] Write up in the README which one you'd ship and why

## Stretch goals

- [ ] Add an orchestrator step that decides which outputs are needed for a given release (a security-only patch might need only an email)
- [ ] Use a cheaper model for routing and checks, and measure what that saves
