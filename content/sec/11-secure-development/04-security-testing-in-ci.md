---
title: Security Testing in the Development Pipeline
minutes: 20
---

Finding bugs at the end, in a pentest, is expensive: the code is written, deployed and depended on. The cheapest bug is the one caught in the pull request. "Shifting left" means building security checks into the everyday development loop, so most problems never reach production.

## The toolbox

| Technique | What it does | Examples | Finds |
| --- | --- | --- | --- |
| **SAST** (static analysis) | Reads source code for dangerous patterns | Semgrep, CodeQL, Bandit (Python), eslint-plugin-security | Injection sinks, `eval`, weak crypto, hard-coded secrets |
| **SCA** (dependency scanning) | Matches dependencies against vulnerability databases | `npm audit`, Dependabot, Snyk, OSV-Scanner | Known vulnerable libraries |
| **Secret scanning** | Looks for credentials | gitleaks, trufflehog, GitHub push protection | Keys in code and history |
| **DAST** (dynamic scanning) | Attacks the running app | OWASP ZAP baseline/full scan, Burp Scanner, Nuclei | Missing headers, reflected XSS, some injection, misconfiguration |
| **IaC scanning** | Checks infrastructure config | Checkov, tfsec, Trivy | Public buckets, open security groups |
| **Container scanning** | Checks images | Trivy, Grype | Vulnerable OS packages, running as root |
| **Security unit tests** | Your own tests for your own rules | Jest, pytest | Access-control regressions, IDOR, business rules |

## A pipeline that works

```yaml
# .github/workflows/security.yml
name: security
on: [pull_request]
permissions: { contents: read, security-events: write }
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<commit-sha>          # pinned (see the supply-chain lesson)
        with: { fetch-depth: 0 }
      - name: Secrets
        run: docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest detect --source /repo
      - name: Dependencies
        run: npm ci && npm audit --omit=dev --audit-level=high
      - name: Static analysis
        run: pipx run semgrep scan --config p/owasp-top-ten --error
      - name: Tests (including access-control tests)
        run: npm test
```

Then, against a staging deployment (nightly, or on merge), a DAST baseline scan:

```bash
docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t https://staging.example.com
```

## Writing your own rules

Generic rules find generic bugs. The most valuable checks encode **your** codebase's rules. Semgrep makes that easy:

```yaml
# .semgrep/no-raw-sql.yml
rules:
  - id: no-string-built-sql
    languages: [javascript, typescript]
    severity: ERROR
    message: Build SQL with parameters (db.query(sql, [values])), never with template strings.
    pattern-either:
      - pattern: $DB.query(`...${$X}...`, ...)
      - pattern: $DB.query("..." + $X, ...)
```

Every time you fix a bug class in this program, ask: *could a rule or a test have caught this?* If yes, add it, and that class of bug can't come back quietly.

## Security tests as regression tests

The best security test is a plain unit or integration test that proves an attack fails:

```js
// tests/access-control.test.js
test('a user cannot read another user\'s invoice', async () => {
  const ana = await login('ana'), ben = await login('ben');
  const inv = await ana.post('/api/invoices', { total: 10 });
  const res = await ben.get(`/api/invoices/${inv.id}`);
  expect(res.status).toBe(404);
});

test('profile updates ignore role', async () => {
  const ana = await login('ana');
  await ana.patch('/api/me', { name: 'Ana', role: 'admin' });
  expect((await ana.get('/api/me')).body.role).toBe('user');
});
```

You've written several of these in earlier labs. Keep them: they're the reason a refactor next year doesn't quietly reopen the bug.

## Dealing with noise

Security tools produce false positives, and teams that drown in them stop looking. To keep the signal:

- Start with a small, high-confidence rule set and **fail the build** only on those.
- Triage everything else into fix, accept (with a reason and an expiry), or false positive (suppressed **in code**, with a comment, so the decision is reviewed like any other change).
- Track the trend, not just the count.

## Code review for security

Tools miss logic bugs; reviewers catch them. When reviewing a pull request, ask:

- Does any new input reach a query, a shell, a template, a URL fetch, a file path or the DOM?
- Does every new route check authentication **and** authorization? On every method?
- Are new fields in write endpoints allowlisted? Are new fields in responses meant for this audience?
- Are new dependencies necessary and trustworthy?
- Are secrets, tokens and personal data kept out of logs, errors and the front end?

```quiz
? What's the main difference between SAST and DAST?
+ SAST reads the source code; DAST attacks the running application
- SAST is for front ends and DAST for back ends
- They're the same thing
> Each finds bugs the other misses, so mature pipelines use both.

? A bug fix for an IDOR is merged. What's the best way to stop it coming back?
- A note in the README
+ An automated test that tries the attack and asserts it fails
- A yearly pentest
> Regression tests run on every change, forever.

? A scanner reports many false positives and the team has started ignoring it. What helps most?
+ Fail builds only on a small set of high-confidence rules, and triage the rest explicitly
- Turn the scanner off
- Add more rules
> A trusted signal is more valuable than a complete but ignored one.
```
