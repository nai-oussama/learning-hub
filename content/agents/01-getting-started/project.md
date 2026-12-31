---
title: A Command-Line Chat Assistant
difficulty: Beginner
time: 2–4 hours
summary: Build a streaming command-line chat with a real model that remembers the conversation, shows what each turn costs, and handles errors gracefully.
---

Your first real program on top of an LLM API: a terminal chat that you'll keep extending as the course goes on.

## Requirements

- [ ] A Python project with a virtual environment, `anthropic` installed, and credentials set up (`ant auth login` or an environment variable)
- [ ] A loop that reads a line from the user, sends the **whole conversation** to the model, and **streams** the reply as it's generated
- [ ] A system prompt passed with `system=` that gives the assistant a name and a personality of your choice
- [ ] After each reply, print the turn's input and output tokens and an estimated cost (look up current prices and keep them in one constant)
- [ ] A running total of tokens and cost for the session
- [ ] Commands: `/reset` clears the history, `/history` prints it, `/quit` exits
- [ ] Errors are caught by type and reported in plain English, and the chat keeps running
- [ ] `.env` and any keys are listed in `.gitignore`; the README explains how to set up credentials without including any

## Stretch goals

- [ ] An `/effort low|medium|high` command that changes the effort setting, and a note in the README comparing cost and quality on the same question
- [ ] Save each conversation to a JSON file and load it back with `/load`
- [ ] Warn when the conversation gets long (say, over 50,000 tokens) and offer to summarize it
