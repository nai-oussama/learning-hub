---
title: Code Execution & Sandboxes
minutes: 25
---

The most powerful tool you can give an agent is the ability to **write and run code**. With it, an agent can do exact math, analyze a spreadsheet, transform files, call APIs, make charts and test its own work, all without you writing a tool for each. It's also the most dangerous tool, because code can do anything the machine running it can. The answer is a **sandbox**.

## Why code is such a good tool

- **Precision:** models are unreliable at arithmetic and data crunching; Python isn't.
- **Generality:** one tool covers thousands of tasks.
- **Composability:** instead of ten tool calls (each a round trip through the model, each result in the context), the model can write one script that does all ten steps and returns only the answer. This is sometimes called **programmatic tool calling**, and it saves a lot of tokens and time on data-heavy work.
- **Verification:** the agent can test its own output.

## Option 1: Provider-hosted code execution

Several model APIs run code for you in their own isolated containers. Anthropic's **code execution tool** gives the model a sandbox with Python, common data libraries and a shell, with no internet access:

```python
response = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=16000,
    tools=[{"type": "code_execution_20260521", "name": "code_execution"}],
    messages=[{"role": "user", "content":
        "Simulate 100,000 rolls of two dice and tell me how often the sum is 7, compared with theory."}],
)
```

Nothing to host: the model writes code, the provider runs it, and results flow back within the same request. You can also upload files for it to work on.

## Option 2: Your own sandbox

When the code needs your data, your network or your dependencies, run it yourself, but **never** with `exec()` in your own server process. Options, from lighter to stronger isolation:

| Option | Isolation | Notes |
| --- | --- | --- |
| A subprocess with limits | Weak | Fine only for trusted code on your own machine |
| A **container** (Docker) | Good | No network, read-only filesystem except a work dir, CPU/memory/time limits, non-root user |
| A **microVM** (Firecracker-based services) | Strong | Separate kernel; what hosted sandbox services use |
| A managed sandbox service | Strong | E2B, Modal, Daytona, Vercel Sandbox, cloud providers' equivalents |
| WebAssembly (Pyodide) | Strong, limited | What runs this page's playgrounds: safe, but limited libraries and no real OS |

A minimal Docker-based runner:

```python
import subprocess, tempfile, pathlib

def run_python(code: str, timeout: int = 30) -> str:
    with tempfile.TemporaryDirectory() as work:
        pathlib.Path(work, "main.py").write_text(code)
        proc = subprocess.run(
            ["docker", "run", "--rm",
             "--network", "none",                   # no internet
             "--memory", "512m", "--cpus", "1",      # resource limits
             "--read-only", "--tmpfs", "/tmp",       # nothing writable except /tmp and the work dir
             "--user", "1000:1000",                  # not root
             "-v", f"{work}:/work", "-w", "/work",
             "python:3.12-slim", "python", "main.py"],
            capture_output=True, text=True, timeout=timeout,
        )
    out = (proc.stdout + proc.stderr)[-8000:]       # keep results small for the context
    return out or "(no output)"
```

## Sandbox rules

1. **Assume the code is hostile.** The model may be tricked by a prompt injection into writing code that steals secrets or attacks your network.
2. **No secrets inside.** Don't mount your home directory, cloud credentials or `.env` files. If the code must call an API, proxy the call outside the sandbox and inject credentials there.
3. **No network by default.** Open specific hosts only when the task needs them.
4. **Limit everything:** time, memory, CPU, disk, number of processes.
5. **Throw it away.** A fresh sandbox per task (or per user) means nothing leaks between them.
6. **Return little.** Truncate output; let the agent write big results to files and summarize them.

```playground Programmatic tool calling saves round trips
import json, random

random.seed(7)
ORDERS = [{"id": i, "region": random.choice(["north", "south", "east"]), "total": round(random.uniform(10, 500), 2)}
          for i in range(1, 201)]

# Approach A: one tool call per order (each result goes through the model's context)
def get_order(order_id): return ORDERS[order_id - 1]
tokens_a = sum(len(json.dumps(get_order(i))) // 4 + 40 for i in range(1, 201))   # +40 per round trip overhead
print(f"A) 200 tool calls → ~{tokens_a:,} tokens through the context, 200 model turns")

# Approach B: the model writes one script that calls the tools in code and returns only the answer
script_result = {}
for o in (get_order(i) for i in range(1, 201)):
    script_result[o["region"]] = round(script_result.get(o["region"], 0) + o["total"], 2)
tokens_b = len(json.dumps(script_result)) // 4 + 150                           # the script + its small result
print(f"B) 1 code run        → ~{tokens_b:,} tokens, 1 model turn")
print("   result:", script_result)
```

```quiz
? Why is code execution such a general-purpose agent tool?
+ One tool lets the model do precise computation, transform data, call libraries and check its own work, instead of needing a dedicated tool for each task
- Models can't produce text without it
- It's always cheaper than other tools
> Generality is its strength, and also why it must be sandboxed.

? What's wrong with running model-written code with exec() inside your web server?
+ It runs with your server's permissions, secrets and network, so a mistake or prompt injection can do real damage
- It's too slow
- Python doesn't allow it
> Model-written code is untrusted code. Isolate it.

? Which is a sandbox rule?
- Mount your home folder so the agent can find files
+ No network and no secrets by default, with time and resource limits
- Reuse one sandbox for all users to save money
> Fresh, locked-down, disposable environments.
```
