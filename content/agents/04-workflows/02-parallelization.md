---
title: Parallelization
minutes: 20
---

Some tasks have parts that don't depend on each other. Running those model calls **at the same time** cuts waiting time, and asking for several independent opinions can improve quality. Both are **parallelization**.

## Two flavors

| Flavor | What runs in parallel | Example |
| --- | --- | --- |
| **Sectioning** | Different subtasks | Review a pull request for security, performance and style in three separate calls |
| **Voting** | The same task, several times | Ask three times whether this content breaks the policy; flag it if two say yes |

```text
              ┌─▶ [security review] ─┐
 pull request ┼─▶ [performance review]┼─▶ [combine] ─▶ report
              └─▶ [style review]    ─┘
```

## Running calls concurrently in Python

Use the async client and `asyncio.gather`:

```python
import asyncio
import anthropic

client = anthropic.AsyncAnthropic()

async def review(aspect: str, diff: str) -> str:
    response = await client.messages.create(
        model="claude-opus-5-5",
        max_tokens=16000,
        system=f"You are a code reviewer focused only on {aspect}. List concrete issues with line numbers.",
        messages=[{"role": "user", "content": diff}],
    )
    return next(b.text for b in response.content if b.type == "text")

async def review_all(diff: str) -> dict[str, str]:
    aspects = ["security", "performance", "readability"]
    results = await asyncio.gather(*(review(a, diff) for a in aspects))
    return dict(zip(aspects, results))

reports = asyncio.run(review_all(open("change.diff").read()))
```

Three calls that each take 20 seconds finish in about 20 seconds instead of 60.

## Why separate calls beat one big call

- **Focus:** a call that only looks for security problems finds more of them than one juggling three concerns.
- **Independence:** for voting, separate calls don't anchor on each other's answers.
- **Guardrails in parallel:** run a fast safety or relevance check *alongside* the main response rather than before it, and discard the response if the check fails.

## Watch out for

- **Rate limits:** a burst of parallel calls can hit your provider's limits. Cap concurrency with a semaphore.
- **Cost:** voting with five calls costs five times as much. Use it where the decision is worth it.
- **Combining:** the step that merges results needs care: deduplicate, resolve contradictions, keep the most severe findings.

```playground Concurrency and voting
import asyncio, random, time

async def fake_review(aspect):
    await asyncio.sleep(0.5)                 # pretend each model call takes 0.5 s
    return f"{aspect}: 2 issues"

async def sequential():
    return [await fake_review(a) for a in ["security", "performance", "readability"]]
async def parallel():
    return await asyncio.gather(*(fake_review(a) for a in ["security", "performance", "readability"]))

async def main():
    t = time.perf_counter(); await sequential(); print(f"sequential: {time.perf_counter() - t:.1f}s")
    t = time.perf_counter(); r = await parallel(); print(f"parallel:   {time.perf_counter() - t:.1f}s  {r}")

    # Voting: a noisy judge that's right 80% of the time; majority of 5 is right far more often.
    random.seed(1)
    judge = lambda truth: truth if random.random() < 0.8 else (not truth)
    trials = 2000
    single = sum(judge(True) for _ in range(trials)) / trials
    majority = sum(sum(judge(True) for _ in range(5)) >= 3 for _ in range(trials)) / trials
    print(f"\none judge correct:        {single:.0%}")
    print(f"majority of 5 correct:    {majority:.0%}  (if the judges' mistakes are independent)")

await main()
```

That last caveat matters: voting only helps when the calls' errors are somewhat independent. Five copies of the same prompt on the same model often make the *same* mistake. Varying the prompt or the model helps.

```quiz
? Three independent reviews each take 20 seconds. Run in parallel, roughly how long does the step take?
- 60 seconds
+ About 20 seconds
- 6 seconds
> Parallel calls overlap their waiting time.

? When does voting improve accuracy most?
+ When the separate calls make mostly independent mistakes
- When all calls use the identical prompt and model
- Always, by the same amount
> Correlated errors don't cancel out. Vary prompts or models to decorrelate.

? What can go wrong if you launch 200 model calls at once?
- Nothing
+ You can hit rate limits; cap concurrency with a semaphore
- The calls run slower than sequentially
> Parallelism is limited by your provider's rate limits and your budget.
```
