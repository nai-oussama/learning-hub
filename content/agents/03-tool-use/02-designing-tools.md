---
title: Designing Tools Models Can Use
minutes: 25
---

An agent is only as good as its tools. A model working with vague, overlapping or noisy tools makes the same mistakes a new hire would with a badly documented internal API. Think of tool design as **API design for a very fast, very literal colleague** who reads every word of your docs and nothing else.

## Write the description like documentation

The description is the most important part of a tool. Say what it does, when to use it (and when not to), what the inputs mean, and what comes back:

```python
{
    "name": "search_orders",
    "description": (
        "Search a customer's orders. Use this when the user asks about an order's status, "
        "contents, delivery or refund. Don't use it to look up products; use search_products. "
        "Returns up to `limit` orders, newest first, each with id, date, status, total and items. "
        "If the customer has no matching orders, returns an empty list."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "customer_id": {"type": "string", "description": "From get_customer, e.g. 'cus_8Hq2'"},
            "status": {"type": "string", "enum": ["any", "processing", "shipped", "delivered", "refunded"]},
            "limit": {"type": "integer", "minimum": 1, "maximum": 20, "description": "Default 5"},
        },
        "required": ["customer_id"],
    },
}
```

## Principles

**1. Fewer, more capable tools beat many tiny ones.** If the model always calls `list_users`, then `get_user`, then `get_user_orders`, give it one `get_customer_summary`. Each extra call costs a round trip, tokens and a chance to go wrong.

**2. Match how a person would think about the task, not how your database is shaped.** `schedule_meeting(attendees, duration, window)` beats `list_calendars` + `get_free_busy` + `create_event`.

**3. Make names and parameters unambiguous.** `user_id` beats `user`; `start_date (YYYY-MM-DD)` beats `date`. Namespace related tools (`github_search_issues`, `jira_search_issues`) so the model doesn't confuse them.

**4. Return what the model needs, in a form it can use.** Not raw database rows with 40 columns and internal ids, but meaningful fields. Prefer readable names over opaque identifiers, and include ids only when another tool needs them.

**5. Keep results small.** A tool that returns 50,000 tokens of logs fills the context and buries what matters. Paginate, filter, truncate with a note ("showing 20 of 1,340 results; refine with `query`"), or summarize.

**6. Make errors helpful.** An error is a chance to steer: `"No customer with id 'cus_8Hq'. Customer ids look like 'cus_' plus 4 characters; use get_customer with an email to find it."` beats `"404"`.

**7. Make dangerous tools easy to gate.** A dedicated `send_email(to, subject, body)` tool lets your code ask a human for approval; a general `run_shell(command)` that might send email doesn't. You'll use this in module 11.

## A general tool vs. dedicated tools

Giving an agent one very general tool (a shell, or code execution) offers huge flexibility: it can do almost anything. Dedicated tools give *your code* more control: typed arguments you can validate, log, render in a UI, approve, or run in parallel safely. A common, effective design is both: a general tool for breadth, plus dedicated tools for the actions you need to control.

## Test tools with the model, not just with unit tests

Run the agent on realistic tasks and read the transcripts. Look for: the wrong tool chosen, missing or malformed arguments, repeated calls that suggest the result wasn't clear, and giant results. Then fix the description, the parameters, or the output. Small wording changes in a description often fix large behavior problems.

```playground Shrink a noisy tool result
import json

raw_rows = [
    {"id": i, "order_uuid": f"7f3a9c{i:04d}-bd2e-4c1a", "cust_fk": 8812, "st": s, "ts": 1767000000 + i * 86400,
     "amt_cents": 4999 + i * 100, "sku_list": "A1|B7", "wh_code": "LIS-2", "internal_flags": 0b1010, "notes": None}
    for i, s in enumerate(["DLV", "SHP", "PRC", "RFD", "DLV", "DLV", "SHP", "DLV"])
]
STATUS = {"DLV": "delivered", "SHP": "shipped", "PRC": "processing", "RFD": "refunded"}

def for_the_model(rows, limit=5):
    from datetime import datetime, timezone
    newest = sorted(rows, key=lambda r: r["ts"], reverse=True)
    out = [{"order_id": f"ord_{r['id']}", "status": STATUS[r["st"]],
            "date": datetime.fromtimestamp(r["ts"], timezone.utc).strftime("%Y-%m-%d"),
            "total": f"€{r['amt_cents'] / 100:.2f}"} for r in newest[:limit]]
    note = f"Showing {min(limit, len(rows))} of {len(rows)} orders, newest first. Pass status= to filter."
    return {"orders": out, "note": note}

before, after = json.dumps(raw_rows), json.dumps(for_the_model(raw_rows))
print(f"raw rows:     ~{len(before) // 4} tokens")
print(f"model-ready:  ~{len(after) // 4} tokens\n")
print(json.dumps(for_the_model(raw_rows), indent=2, ensure_ascii=False))
```

```quiz
? An agent always calls list_users, then get_user, then get_user_orders. What's a better design?
+ One tool, such as get_customer_summary, that returns what the task needs in a single call
- Add a fourth tool
- Tell the model to call them faster
> Fewer, task-shaped tools mean fewer round trips and fewer chances to go wrong.

? A tool fails because the model passed a malformed id. What should the tool return?
- "Error 400"
+ An error that explains what went wrong and how to fix it, such as the expected id format and which tool finds it
- Nothing; just crash
> Error messages are instructions to the model. Make them useful.

? Why give an agent a dedicated send_email tool even if it already has a shell?
+ Your code gets a typed, specific action it can validate, log and ask a human to approve
- Shells can't send email
- It's faster
> Dedicated tools are where you put control over sensitive actions.
```
