---
title: XSS Hunt & Hardening
difficulty: Intermediate
time: 5–7 hours
summary: Find and exploit XSS in Juice Shop and in a small guestbook app, then fix the guestbook with output encoding, a sanitizer and a strict Content Security Policy.
---

## Part 1: Juice Shop

Solve these Juice Shop challenges (they're on the Score Board). For each, write the vulnerability / exploit / impact, and note the **source**, the **sink** and the **context**:

- [ ] **DOM XSS** (★): the search box
- [ ] **Bonus Payload** (★): the same sink, a different payload
- [ ] **Reflected XSS** (★★): find where a request parameter is reflected
- [ ] **API-only XSS** (★★★): stored XSS that only an API request can plant
- [ ] **CSP Bypass** (★★★★, stretch): read the policy, then find the hole

## Part 2: Break the guestbook

Create this app (`npm i express`) and run it:

```js
// guestbook.js — deliberately insecure. Do not deploy.
const express = require('express');
const app = express();
app.use(express.urlencoded({ extended: false }));
const entries = [{ name: 'Admin', site: 'https://example.com', msg: 'Welcome!' }];

app.get('/', (req, res) => {
  const q = req.query.q || '';
  const list = entries
    .filter((e) => e.msg.includes(q))
    .map((e) => `<li><a href="${e.site}">${e.name}</a>: ${e.msg}</li>`).join('');
  res.send(`<!doctype html><title>Guestbook</title>
    <h1>Guestbook</h1>
    <form><input name="q" value="${q}"><button>Search</button></form>
    <p>Showing results for ${q}</p>
    <ul>${list}</ul>
    <form method="post"><input name="name" placeholder="name"><input name="site" placeholder="website">
      <textarea name="msg"></textarea><button>Sign</button></form>
    <script>var lastSearch = '${q}';</script>`);
});
app.post('/', (req, res) => { entries.push(req.body); res.redirect('/'); });
app.listen(4001, '127.0.0.1');
```

- [ ] Find **at least five** distinct injection points (different contexts count separately)
- [ ] For each, a working payload that runs `console.log(document.domain)`, and the context it exploits
- [ ] Write one payload that would change an admin's account email if this app had such an endpoint (describe the request it would send)

## Part 3: Fix it

- [ ] Move rendering to a template engine with auto-escaping (EJS with `<%= %>`, or Nunjucks with `autoescape: true`)
- [ ] Validate `site` as an `http`/`https` URL on input, and again before rendering
- [ ] Pass `lastSearch` to the page safely (JSON in a data block or a data attribute)
- [ ] Allow **bold**, *italic* and links in messages, sanitized with `sanitize-html` or DOMPurify (with jsdom) and an explicit allowlist
- [ ] Add a strict CSP with a per-request nonce, `object-src 'none'` and `base-uri 'none'`
- [ ] Re-run every payload from Part 2 and record that each one fails

## Stretch goals

- [ ] Add `require-trusted-types-for 'script'` and a default policy, and confirm the page still works in Chrome
- [ ] Add a `report-to` endpoint that logs CSP violations, then trigger one on purpose
