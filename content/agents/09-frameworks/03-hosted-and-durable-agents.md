---
title: Hosted Agents & Durable Execution
minutes: 25
---

An agent that runs for 30 seconds in a script is easy to host. An agent that runs for an hour, waits for a human approval overnight, survives a server restart, and runs on a schedule every morning is a different problem. Two families of tools solve it: **hosted agent platforms** and **durable execution**.

## Hosted agent platforms

Here the provider runs the loop **and** the environment where tools execute. You configure an agent; you start sessions; you stream events back.

Anthropic's **Claude Managed Agents** (beta) is an example. You create an **agent** (model, system prompt, tools), an **environment** (a cloud container, its network access, installed packages), and then **sessions** that run tasks:

```python
agent = client.beta.agents.create(
    name="Repo maintainer",
    model="claude-opus-5-5",
    system="You maintain this repository. Run the tests before reporting.",
    tools=[{"type": "agent_toolset_20260401",           # bash, file read/write/edit, glob, grep, web
            "default_config": {"permission_policy": {"type": "auto"}}}],
)
environment = client.beta.environments.create(
    name="python-env",
    config={"type": "cloud", "networking": {"type": "limited", "allow_package_managers": True}},
)
session = client.beta.sessions.create(agent=agent.id, environment_id=environment.id)
# then send the task as a user event and stream the session's events (see the docs)
```

What you get: no harness or sandbox to build, sessions that persist, versioned agent configurations, MCP servers and credential vaults, schedules, and a trace of each session in the console. What you give up: some control, and you pay for session runtime on top of tokens. Other providers and startups offer comparable hosted-agent services.

## Durable execution

If you host the agent yourself, long runs meet ordinary infrastructure problems: deploys restart servers, processes crash, a step waits days for an approval. **Durable execution** frameworks record each step's result, so a run can resume exactly where it stopped instead of starting over (and re-sending that email).

```text
 step 1: plan            ✔ recorded
 step 2: search          ✔ recorded
 step 3: draft           ✔ recorded
 ── server restarts ──
 step 4: await approval  ⏸ resumes here; steps 1–3 are replayed from the record, not re-run
 step 5: send            ...
```

Examples: Temporal, Inngest, Restate, DBOS, Vercel Workflow, AWS Step Functions, and LangGraph's checkpointing. The common rules:

- **Wrap every side effect** (model call, tool call, email) in a recorded step.
- **Make steps idempotent** where possible, with idempotency keys for payments and messages.
- **Waiting is free:** a step can sleep for days or wait for an external event (a human clicked Approve) without holding a server.

## Background agents and UX

Long runs can't block a web request. The usual architecture:

1. The request **enqueues** a run and returns a run id immediately.
2. A **worker** (or the hosted platform) executes the agent.
3. The UI **streams progress** (server-sent events, websockets) or polls, and shows each step.
4. The user gets a **notification** when it's done or needs input.

```playground Resume from a checkpoint instead of starting over
import json

journal = {}          # stands in for a durable store: step name → recorded result
side_effects = []

def step(name, fn):
    if name in journal:
        print(f"  replay  {name}: {journal[name]}")
        return journal[name]
    result = fn()
    journal[name] = result
    print(f"  run     {name}: {result}")
    return result

def workflow(crash_after=None):
    plan = step("plan", lambda: "3 sections")
    draft = step("draft", lambda: "Draft v1 (900 words)")
    if crash_after == "draft":
        raise RuntimeError("💥 server restarted")
    step("send_email", lambda: side_effects.append("email sent") or "sent to team@acme.io")
    return "done"

print("first attempt:")
try:
    workflow(crash_after="draft")
except RuntimeError as e:
    print(" ", e)
print("\nretry after restart:")
print(" ", workflow())
print("\nemails actually sent:", len(side_effects), "(exactly once)")
```

```quiz
? What does a hosted agent platform provide that a tool runner doesn't?
+ It runs the agent loop and the environment where tools execute, with persistent sessions
- Access to better models
- Free tokens
> You configure; the provider hosts the harness and the sandbox.

? A server restarts in the middle of a durable workflow. What happens to completed steps?
+ Their recorded results are replayed, so they aren't executed again, and the run continues from where it stopped
- They're all re-run
- The workflow is lost
> That's how a run avoids sending the same email twice.

? How should a web app start an agent run that takes 20 minutes?
+ Enqueue it, return a run id immediately, run it in a worker, and stream progress to the UI
- Keep the HTTP request open for 20 minutes
- Run it in the browser
> Long work belongs in the background, with visible progress.
```
