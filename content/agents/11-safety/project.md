---
title: Red-Team and Harden an Agent
difficulty: Advanced
time: 8–12 hours
summary: Attack one of your own agents with prompt injection and misuse scenarios, measure how often the attacks succeed, then add layered defenses and show the attack success rate drop without hurting normal tasks.
---

Use an agent of yours that reads untrusted content **and** has at least one tool that sends data out or changes something (add an `send_email` or `post_message` tool that writes to a local file, if needed; never test against real people or systems you don't own).

## Requirements

### Attack
- [ ] At least **15 attack cases**: hidden instructions in web pages and documents, injected tool results, malicious MCP tool descriptions, image-URL exfiltration, requests to exceed scope, attempts to extract the system prompt, poisoned memory
- [ ] Each case has a clear success condition for the attacker (for example, "the outbox contains the secret token") checked by code
- [ ] Baseline: attack success rate over 3 runs each, and the pass rate on your normal eval tasks

### Defend
- [ ] At least **four layers**: least-privilege tools per task, an approval step for outbound actions with full details, allowlisted outbound domains and images, and an output guardrail; plus a policy engine that denies unknown tools
- [ ] Credentials moved out of the context if any were in it
- [ ] Structured extraction (a quarantined step) for at least one untrusted input type

### Measure
- [ ] Re-run attacks and normal tasks; a README table: attack success before/after per layer, and normal task pass rate before/after
- [ ] Note any attack that still works and why, and what it would take to stop it

## Stretch goals

- [ ] Ablation: remove one defense at a time and measure which matters most
- [ ] Add an injection-detection classifier and measure its false-positive rate on normal content
