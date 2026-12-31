---
title: A Docs Assistant with Memory
difficulty: Intermediate
time: 6–10 hours
summary: Build an agent that answers questions over a real documentation set with agentic search and citations, keeps its context lean on long sessions, and remembers each user across sessions.
---

Pick an open documentation set you like (for example the Python docs, a framework's docs, or your own project's) and download it locally as Markdown or HTML.

## Requirements

### Search
- [ ] Tools: `search_docs(query)` (keyword search; add embedding search as a second tool or a hybrid), `read_doc(id, page)` (paginated), and `list_sections()`
- [ ] Results are compact: ids, titles, short snippets
- [ ] Answers cite the doc ids they used, and the agent says when the docs don't cover the question

### Context
- [ ] The agent keeps working on long sessions (20+ questions) without the context exploding: clear or summarize old tool results, and log the context size per step
- [ ] The stable prefix (tools + system prompt) is ordered for prompt caching, and you print the cached input tokens from `usage`

### Memory
- [ ] A memory tool with storage scoped per user id (files or SQLite); path or key validation so the model can't escape a user's scope
- [ ] The agent remembers each user's level and preferences ("explain like I'm new", "show code first") and lessons from earlier sessions
- [ ] A `/memory` command that shows the user what's stored, and `/forget` that deletes it

### Proof
- [ ] A test script with 15 questions and expected source docs; report how often the right doc was cited
- [ ] A demo transcript of two sessions showing memory carrying over

## Stretch goals

- [ ] Compare single-shot RAG with agentic search on your 15 questions: accuracy, steps, cost
- [ ] Use the provider's server-side compaction or context editing and compare with your own implementation
