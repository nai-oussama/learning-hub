---
title: Client-Side & Supply-Chain Review
difficulty: Advanced
time: 6–10 hours
summary: Exploit clickjacking, open redirect, postMessage and prototype pollution bugs in a small single-page app, then audit and lock down its dependencies, third-party scripts and CI pipeline.
---

## Part 1: Practice

- [ ] PortSwigger: **Clickjacking** "Basic clickjacking with CSRF token protection"
- [ ] PortSwigger: **DOM-based vulnerabilities** "DOM XSS using web messages" and "DOM XSS using web messages and a JavaScript URL"
- [ ] PortSwigger: **Prototype pollution** "Client-side prototype pollution via browser APIs" (use DOM Invader in Burp's browser)
- [ ] Juice Shop: **Allowlist Bypass** (★★★★, an open redirect)

## Part 2: Attack a small SPA

Build a single-page app (plain JS or React) with:

- A settings page with a "Delete account" button and no framing protection
- A login page with `?next=` that redirects with `location = next` after a fake login
- A `message` listener that renders `e.data.html` for an "announcements" widget, with no origin check
- A `?prefs=` URL parameter parsed with a naive deep merge into a config object, and a feature that does `el.innerHTML = config.bannerHtml || ''`

Then show, with a proof-of-concept page served from another port:

- [ ] A clickjacking attack that deletes the account
- [ ] An open redirect to an outside site, and then `javascript:` execution through it
- [ ] XSS through the message listener
- [ ] XSS through prototype pollution of `bannerHtml` via the URL

Fix each one, and re-run the PoCs.

## Part 3: Supply-chain audit

Pick a real project of your own (or an earlier project from this program):

- [ ] `npm audit` (or `pip-audit`): triage every high or critical finding as fix, not reachable, or accepted with a reason
- [ ] Count direct and transitive dependencies; remove at least one you don't need
- [ ] List every dependency with an install script; set `ignore-scripts=true` and allow only what's required
- [ ] Add SRI to every external `<script>` and `<link>`, or self-host them
- [ ] Pin every GitHub Action to a commit SHA and set minimal `permissions:`
- [ ] Enable Dependabot (or Renovate) security updates
- [ ] Generate an SBOM (`npm sbom --sbom-format cyclonedx` or `syft`)

## Stretch goals

- [ ] Set up a fake private package and demonstrate dependency confusion against a local registry (Verdaccio), then fix it with a scope and registry mapping
- [ ] Add a CSP to your SPA that would have blocked at least two of the Part 2 exploits even before the fixes
