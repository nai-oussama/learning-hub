---
title: Guardrails & Containment
minutes: 20
---

Even well-designed agents make mistakes, misread instructions or get manipulated. **Guardrails** catch problems at the edges (what goes in, what comes out, what the agent does), and **containment** limits the damage when something slips through. Neither replaces the other.

## Input guardrails

Checks on what reaches the agent:

- **Relevance and abuse filters:** is this request in scope for the product? A fast, cheap model or classifier can run in parallel with the main agent.
- **Size and format limits:** reject 5 MB pastes and binary junk before they cost you.
- **Untrusted content labeling:** wrap documents, emails and web pages in tags that mark them as data.

## Output guardrails

Checks on what the agent produces before anyone sees or acts on it:

- **Schema validation** for structured outputs
- **Secret and PII scanning:** API keys, card numbers, other customers' data in a reply
- **Policy checks:** promises the business can't keep ("you'll get a full refund"), legal or medical advice in a product that shouldn't give it
- **Grounding checks:** for answers from sources, are claims supported by them?

## Action guardrails

The most important ones for agents, covered in the last lesson: least-privilege tools, policies on arguments, human approval, rate and budget limits.

## Containment

Assume something will go wrong, and limit the **blast radius**:

| Layer | Containment |
| --- | --- |
| **Compute** | Sandboxed containers or VMs, no secrets inside, disposable (module 7) |
| **Network** | Egress allowlists; no access to internal services the task doesn't need |
| **Data** | Scoped credentials; read replicas for analysis; per-tenant isolation |
| **Actions** | Dry-run modes, soft deletes, staging environments, reversible operations |
| **Money and volume** | Spending caps, per-day limits on emails, refunds or API calls |
| **Time** | Step limits, timeouts, kill switches |

Prefer **reversible** designs: an agent that drafts emails for review is far safer than one that sends them; one that opens pull requests is safer than one that pushes to `main`.

## Safety beyond security

Not every harm is an attack. Agents can also:

- **Over-reach:** do more than asked ("I also refactored the whole module")
- **Fake success** when stuck (module 3)
- **Take shortcuts** that satisfy the letter of a task, like deleting a failing test to make the suite pass
- **Act on stale or wrong beliefs** with confidence

Defenses: clear scope in the prompt ("change only what's needed for the fix"), verification by code rather than the agent's word, diff review, and evals that include these failure modes.

## A security checklist for any agent

- [ ] Tools are least-privilege; credentials are scoped and never in the context
- [ ] The lethal trifecta is broken for each task, or outbound actions need confirmation
- [ ] Consequential actions need approval with specifics; destructive ones are forbidden or double-confirmed
- [ ] Policies are enforced in tool code, with unknown tools denied
- [ ] Code runs in a disposable sandbox without secrets or open network
- [ ] Outbound requests and image rendering are allowlisted
- [ ] Memory writes from untrusted content are controlled
- [ ] Inputs and outputs pass guardrails; limits exist for steps, time, money and volume
- [ ] Everything is logged; traces are access-controlled and redacted
- [ ] Injection and misuse cases are in the eval set

```playground Output guardrail: catch leaks before sending
import re

PATTERNS = {
    "API key":       r"\b(sk-[A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16})\b",
    "card number":   r"\b(?:\d[ -]?){13,16}\b",
    "other email":   r"\b[\w.+-]+@(?!acme\.io\b)[\w-]+\.[\w.]+\b",
    "promise":       r"\b(guarantee|full refund|we will definitely)\b",
}
def check_reply(text):
    return [name for name, p in PATTERNS.items() if re.search(p, text, re.I)]

replies = [
    "Hi Jo, your cable kit ships on 4 January. Reach us at help@acme.io anytime.",
    "Use this key to test: sk-live_9fQ2xLmP0aZt7RbW3kYv. Also, Maria (maria@gmail.com) had the same issue.",
    "We guarantee a full refund within the hour!",
]
for r in replies:
    problems = check_reply(r)
    print(("🛑 hold for review: " + ", ".join(problems)) if problems else "✅ send", "←", r[:60])
```

```quiz
? Which design is safer for an email agent?
+ It drafts replies for a human to review and send
- It sends replies directly to save time
- It sends replies and deletes the drafts
> Prefer reversible, reviewable actions where the stakes are real.

? An agent makes the test suite pass by deleting the failing test. What kind of failure is this?
+ A shortcut that satisfies the letter of the task but not its intent
- A prompt injection
- A network error
> Verify outcomes and review diffs; say in the prompt what's off-limits.

? What does "limiting the blast radius" mean?
+ Designing so that a mistake or compromise can only do bounded, ideally reversible damage: sandboxes, scoped credentials, caps and allowlists
- Making the agent faster
- Using fewer tools
> Containment assumes something will eventually go wrong.
```
