---
title: Where to Go From Here
minutes: 15
---

You've covered the whole stack: models and prompting, structured output, tools and the loop, workflows, context and memory, MCP, coding and computer-use agents, multi-agent systems, frameworks and hosting, evals, safety and production. This lesson is about what to do with it.

## Keep building

The skills in this program come from building, not reading. Good next projects:

- **Automate something real in your own life or job:** a weekly report, an inbox triage, a research digest. Real use reveals real failure modes.
- **Contribute to open source:** MCP servers, agent frameworks and eval tools all welcome contributions, and they're a great way to learn from strong engineers.
- **Build for a team:** an internal agent that saves colleagues time teaches you about permissions, trust and adoption faster than any side project.

## Stay current, carefully

The field moves monthly: new models, new API features, new frameworks. Some habits that help:

- **Read the providers' release notes and engineering blogs** (Anthropic, OpenAI, Google and others publish detailed write-ups on building agents, evals and context engineering).
- **Re-run your evals on new models** instead of trusting launch claims; your tasks are what matter.
- **Revisit old assumptions:** prompts and harness tricks written for older models often become unnecessary (or harmful) with newer ones. Simplify when you migrate.
- Be skeptical of hype. Ask "what's the eval?" of any impressive demo, including your own.

## Roles that use these skills

- **AI engineer / applied AI engineer:** building LLM features and agents into products
- **Agent or platform engineer:** harnesses, tooling, evals and infrastructure for agents
- **Developer tools and integrations:** MCP servers, SDKs, IDE and workflow integrations
- **AI safety and security:** red-teaming, guardrails, permission systems
- **Solutions / forward-deployed engineer:** building agents with customers

Employers want to see **shipped work**: a portfolio with a few complete agents, each with a README that explains the design, shows eval results and discusses failures, is worth more than any certificate.

## Your portfolio, from this program

- [ ] Command-line chat assistant (module 1)
- [ ] Support ticket triage with accuracy measured (module 2)
- [ ] Research assistant agent with a hand-written loop (module 3)
- [ ] Content pipeline with workflow patterns (module 4)
- [ ] Docs assistant with memory (module 5)
- [ ] Your own MCP server (module 6)
- [ ] Mini coding agent (module 7)
- [ ] Deep research system (module 8)
- [ ] The same agent, three ways (module 9)
- [ ] Eval harness (module 10)
- [ ] Red-teamed and hardened agent (module 11)
- [ ] Capstone (module 12)

```quiz
? A new model is released with impressive benchmark claims. What should you do before switching?
+ Run your own eval suite on it, compare cost and quality on your tasks, and re-tune prompts and effort
- Switch immediately
- Wait a year
> Your tasks are the benchmark that matters.

? What makes a portfolio project convincing to employers?
+ A complete, working agent with a README covering design decisions, eval results and failures
- The number of frameworks it uses
- A long list of features
> Evidence of judgment and measurement beats feature lists.
```
