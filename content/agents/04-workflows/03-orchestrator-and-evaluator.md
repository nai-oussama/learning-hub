---
title: Orchestrator-Workers & Evaluator-Optimizer
minutes: 25
---

The last two workflow patterns let the model make more decisions while your code still controls the overall shape. They're the bridge between workflows and agents.

## Pattern 4: Orchestrator-workers

Sometimes you can't know the subtasks in advance. Which files need changing depends on the feature request; which sources to read depends on the question. An **orchestrator** model plans the subtasks; **worker** calls carry them out (often in parallel); the orchestrator (or your code) combines the results.

```text
                       ┌─▶ worker: research pricing ────┐
 goal ─▶ [orchestrator │─▶ worker: research reviews ────┼─▶ [synthesize] ─▶ report
          plans tasks] └─▶ worker: research competitors ┘
```

```python
from pydantic import BaseModel

class Plan(BaseModel):
    subtasks: list[str]

plan = client.messages.parse(
    model="claude-opus-5-5", max_tokens=16000,
    messages=[{"role": "user", "content": f"Break this research goal into 2-5 independent subtasks:\n{goal}"}],
    output_format=Plan,
).parsed_output

findings = await asyncio.gather(*(run_worker(task) for task in plan.subtasks))   # workers may use tools
report = llm(f"Goal: {goal}\n\nFindings:\n" + "\n\n".join(findings) + "\n\nWrite the final report.")
```

The difference from parallelization: the subtasks are **decided by the model** at run time, not written in your code.

## Pattern 5: Evaluator-optimizer

One call produces something; another **evaluates** it against clear criteria and gives feedback; the first revises. Loop until it passes or you run out of attempts.

```text
 task ─▶ [generator] ─▶ draft ─▶ [evaluator] ─▶ pass? ─▶ output
              ▲                       │ no: feedback
              └───────────────────────┘
```

```python
class Review(BaseModel):
    passes: bool
    feedback: str

draft = llm(f"Translate into natural European Portuguese:\n{text}")
for attempt in range(3):
    review = client.messages.parse(
        model="claude-opus-5-5", max_tokens=16000,
        messages=[{"role": "user", "content":
            f"Original:\n{text}\n\nTranslation:\n{draft}\n\n"
            "Check: meaning preserved, natural European (not Brazilian) Portuguese, same tone. "
            "Set passes only if all three hold; otherwise give specific feedback."}],
        output_format=Review,
    ).parsed_output
    if review.passes:
        break
    draft = llm(f"Improve this translation using the feedback.\nOriginal:\n{text}\n"
                f"Translation:\n{draft}\nFeedback:\n{review.feedback}")
```

**Use it when** you have clear evaluation criteria and iteration measurably helps: translation, writing to a style guide, code that must pass tests (where the "evaluator" can be the test runner itself, which is even better than a model).

The best evaluators are **not models at all** when you can avoid it: tests, linters, schema validators, a compiler. Use a model evaluator for things only judgment can check, and give it a specific rubric.

```playground Evaluator-optimizer loop
import re

# A "generator" that improves when given feedback, and a deterministic evaluator.
drafts = iter([
    "Our new feature is really very extremely good and you will absolutely love it!!!",
    "Our new export feature saves you time. You will love it!",
    "The new CSV export saves you time: download any invoice list in one click.",
])
def generate(feedback=None):
    return next(drafts)

def evaluate(text):
    problems = []
    if len(text.split()) > 20: problems.append("over 20 words")
    if "!!" in text or re.search(r"\b(very|extremely|absolutely|really)\b", text, re.I): problems.append("hype words or repeated '!'")
    if not re.search(r"\b(export|CSV|invoice)\b", text, re.I): problems.append("doesn't name the feature")
    if "love" in text.lower(): problems.append("tells the reader how to feel")
    return (not problems), "; ".join(problems)

draft = generate()
for attempt in range(1, 5):
    ok, feedback = evaluate(draft)
    print(f"attempt {attempt}: {'✅' if ok else '❌'} {draft!r}" + ("" if ok else f"\n           feedback: {feedback}"))
    if ok: break
    draft = generate(feedback)
```

## Choosing a pattern

| Your situation | Pattern |
| --- | --- |
| Fixed steps you can write down | Chaining |
| Distinct kinds of input | Routing |
| Independent parts, or a decision worth several opinions | Parallelization |
| Subtasks that depend on the input | Orchestrator-workers |
| Clear criteria, and drafts get better with feedback | Evaluator-optimizer |
| Open-ended, unpredictable steps, with tools to check progress | An agent (module 3) |

Patterns combine freely: a router in front of three chains, one of which uses an evaluator loop. Start with the simplest thing that works, measure it, and add complexity only where measurement shows it helps.

```quiz
? What distinguishes orchestrator-workers from simple parallelization?
+ The subtasks are planned by a model at run time instead of being fixed in your code
- Workers can't use tools
- It always uses one model call
> Use it when you can't know the subtasks before seeing the input.

? What's the best evaluator for "the generated code must work"?
- A second model asked "is this code correct?"
+ The test suite, run automatically
- The same model that wrote it
> Deterministic checks beat model judgment wherever they exist.

? Why put a limit on evaluator-optimizer iterations?
+ Some drafts never satisfy the evaluator, and every round costs tokens and time
- The API only allows three calls
- Models get worse after three tries
> Cap attempts, and decide what happens when the cap is reached (ship the best draft, or escalate).
```
