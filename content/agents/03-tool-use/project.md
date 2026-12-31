---
title: A Research Assistant Agent
difficulty: Intermediate
time: 5–8 hours
summary: Build an agent with a hand-written loop and real tools (web search, page fetching, a calculator and note-taking) that answers research questions with citations and a cost report.
---

Your first real agent. You'll write the loop yourself so you understand every step.

## Requirements

### The loop
- [ ] A hand-written agent loop (no framework, no tool runner) with a step limit, a cost limit and a wall-clock timeout
- [ ] Every step printed to the terminal: the tool called, its arguments, and a short preview of the result
- [ ] Tool errors returned with `is_error` and a helpful message; transient errors retried inside the tool
- [ ] A loop detector that intervenes when the same call repeats

### Tools
- [ ] `web_search(query)`: use a search API you have access to (for example a free tier of Brave Search, Tavily or SerpAPI), *or* the provider's server-side web search tool, and return compact results (title, URL, snippet)
- [ ] `fetch_page(url)`: download a page and return its main text, truncated to a sensible size with a note when truncated
- [ ] `calculate(expression)`: evaluate arithmetic **safely** (parse it with the `ast` module; never `eval`)
- [ ] `save_note(text)` / `read_notes()`: a scratchpad the agent can use during a long task

### Behavior
- [ ] A system prompt with a clear definition of done: a short answer, every claim followed by a citation to a fetched URL, and a "confidence and gaps" section
- [ ] The agent says when it couldn't find something instead of guessing
- [ ] At the end: steps taken, tokens used and estimated cost

### Proof
- [ ] Run it on five questions that need several sources (for example "How did the population of Lisbon and Porto change between 2011 and 2021, in percent?") and save the transcripts
- [ ] In the README, describe one failure you saw and the change (prompt or tool) that fixed it

## Stretch goals

- [ ] Rebuild the same agent with the SDK's tool runner and compare the code
- [ ] Add a `--model` flag and compare answers, steps and cost between a large and a small model on your five questions
