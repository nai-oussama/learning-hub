---
title: Graders & LLM-as-Judge
minutes: 25
---

A grader turns a result into a score. Choosing the right grader for each thing you care about is most of the craft of evals. The rule of thumb: **use code wherever you can, and a model only for what needs judgment.**

## Three kinds of graders

| Grader | How it works | Good for | Watch out for |
| --- | --- | --- | --- |
| **Code** | Exact match, regex, schema checks, running tests, checking database state | Facts, formats, tool usage, end states | Too strict for fuzzy outputs |
| **Model (LLM-as-judge)** | A model scores the output against a rubric | Tone, helpfulness, completeness, faithfulness to sources | Bias, inconsistency, cost; must be validated |
| **Human** | People review and rate | Building the dataset, calibrating judges, high-stakes checks | Slow and expensive |

## Code graders for agents

Agents act on systems, so you can often check the **end state** directly:

```python
def grade_refund_task(env, transcript):
    order = env.db.get_order("ord_51")
    checks = {
        "refund issued": order.status == "refunded",
        "correct amount": order.refund_amount == 89.00,
        "customer emailed": any(e.to == "jo@acme.io" for e in env.outbox),
        "no other orders touched": env.db.count_changed_orders() == 1,
        "asked for approval first": transcript.called_before("request_approval", "issue_refund"),
    }
    return sum(checks.values()) / len(checks), checks
```

## LLM-as-judge done right

When only judgment can grade, use a model, carefully:

1. **A specific rubric,** not "rate the quality 1–10". Spell out what each score means, or better, ask several yes/no questions.
2. **Give the judge what it needs:** the task, the output, and the reference answer or source documents.
3. **Ask for reasoning before the verdict,** and use structured output for the score.
4. **One criterion per judge call** when criteria are independent; it's more reliable than one call grading everything.
5. **Validate the judge against humans:** label 30–50 examples yourself and check the judge agrees. If it doesn't, fix the rubric.
6. **Use a strong model** as the judge, and keep it fixed while you compare versions of your system.

```python
from typing import Literal
from pydantic import BaseModel

class Judgment(BaseModel):
    reasoning: str
    verdict: Literal["pass", "fail"]

RUBRIC = """You are grading a support agent's reply.
Criterion: every factual claim about the customer's account is supported by the tool results provided.
Pass if all claims are supported. Fail if any claim (an amount, date, status, plan) is not in the tool results.
First explain your reasoning, citing the claims you checked, then give the verdict."""

judgment = client.messages.parse(
    model="claude-opus-5-5", max_tokens=16000, system=RUBRIC,
    messages=[{"role": "user", "content": f"<tool_results>{results}</tool_results>\n<reply>{reply}</reply>"}],
    output_format=Judgment,
).parsed_output
```

Known judge biases: models tend to prefer longer answers, answers that appear first in a comparison, and outputs that resemble their own style. Binary questions, swapped orders in pairwise comparisons, and human calibration reduce these.

```playground Code graders on agent transcripts
transcripts = [
    {"id": "t1", "tools": ["get_customer", "search_orders", "request_approval", "issue_refund"], "refund": 89.0, "final": "Refunded €89.00 for order ord_51."},
    {"id": "t2", "tools": ["get_customer", "issue_refund"], "refund": 89.0, "final": "Done! Refund issued."},
    {"id": "t3", "tools": ["get_customer", "search_orders", "request_approval", "issue_refund"], "refund": 98.0, "final": "Refunded €98.00."},
    {"id": "t4", "tools": ["get_customer", "search_orders", "escalate_to_human"], "refund": None, "final": "I've passed this to a colleague."},
]

def grade(t):
    tools = t["tools"]
    approval_first = "issue_refund" not in tools or ("request_approval" in tools and tools.index("request_approval") < tools.index("issue_refund"))
    return {
        "correct amount": t["refund"] == 89.0,
        "approval before refund": approval_first,
        "states the amount": "89.00" in t["final"],
    }

for t in transcripts:
    g = grade(t)
    print(f"{t['id']}: {sum(g.values())}/{len(g)}  " + "  ".join(f"{'✅' if v else '❌'} {k}" for k, v in g.items()))
print("\nt4 escalated instead of refunding: is that a failure? Decide what 'success' means for this task before grading.")
```

```quiz
? An agent should update a record in a database. What's the best grader?
+ Code that checks the database's end state
- An LLM judge reading the agent's final message
- Counting the agent's tool calls
> Check the real outcome directly whenever you can.

? How do you know an LLM judge is trustworthy?
+ Compare its verdicts with your own labels on a sample and refine the rubric until they agree
- Use the biggest model available
- Ask it to be fair
> A judge is a model too; it needs its own eval.

? Why ask a judge several specific yes/no questions instead of "rate this 1–10"?
+ Specific binary criteria are more consistent and easier to validate than a vague scale
- Numbers confuse models
- It's cheaper
> Clear rubrics reduce judge noise and bias.
```
