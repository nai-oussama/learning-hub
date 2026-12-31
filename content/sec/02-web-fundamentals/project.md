---
title: Recon & Misconfiguration Hunt
difficulty: Beginner
time: 3–5 hours
summary: Map a target's attack surface, then find and fix the misconfigurations in a small Express API: leaky headers, weak cookies, a broken CORS policy and a bypassable filter.
---

Real engagements start with reconnaissance and almost always turn up misconfigurations before any "real" exploit. In this lab you'll do both: recon on Juice Shop, then audit and fix a small API you run yourself.

## Part 1: Recon on Juice Shop

- [ ] List every response header that reveals software or versions
- [ ] Check the session token: where is it stored, and what flags or protections does it have?
- [ ] Find `robots.txt` and anything it points to
- [ ] Use `ffuf` or `gobuster` with a small wordlist (for example SecLists' `common.txt`) against `http://localhost:3000/FUZZ` and note any interesting paths
- [ ] Send `OPTIONS` and `Origin: https://evil.example` requests to `/rest/user/whoami` and describe the CORS policy

## Part 2: Audit a vulnerable API

Create a folder with this server (`npm init -y && npm i express cookie-parser`) and run it with `node server.js`:

```js
// server.js — deliberately insecure. Do not deploy.
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('node:path');
const app = express();
app.use(express.json());
app.use(cookieParser());

const sessions = {};
let next = 1000;

app.use((req, res, nextFn) => {
  res.set('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.set('Access-Control-Allow-Credentials', 'true');
  nextFn();
});

app.post('/login', (req, res) => {
  const sid = String(next++);
  sessions[sid] = { user: req.body.user };
  res.cookie('sid', sid);
  res.json({ ok: true });
});

app.get('/me', (req, res) => {
  const s = sessions[req.cookies.sid];
  if (!s) return res.status(401).json({ error: 'login first' });
  res.json(s);
});

app.get('/files', (req, res) => {
  if (req.query.name.includes('../')) return res.status(400).send('blocked');
  res.sendFile(path.join(__dirname, 'public', decodeURIComponent(req.query.name)));
});

app.use((err, req, res, nextFn) => res.status(500).send(err.stack));
app.listen(4000, '127.0.0.1');
```

Find and write up, in the vulnerability / exploit / impact format from lesson 1:

- [ ] The session id problem (log in twice and compare)
- [ ] The missing cookie flags
- [ ] The CORS misconfiguration (prove it with `curl -H 'Origin: https://evil.example'`)
- [ ] The filter bypass on `/files` (hint: what does Express already do to `req.query`, and what does the code do again?)
- [ ] The information leak in the error handler, and the one Express adds by default
- [ ] At least one thing not listed here

## Part 3: Fix it

- [ ] Session ids from `crypto.randomBytes(32).toString('base64url')`
- [ ] Cookies set with `httpOnly`, `secure` (in production), `sameSite: 'lax'`
- [ ] CORS with an exact allowlist and `Vary: Origin`
- [ ] `/files` takes only names matching an allowlist pattern, and checks the resolved path stays inside `public/`
- [ ] Generic error responses, `app.disable('x-powered-by')`
- [ ] Each exploit from Part 2 re-run, now failing, with the output saved in your notes

## Stretch goals

- [ ] Add `helmet` and explain each header it sets
- [ ] Write a small script that runs every exploit from Part 2 and exits non-zero if any still works: your first security regression test
