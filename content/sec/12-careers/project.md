---
title: Capstone: Full Web Application Assessment
difficulty: Advanced
time: 15–25 hours
summary: Perform a complete, professional assessment of a vulnerable web application from recon to report, fix the most serious findings in your own copy, and publish a write-up.
---

This is your final project: a complete engagement, end to end, the way a professional would run it.

## Choose a target

Run **one** of these locally (or a combination your instructor or mentor agrees to):

- **OWASP Juice Shop** at its hardest: aim for 60+ challenges, including at least five rated ★★★★ or above
- **crAPI** for an API-heavy assessment
- A deliberately vulnerable app you **didn't** write (e.g. **DVWA** at *High* plus **bWAPP**, or **WebGoat**)
- Or, with written permission from its owner, a real application you have legitimate authorization to test

## The engagement

### 1. Rules of engagement
- [ ] A one-page scope document: target, in-scope URLs, out-of-scope items, test accounts, dates, allowed techniques

### 2. Recon and mapping
- [ ] Technology fingerprint, endpoint inventory, roles and their permissions, a data flow diagram with trust boundaries
- [ ] A threat model (STRIDE) that drives your test plan

### 3. Testing
- [ ] Cover the OWASP Top 10 and, for APIs, the API Top 10, following the relevant OWASP WSTG tests
- [ ] Keep a dated testing log in your notes: what you tried, what happened
- [ ] At least one **chained** finding (two or more bugs combined into greater impact)

### 4. Report
- [ ] Executive summary for a non-technical reader
- [ ] Scope and methodology
- [ ] Findings sorted by severity, each with CVSS 4.0, steps to reproduce, evidence, impact and a recommended fix
- [ ] Positive observations
- [ ] An appendix of tools used

### 5. Fix
- [ ] For an open-source target, fix the **three** most severe findings in your own fork (or for Juice Shop, explain the code fix referencing its source), with a test proving each fix

### 6. Share
- [ ] Publish a sanitized write-up on a blog or GitHub: what you tested, what you found, and what you learned. (For Juice Shop, don't spoil challenge solutions others are working on: focus on methodology and one or two highlights.)

## Stretch goals

- [ ] Present your findings in 15 minutes to a friend or colleague, as you would to a client
- [ ] Earn the PortSwigger BSCP or submit your first real bug bounty report
