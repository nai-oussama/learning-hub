---
title: Agent UX & Deployment
minutes: 20
---

People don't experience your loop or your evals; they experience the interface. A good agent UI makes the agent's work **visible**, **steerable** and **trustworthy**. And the deployment around it has to keep secrets safe and handle long-running work.

## Show the work

- **Stream** text as it's generated, and stream **progress events** for tool calls ("🔎 Searching orders for jo@acme.io…").
- Show **what the agent did**, not only what it says: the files changed, the records updated, the sources read.
- For long tasks, show a **plan or checklist** that updates as steps complete.
- Make **citations** clickable.

## Let people steer

- **Stop** at any time, without losing completed work.
- **Approve or edit** consequential actions inline, with the full details shown.
- **Interrupt and redirect** ("actually, only the EU customers"), which your loop handles as a new user message.
- **Undo** where the action allows it.

## Set expectations

Say what the agent can and can't do, how long tasks usually take, and that it can make mistakes. Ask for feedback (thumbs up/down, "what went wrong?") and feed it into evals.

## A typical architecture

```text
 browser ──HTTP──▶ API server ──enqueue──▶ queue ──▶ worker: agent loop ──▶ model API
    ▲                  │                               │      │
    │        run id    │                               │      └──▶ tools / MCP / sandbox
    └──── SSE / websocket: progress events, approvals ◀┘
                       │
                 database: runs, steps, traces, memory
```

- The **API server** authenticates the user, creates a run, and returns its id.
- The **worker** runs the agent with the user's scoped credentials, writing each step to the database.
- The browser subscribes to **progress events** (server-sent events are the simplest) and sends approvals back.
- **Hosted agent platforms** (module 9) can replace the queue, worker and sandbox.

## Streaming events from the loop

```python
async def run_and_stream(run_id: str, task: str):
    async with client.messages.stream(
        model="claude-opus-5-5", max_tokens=16000, tools=TOOLS, messages=messages,
    ) as stream:
        async for event in stream:
            if event.type == "text":
                await publish(run_id, {"type": "text", "delta": event.text})
            elif event.type == "content_block_start" and event.content_block.type == "tool_use":
                await publish(run_id, {"type": "tool_start", "name": event.content_block.name})
        final = await stream.get_final_message()
    ...  # run tools, publish their results, loop
```

## Deployment checklist

- [ ] API keys live in the platform's **secret store**, only on the server; never in the browser or the repository
- [ ] Per-user **rate limits and spending caps**, so one user (or one bug) can't run up a huge bill
- [ ] **Authentication** on every endpoint, and authorization checks inside tools (this user may only see their own orders)
- [ ] Long runs execute in **background workers** or a hosted platform, not inside web requests
- [ ] **Traces and logs** with retention limits and redaction
- [ ] **Evals in CI**, gradual rollout and a rollback path
- [ ] A **kill switch** to disable the agent or a specific tool instantly

```playground Turn loop events into a progress feed
events = [
    {"type": "tool_start", "name": "get_customer", "input": {"email": "jo@acme.io"}},
    {"type": "tool_end", "name": "get_customer", "ok": True},
    {"type": "tool_start", "name": "search_orders", "input": {"status": "shipped"}},
    {"type": "tool_end", "name": "search_orders", "ok": True},
    {"type": "approval", "name": "issue_refund", "input": {"order": "ord_52", "amount": 24.5}},
    {"type": "text", "delta": "Your refund of €24.50 "}, {"type": "text", "delta": "has been issued."},
]
LABELS = {"get_customer": "Looking up your account", "search_orders": "Checking your orders", "issue_refund": "Refund"}

reply = ""
for e in events:
    if e["type"] == "tool_start":
        print(f"⏳ {LABELS[e['name']]}…")
    elif e["type"] == "tool_end":
        print(f"{'✅' if e['ok'] else '⚠️'} {LABELS[e['name']]}")
    elif e["type"] == "approval":
        print(f"🙋 Approve {LABELS[e['name']].lower()} of €{e['input']['amount']:.2f} on {e['input']['order']}?  [Approve] [Edit] [Decline]")
    elif e["type"] == "text":
        reply += e["delta"]
print("💬", reply)
```

```quiz
? Why stream progress events for tool calls, not just the final text?
+ Users can see what the agent is doing, trust it more, and stop or redirect it early
- It reduces token usage
- Models require it
> Visible work is steerable work.

? Where should the API key for the model provider live in a web app?
+ In the server's secret store; the browser talks to your server, never directly to the provider with your key
- In the front-end code, obfuscated
- In local storage
> Anything in the browser is public.

? An agent run takes several minutes. Where should it execute?
+ In a background worker (or a hosted agent platform), with progress streamed to the browser
- Inside the HTTP request handler
- In the user's browser tab
> Web requests time out; workers don't have to.
```
