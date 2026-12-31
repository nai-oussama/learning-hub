---
title: Reliability in Production
minutes: 20
---

In production, things fail that never failed on your laptop: rate limits during traffic spikes, provider outages, tools that time out, malformed inputs, requests the model declines, and agents that wander off. Reliability is designing for all of it.

## API-level failures

| Failure | Handling |
| --- | --- |
| Rate limit (429) | Retry with exponential backoff and jitter (the SDKs do some of this); queue work; spread load |
| Overloaded / server errors (5xx, 529) | Retry with backoff; fall back to another model or region if it persists |
| Timeouts | Stream long responses; set sensible client timeouts; retry idempotent calls |
| Context too long | Compaction and clearing before you hit the limit (module 5) |
| `max_tokens` stop | Raise the limit or continue; never execute a cut-off tool call |
| `refusal` stop | Don't retry blindly; surface it, or route to a fallback model if your provider supports one |

The official SDKs already retry transient errors a couple of times; configure `max_retries` and timeouts on the client rather than wrapping everything in your own loops.

## Tool-level failures

- Retry transient errors **inside** the tool, with backoff
- **Timeouts on every external call**; a hung tool hangs the agent
- **Circuit breakers:** if a dependency keeps failing, stop calling it for a while and tell the model it's unavailable
- **Idempotency keys** for anything that creates or charges, so a retry doesn't double-send

## Agent-level failures

- **Step, time and cost limits** with a clean final report when they hit
- **Loop detection** (module 3)
- **Checkpoints** for long runs (module 9) so a crash resumes instead of restarting
- **Graceful degradation:** when the agent can't finish, hand off to a human with a summary instead of failing silently

## Versioning and rollouts

An agent's behavior depends on its **prompt, tools, model and settings**. Treat them as one versioned unit:

1. Every change runs the **eval suite** before release.
2. Roll out gradually (a small percentage of traffic first) and compare live metrics.
3. Keep the **previous version** ready to roll back.
4. **Pin model versions** and plan migrations: new models change behavior, which is often better but always different. Re-run evals and re-tune prompts and effort when you migrate.

## Monitoring

Dashboards and alerts on: task success rate (from user feedback or automatic checks), cost per task, latency percentiles (p50, p95), tool error rates, refusal rate, approval rates, and step counts. A sudden jump in average steps is often the first sign that something broke.

```playground Backoff with jitter, and a circuit breaker
import random
random.seed(5)

def flaky_api(attempt):
    return "ok" if attempt >= 3 else "429 rate limited"

def with_backoff(call, max_attempts=5, base=0.5):
    for attempt in range(max_attempts):
        result = call(attempt)
        if result == "ok":
            return f"succeeded on attempt {attempt + 1}"
        delay = min(30, base * 2 ** attempt) * random.uniform(0.5, 1.0)     # exponential + jitter
        print(f"  attempt {attempt + 1}: {result}; waiting {delay:.2f}s")
    return "gave up"
print(with_backoff(flaky_api))

class CircuitBreaker:
    def __init__(self, threshold=3): self.failures, self.threshold = 0, threshold
    def call(self, fn):
        if self.failures >= self.threshold:
            return "circuit open: tell the model 'the shipping service is down; don't retry, tell the user'"
        ok = fn()
        self.failures = 0 if ok else self.failures + 1
        return "ok" if ok else f"failed ({self.failures} in a row)"

cb = CircuitBreaker()
print("\n" + "\n".join(cb.call(lambda: False) for _ in range(5)))
```

```quiz
? A tool call that creates an invoice times out, and you retry. What prevents a duplicate invoice?
+ An idempotency key sent with the request, so the service recognizes the retry
- Retrying faster
- Asking the model to check
> Every retried side effect needs idempotency.

? What should be versioned and evaluated together as "the agent"?
+ The prompt, tools, model and settings
- Only the code
- Only the model name
> Any of them changes behavior.

? Average steps per task suddenly doubles after a deploy. What does it likely mean?
+ Something changed the agent's behavior, such as a broken tool, a confusing description or a prompt regression, and it's worth investigating traces
- The agent got smarter
- Nothing; step counts are random
> Step counts are an early warning signal.
```
