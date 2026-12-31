---
title: API Penetration Test
difficulty: Advanced
time: 8–12 hours
summary: Run a structured assessment of a deliberately vulnerable REST and GraphQL API against the OWASP API Top 10, then report and fix what you find.
---

## Part 1: Targets

Pick **one** deliberately vulnerable API (all free, run locally with Docker):

- **[crAPI](https://github.com/OWASP/crAPI)** (Completely Ridiculous API), OWASP's API-focused target: a car-service app with a REST API, a mobile-style front end and a mail server
- **[VAmPI](https://github.com/erev0s/VAmPI)**, a small vulnerable REST API, quick to set up
- **[DVGA](https://github.com/dolevf/Damn-Vulnerable-GraphQL-Application)** (Damn Vulnerable GraphQL Application), for GraphQL

## Part 2: Assess

- [ ] **Map:** an endpoint inventory from docs, the proxy history and the front-end code, imported into Burp, Postman or Bruno
- [ ] **Test** every endpoint against API1–API10, using two user accounts and, if possible, an admin
- [ ] Find and exploit at least **one bug in each** of: BOLA, broken authentication, excessive data exposure or mass assignment, resource consumption, function-level authorization
- [ ] For GraphQL (DVGA, or crAPI if you add it): introspection, a batching attack, a deep-query DoS (on your local instance only), and an authorization bypass through a nested path
- [ ] Rate-limit bypass: find one, or document why each of the bypasses from the lesson failed

## Part 3: Report

- [ ] An executive summary (one paragraph a non-technical manager can act on)
- [ ] A table of findings with severity (CVSS 4.0 vector and score)
- [ ] Each finding with: description, affected endpoint, steps to reproduce (exact requests), impact, and a recommended fix with a code or configuration example
- [ ] A "positive observations" section: what the API does well

## Part 4: Fix (VAmPI or your own API)

- [ ] Fix at least three findings in the code, and show the original exploit failing afterwards
- [ ] Add a generated API test suite (from the OpenAPI spec, with a tool like Schemathesis) to catch regressions

## Stretch goals

- [ ] Decompile the crAPI mobile APK (or any lab APK) with `jadx` and find an endpoint the web front end doesn't use
- [ ] Add query cost analysis to a GraphQL server of your own with `graphql-cost-analysis` or a depth limit with `graphql-depth-limit`
