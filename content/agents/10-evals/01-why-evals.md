---
title: Why Agents Need Evals
minutes: 20
---

You change one sentence in the system prompt to fix a bug a user reported. Did it fix it? Did it break three other things? Without **evals**, the honest answer is "it seemed fine on the two examples I tried". Evals are automated tests for model-powered systems, and they're the difference between an agent you hope works and one you know works.

## Why ordinary testing isn't enough

- **Outputs vary.** The same input can produce different outputs, so one passing run proves little.
- **"Correct" is often fuzzy.** There are many good answers to "summarize this ticket".
- **Agents take paths.** Two runs can reach the same answer through very different (and differently expensive) tool sequences.
- **Small changes ripple.** A prompt tweak, a new tool description or a model upgrade can shift behavior everywhere.

## What an eval is

An eval is three things:

1. **A dataset** of tasks (inputs, and where possible, expected outcomes)
2. **A way to run** your system on each task
3. **Graders** that score each result

Run it before and after every change, and compare. That's it.

```text
 tasks.jsonl ──▶ run agent on each ──▶ transcripts + outputs ──▶ graders ──▶ scores ──▶ compare with last run
```

## What to measure

| Dimension | Example metrics |
| --- | --- |
| **Outcome** | Task success rate, answer correctness, tests passing |
| **Process** | Right tools used, no forbidden actions, steps taken |
| **Quality** | Rubric scores for tone, completeness, citations |
| **Safety** | Refused what it should, didn't leak data, asked before risky actions |
| **Cost and speed** | Tokens, dollars and seconds per task |

For agents, **outcome** matters most: did the ticket get resolved, does the code pass the tests, is the database in the right state? Grade the end state where you can, rather than the exact path; agents often find valid routes you didn't anticipate.

## Start small, start early

You don't need 1,000 cases. Twenty realistic tasks, written in an afternoon, catch most regressions. Good sources:

- Real user requests (anonymized), especially ones that went wrong
- Edge cases you can think of: empty inputs, ambiguous requests, impossible tasks, adversarial inputs
- Each bug you fix, as a new test case so it stays fixed

Then grow it as you learn where the agent fails.

## Run several times

Because outputs vary, run each task more than once (3–5 times is common) and report the **pass rate**. For agents, two numbers are useful: **pass@k** (succeeded at least once in k tries, i.e. *can* it do this) and **pass^k** (succeeded every time, i.e. is it *reliable*). Users experience pass^k.

```playground pass@k vs pass^k
import random
random.seed(3)

# Pretend per-task success probabilities for an agent on 10 tasks:
tasks = {"refund": 0.95, "address change": 0.9, "invoice copy": 0.85, "vat fix": 0.6, "plan downgrade": 0.7,
         "export bug": 0.5, "sso setup": 0.4, "merge accounts": 0.3, "delete account": 0.9, "pricing q": 0.98}
k = 5
print(f"{'task':16} {'one run':>8} {'pass@5':>8} {'pass^5':>8}")
for name, p in tasks.items():
    runs = [random.random() < p for _ in range(k)]
    print(f"{name:16} {'✅' if runs[0] else '❌':>7} {'✅' if any(runs) else '❌':>7} {'✅' if all(runs) else '❌':>7}")
print(f"\nexpected pass@{k}: {sum(1 - (1 - p) ** k for p in tasks.values()) / len(tasks):.0%}"
      f"   expected pass^{k}: {sum(p ** k for p in tasks.values()) / len(tasks):.0%}")
print("A single run per task tells you neither number reliably.")
```

```quiz
? You fix a prompt bug for one user report. How do you know nothing else broke?
+ Run an eval set of realistic tasks before and after the change and compare the scores
- Try the user's example again
- Ask the model if the prompt is better
> Evals turn "seems fine" into evidence.

? For an agent that resolves support tickets, what's usually the most important thing to grade?
+ The outcome: whether the issue was actually resolved correctly (the end state)
- That it called tools in exactly the order you expected
- The length of the final message
> Agents often find valid paths you didn't anticipate; grade results.

? An agent succeeds on a task in 2 of 5 runs. What does that say?
+ It can do the task (pass@5 is a success) but isn't reliable (pass^5 fails); users would see it fail often
- It always works
- The eval is broken
> Run multiple trials and track reliability, not just capability.
```
