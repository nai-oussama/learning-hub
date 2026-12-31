---
title: Errors, Limits & Knowing When to Stop
minutes: 20
---

A demo agent works on the happy path. A useful agent works when tools fail, results surprise it, and the task is impossible. This lesson covers the defensive parts of the loop.

## Tool errors are messages, not crashes

When a tool fails, tell the model what happened, with `is_error: True`, and enough detail to recover:

```python
{"type": "tool_result", "tool_use_id": block.id, "is_error": True,
 "content": "search_orders failed: customer_id 'cus_8Hq' not found. "
            "Customer ids look like 'cus_' + 4 characters; call get_customer(email) to find it."}
```

Distinguish:

| Failure | Tell the model | Example |
| --- | --- | --- |
| **Bad input** | What was wrong and how to fix it | Unknown id, invalid date format |
| **Not found / empty** | That it's genuinely empty (not an error) | "No orders in the last 90 days" |
| **Temporary** | That it may work on retry, or retry yourself first | Timeout, rate limit |
| **Permanent / forbidden** | That this path is closed | "Refunds over €500 require a human" |

Retry transient failures (timeouts, 503s) **inside the tool** before reporting them; the model shouldn't spend a turn on a flaky network.

## Validate inputs before acting

Even with schemas, check arguments in code before doing anything consequential: does this order belong to this customer? Is the amount within limits? Is the email address on the allowlist? The model is a planner, not an authority.

## Limits every loop needs

| Limit | Why |
| --- | --- |
| **Max steps** | A confused model can loop forever: the same search with tiny variations, or ping-ponging between two tools |
| **Max tokens / cost per run** | Long runs get expensive fast because the history is resent each step |
| **Wall-clock timeout** | Users and upstream systems won't wait forever |
| **Per-tool limits** | E.g. at most 3 emails sent, at most 10 web searches |

When a limit hits, stop cleanly and report what was done, rather than failing silently. Some APIs also let you tell the model its budget so it can pace itself; Anthropic's task budgets (beta) give the model a token budget it can see and plan around.

## Detecting loops

Agents sometimes repeat themselves. A cheap check: if the same tool is called with the same arguments several times, intervene with a message, or stop:

```playground Catch a looping agent
import json
from collections import Counter

calls = [("search_docs", {"q": "reset password"}), ("search_docs", {"q": "password reset"}),
         ("search_docs", {"q": "reset password"}), ("get_account", {"email": "jo@acme.io"}),
         ("search_docs", {"q": "reset password"})]

seen = Counter()
for step, (name, args) in enumerate(calls, 1):
    key = (name, json.dumps(args, sort_keys=True))
    seen[key] += 1
    if seen[key] == 3:
        print(f"step {step}: 🛑 {name}{args} called 3 times. Injecting a nudge:")
        print('   tool_result: "You have already run this exact search twice with the same results. '
              'Try a different approach, or tell the user what you found and what you could not."')
        break
    print(f"step {step}: {name}{args}")
```

## Letting the agent say "I can't"

Agents that are never allowed to fail will fake success: claim tests pass, invent a tracking number, say an email was sent. Prevent that in three ways:

1. **Prompt for honesty:** "If you can't complete the task, say what you tried and what's blocking you. That's a good outcome, not a failure."
2. **Give it an exit:** a tool like `escalate_to_human(summary)` or a structured final report with a `status: "blocked"` option.
3. **Verify claims in code** where you can: did the email API actually return success? Did the test command actually exit 0?

## Context growth

Each step adds the model's turn and the tool results to the history. Long runs can approach the context window, and cost grows with every step. Module 5 covers the fixes (clearing old tool results, compaction, memory); for now, keep tool results small and cap steps.

```quiz
? A tool times out once because of a flaky network. Who should retry?
+ The tool itself, a couple of times, before reporting an error to the model
- The model, by calling the tool again
- Nobody; stop the agent
> Don't spend model turns and tokens on transient failures your code can handle.

? Why might an agent claim a task succeeded when it didn't?
- Models always lie
+ It wasn't given a legitimate way to report failure, and nothing checked its claim
- The step limit was too high
> Give it an honest exit, ask for honesty, and verify claims in code.

? What's a cheap way to detect an agent stuck in a loop?
+ Count repeated tool calls with identical arguments and intervene after a threshold
- Wait for the context window to fill
- Ask the user
> Repetition with no new information is the classic sign of a stuck agent.
```
