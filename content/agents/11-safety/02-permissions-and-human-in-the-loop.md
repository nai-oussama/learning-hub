---
title: Permissions & Human-in-the-Loop
minutes: 20
---

Agents are useful because they act. The question is which actions they may take **on their own**, which need a human's **approval**, and which are **never** allowed. Deciding that, and enforcing it in code, is how you make an agent trustworthy.

## Classify every tool

| Class | Examples | Default policy |
| --- | --- | --- |
| **Read-only** | Search, read a file, look up an order | Allow |
| **Reversible writes** | Edit a draft, create a branch, add a label | Allow, log, maybe limit |
| **Consequential** | Send an email or message, issue a refund, merge, publish, change permissions | Ask a human |
| **Destructive or irreversible** | Delete data, drop tables, wire money, force-push | Ask, with a clear summary of the consequences, or forbid |

The same tool can change class with its arguments: a €5 refund vs. a €5,000 refund; a message to the user vs. a message to all customers. Policies can look at arguments.

## Approval in the loop

In a manual loop, approval is just code between the model's tool request and its execution:

```python
NEEDS_APPROVAL = {"send_email", "issue_refund", "delete_record"}

for block in response.content:
    if block.type != "tool_use":
        continue
    if block.name in NEEDS_APPROVAL and not ask_human(block.name, block.input):
        results.append({"type": "tool_result", "tool_use_id": block.id, "is_error": True,
                        "content": "The user declined this action. Ask what they'd like instead."})
        continue
    results.append(run_tool(block))
```

A good approval request shows **exactly** what will happen: the recipient and the full message body; the amount and the account; the files to delete. "Allow send_email?" is not enough for an informed decision.

## Avoid approval fatigue

If an agent asks for approval twenty times an hour, people click "yes" without reading, and the control is worthless. Reduce prompts by:

- Allowing low-risk actions automatically
- Batching approvals ("send these 5 replies?")
- Scoped standing permissions ("you may edit files in `src/` for this session")
- Running in a sandbox where most actions are harmless, so only actions that leave the sandbox need approval

## Enforce in code, not in the prompt

"Never refund more than €100 without approval" in a prompt is a wish. The same rule in the tool's code is a guarantee:

```python
def issue_refund(order_id: str, amount: float, approved_by: str | None = None):
    order = db.get_order(order_id)
    if amount > order.total:
        raise ValueError("Refund exceeds the order total")
    if amount > 100 and approved_by is None:
        raise PermissionError("Refunds over €100 need human approval")
    ...
```

## Identity and credentials

- The agent should act **as the user** with the user's permissions (via OAuth scopes), or as a service account with narrowly scoped permissions, never as an all-powerful admin.
- Keep credentials **outside the model's context:** the tool's code injects them. The model never needs to see an API key.
- Log every action with **who** asked, **what** the agent did, and **who** approved it.

```playground A policy engine for tool calls
POLICY = {
    "search_orders":  lambda a: "allow",
    "add_note":       lambda a: "allow",
    "send_email":     lambda a: "ask" if a["to"].endswith("@acme.io") else "deny",
    "issue_refund":   lambda a: "allow" if a["amount"] <= 20 else "ask" if a["amount"] <= 500 else "deny",
    "delete_account": lambda a: "deny",
}
def decide(tool, args):
    rule = POLICY.get(tool)
    return rule(args) if rule else "deny"           # unknown tools are denied by default

calls = [("search_orders", {"customer": "cus_8Hq2"}), ("issue_refund", {"amount": 12.5}),
         ("issue_refund", {"amount": 89.0}), ("issue_refund", {"amount": 2400}),
         ("send_email", {"to": "jo@acme.io"}), ("send_email", {"to": "x@evil.example"}),
         ("delete_account", {"id": "cus_8Hq2"}), ("run_sql", {"q": "UPDATE ..."})]
for tool, args in calls:
    print(f"{decide(tool, args):6} {tool}{args}")
```

```quiz
? Where should "refunds over €100 need approval" be enforced?
+ In the refund tool's code, so it holds no matter what the model is told or tricked into
- Only in the system prompt
- In the user interface's help text
> Prompts guide behavior; code enforces rules.

? What makes an approval request useful?
+ It shows exactly what will happen, such as the full message and recipient, or the amount and account
- It's as short as possible: "Allow?"
- It appears as often as possible
> Informed decisions need specifics.

? Why is approval fatigue dangerous?
+ People who are asked too often start approving without reading, so the control stops protecting anything
- It slows down the model
- It costs tokens
> Ask rarely and meaningfully; automate the safe cases.
```
