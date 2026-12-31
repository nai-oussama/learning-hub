---
title: Injection Lab
difficulty: Intermediate
time: 6–8 hours
summary: Exploit SQL, NoSQL, command and template injection in Juice Shop, DVWA and a small Flask app, then fix the Flask app and prove every fix with an automated test.
---

## Part 1: Exploit

Solve and write up (vulnerability / exploit / impact):

- [ ] Juice Shop **Login Admin** (★★): SQL injection in the login form
- [ ] Juice Shop **Login Jim** and **Login Bender** (★★, ★★★)
- [ ] Juice Shop **Database Schema** (★★★): UNION SQLi in the product search, extracting the schema
- [ ] Juice Shop **User Credentials** (★★★★): dump every user's email and password hash
- [ ] DVWA *SQL Injection (Blind)* at **Medium**, by hand, then with sqlmap
- [ ] DVWA *Command Injection* at **High**

## Part 2: The vulnerable Flask app

```python
# app.py — deliberately insecure. Do not deploy.   pip install flask
import sqlite3, subprocess
from flask import Flask, request, render_template_string

app = Flask(__name__)
db = sqlite3.connect(':memory:', check_same_thread=False)
db.executescript("""
  CREATE TABLE notes (id INTEGER PRIMARY KEY, owner TEXT, body TEXT);
  CREATE TABLE secrets (flag TEXT);
  INSERT INTO notes (owner, body) VALUES ('ana', 'buy milk'), ('ben', 'call mum');
  INSERT INTO secrets VALUES ('FLAG{union_all_the_things}');
""")

@app.get('/notes')
def notes():
    owner = request.args.get('owner', 'ana')
    sort = request.args.get('sort', 'id')
    rows = db.execute(f"SELECT id, body FROM notes WHERE owner = '{owner}' ORDER BY {sort}").fetchall()
    return {'notes': rows}

@app.get('/lookup')
def lookup():
    return subprocess.run(f"nslookup {request.args['host']}", shell=True, capture_output=True, text=True).stdout

@app.get('/card')
def card():
    return render_template_string("<h1>Thanks, " + request.args.get('name', 'friend') + "!</h1>")

app.run(host='127.0.0.1', port=5001)
```

- [ ] Read the flag from `secrets` through `/notes` with a UNION
- [ ] Find a **second**, different injection in `/notes` (hint: the sort)
- [ ] Run `id` through `/lookup`, and then prove it **blind** with a time delay
- [ ] Get `/card` to print `49`, then to run `id`

## Part 3: Fix and test

- [ ] Parameterized query for `owner`; an allowlist for `sort`
- [ ] `/lookup` uses an argument list without a shell, validates the hostname, and has a timeout (or better, uses `socket.getaddrinfo`)
- [ ] `/card` uses a fixed template with `{{ name }}`
- [ ] A `pytest` file with one test per exploit from Part 2 that **asserts the exploit fails** (for example, the flag never appears in any response)
- [ ] All tests pass

## Stretch goals

- [ ] Write your own blind SQLi extraction script (Python `requests`, binary search) and use it on DVWA's blind page
- [ ] Add a MongoDB-backed `/login` with the `$ne` bug, exploit it, then fix it with schema validation
