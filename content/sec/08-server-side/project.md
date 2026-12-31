---
title: Server-Side Exploitation Lab
difficulty: Advanced
time: 8–12 hours
summary: Exploit SSRF, path traversal, file upload, XXE and deserialization bugs in a small "document service", then harden it with allowlists, a safe upload pipeline and safe parsers.
---

## Part 1: Practice

- [ ] PortSwigger: **SSRF** labs "Basic SSRF against the local server" and "SSRF with blacklist-based input filter"
- [ ] PortSwigger: **Path traversal** "simple case" and "traversal sequences stripped non-recursively"
- [ ] PortSwigger: **XXE** "Exploiting XXE using external entities to retrieve files"
- [ ] Juice Shop: **XXE Data Access** (★★★) and **Deprecated Interface** (★★)

## Part 2: The document service

Build a small service (Flask or Express) with these features, implemented naively:

- `POST /import?url=` fetches a document from a URL and stores it
- `GET /docs?name=` returns a stored document by file name
- `POST /upload` accepts an avatar image, keeps the original filename, and serves it from `/static/avatars/`
- `POST /invoice` accepts an XML invoice and echoes the customer name
- A `prefs` cookie holding a pickled (Python) or `node-serialize`d (Node) object

Run a tiny "internal admin" service on `127.0.0.1:9999` that returns a secret, to act as your SSRF target.

Exploit and write up:

- [ ] SSRF to the internal admin service, then bypass a hostname blocklist you add
- [ ] Path traversal to read the app's own source and `.env`
- [ ] An upload that executes (for Flask: an HTML/SVG file with a script, served from your origin; for PHP stacks: a web shell)
- [ ] XXE to read a local file
- [ ] Code execution through the `prefs` cookie (run `id` or write a file to `/tmp`)

## Part 3: Harden

- [ ] `/import`: hostname allowlist *or* resolve-and-check of IPs, `http`/`https` only, no redirects, size and time limits
- [ ] `/docs`: lookup by database id; stored files under random names
- [ ] `/upload`: size limit, type check by content, re-encoding with Pillow or `sharp`, random names, served with `nosniff` and from a separate origin (e.g. a second port standing in for `usercontent`)
- [ ] `/invoice`: `defusedxml` (or a parser with DTDs disabled), or switch to JSON
- [ ] `prefs`: plain JSON in a signed cookie, validated with a schema
- [ ] A test for every exploit, asserting it now fails

## Stretch goals

- [ ] Put the fetcher in its own Docker network with no route to the admin service, and show the SSRF fails even with the app-level check removed
- [ ] Generate a Java deserialization payload with `ysoserial` against PortSwigger's "Exploiting Java deserialization with Apache Commons" lab
