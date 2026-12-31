---
title: Secure Pipeline for a Real Project
difficulty: Intermediate
time: 6–8 hours
summary: Take one of your own projects and give it production-grade security hygiene: headers, secrets management, logging and alerting, and a CI pipeline with SAST, dependency and secret scanning, DAST and security regression tests.
---

Pick a project you've built (an earlier lab, or a project from another program on this site) and make it something you'd be comfortable defending.

## Headers and configuration

- [ ] A Mozilla HTTP Observatory grade of **A** or better (or securityheaders.com equivalent) on the deployed site
- [ ] A strict CSP with nonces or hashes, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'none'`, deployed first in report-only mode
- [ ] Debug mode, stack traces, `X-Powered-By` and directory listings all off in production
- [ ] A short `SECURITY.md` and a `/.well-known/security.txt` with a contact address

## Secrets

- [ ] `gitleaks detect` clean on the full history (rotate anything it ever found)
- [ ] All secrets in the platform's environment variables or a secrets manager, separate per environment
- [ ] A pre-commit hook blocking secrets, and GitHub push protection enabled

## Logging and response

- [ ] Structured logs for logins, failures, password/email/MFA changes, 403s and admin actions
- [ ] Redaction of passwords, tokens, cookies and `Authorization` headers, proven by a test
- [ ] At least two alerts (e.g. a failed-login spike, a new admin) wired to email or chat
- [ ] A one-page incident runbook: contacts, how to revoke all sessions, how to rotate each secret

## CI pipeline

- [ ] Secret scanning, dependency scanning and Semgrep on every pull request, failing on high-severity findings
- [ ] At least **two custom Semgrep rules** for bug classes you've met in this program
- [ ] At least **five security regression tests** (authorization, mass assignment, injection, rate limit, CSRF)
- [ ] A ZAP baseline scan against a preview or staging deployment, with its report saved as a build artifact
- [ ] Every action pinned to a commit SHA, with minimal `permissions:`

## Stretch goals

- [ ] Add CodeQL and compare what it finds with Semgrep
- [ ] Container and IaC scanning with Trivy, if the project uses Docker or Terraform
- [ ] A tabletop exercise with a friend: they play the attacker who has just leaked your database; you walk through the runbook
