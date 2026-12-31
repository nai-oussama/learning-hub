---
title: Writing Reports People Act On
minutes: 20
---

A vulnerability nobody understands doesn't get fixed. Whether it's a bug bounty submission, a pentest deliverable or an internal ticket, the report **is** the product. Good reports get triaged faster, rated higher, paid better, and fixed sooner.

## The anatomy of a finding

```markdown
## IDOR in invoice download exposes all customers' invoices

**Severity:** High (CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:H/VI:N/VA:N/SC:N/SI:N/SA:N — 7.1)
**Affected:** GET https://shop.example.com/api/invoices/{id}/pdf

### Summary
Any logged-in customer can download any other customer's invoice PDF by changing the
numeric invoice id. Invoices contain full name, postal address, email, phone and order
contents. Ids are sequential, so every invoice can be retrieved.

### Steps to reproduce
1. Create two accounts, A (attacker@…) and B (victim@…), and place one order with B.
2. Log in as B and note the invoice id in the download link (e.g. 104211).
3. Log in as A and send:

   GET /api/invoices/104211/pdf HTTP/2
   Host: shop.example.com
   Cookie: session=<A's session>

4. The response is B's invoice PDF (attached: invoice-b-redacted.pdf).

### Impact
An attacker can collect personal data for every customer (approximately 104,000
invoices, based on the id range), enabling targeted phishing and fraud. This is a
reportable personal data breach in many jurisdictions.

### Recommendation
Scope the lookup to the session's user (`WHERE id = ? AND customer_id = ?`) and
return 404 for invoices that don't belong to the caller. Consider random,
non-sequential ids as defense in depth. Add a regression test for cross-account access.

### Notes
Only my own two test accounts were accessed. No other customers' data was viewed or stored.
```

## What makes it work

- **A title that says the bug, the place and the impact.** "IDOR in invoice download exposes all customers' invoices" beats "Security issue in API".
- **Reproduction steps a tired engineer can follow at 2 am.** Exact requests (copy them from your proxy), exact accounts, numbered steps, nothing assumed. If it needs a special setting or race, say so.
- **Impact in business terms.** Not "IDOR exists" but "any customer can read every other customer's address." Who's affected, how many, what can the attacker do next?
- **Honest severity.** Use CVSS (or the program's own scale) and justify it. Overstating severity erodes trust; reviewers notice.
- **A concrete fix.** Engineers love a report that tells them exactly what to change, with a snippet.
- **Evidence.** Screenshots, a short video for complex flows, redacted response excerpts. Redact any real personal data.
- **A statement of what you accessed.** Especially when the bug exposes data.

## Severity with CVSS

The **Common Vulnerability Scoring System** rates a vulnerability from 0 to 10 based on how it's exploited and what it affects. Version 4.0 asks about:

- **Attack vector** (network, adjacent, local, physical) and **complexity**
- **Privileges required** (none, low, high) and **user interaction** (none, passive, active)
- **Impact** on confidentiality, integrity and availability, of the vulnerable system and of other systems

Use [FIRST's calculator](https://www.first.org/cvss/calculator/4.0). Then sanity-check against real-world impact: a "medium" XSS on the admin panel's login page may matter far more than its score suggests, and that's worth explaining.

## Chaining

Some bugs only matter in combination, and the report should show the chain: *a self-XSS* (low) + *a CSRF on the field that holds it* (low) = **stored XSS on any victim** (high). *An open redirect* (low) + *a lax OAuth redirect_uri check* = **account takeover** (critical). Report the full chain as one finding with the combined impact, and mention each link.

## Pentest reports

A professional penetration test report adds structure for different readers:

1. **Executive summary:** one page, no jargon: what was tested, overall risk, the top three issues, and what to do first.
2. **Scope and methodology:** what was in and out of scope, dates, accounts used, approach (e.g. OWASP WSTG).
3. **Findings:** like the example above, sorted by severity.
4. **Positive observations:** what's done well (it helps the team know what to keep).
5. **Appendices:** tools, raw evidence.

```quiz
? Which title is best for a finding?
- Vulnerability found
- XSS
+ Stored XSS in product reviews runs in administrators' browsers
> Bug, location and impact, in one line.

? Why describe impact in business terms?
+ So the people who prioritize fixes understand why it matters, not just what it is
- To make the severity higher
- Because CVSS requires it
> "Any customer can read every customer's address" gets fixed faster than "IDOR exists".

? You've found two low-severity bugs that combine into an account takeover. How should you report them?
- As two separate low findings
+ As one chained finding with the combined impact, explaining each link
- Only the more serious one
> The chain is the real risk, and fixing either link usually breaks it.
```
