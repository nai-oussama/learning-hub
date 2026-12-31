---
title: Bug Bounties & Responsible Disclosure
minutes: 20
---

Bug bounty programs pay independent researchers to find and report vulnerabilities, within published rules. They're the most direct way to practice on real, modern applications legally, and for some people a career in themselves.

## How bug bounties work

1. A company publishes a program on a platform (HackerOne, Bugcrowd, Intigriti, YesWeHack) or on its own site.
2. The **policy** defines the scope, the rules, and the rewards for each severity.
3. You test, within the rules, and submit a **report**.
4. The platform's triage team or the company reproduces it, rates it, and the company fixes it and pays a **bounty** (or thanks you, on a vulnerability disclosure program without rewards).
5. Often the report can later be **disclosed** publicly, with the company's agreement.

## Reading a policy

Before you send a single request, read the whole policy and write down:

- **Scope:** the exact assets. `*.example.com` includes `api.example.com`, but not `example.net`, and listed exclusions (`blog.example.com`, third-party services) override wildcards.
- **Out-of-scope vulnerability types:** most programs exclude things like missing headers without impact, self-XSS, logout CSRF, rate limits on non-sensitive forms, clickjacking on pages without actions, and reports from automated scanners alone.
- **Testing rules:** often "use only your own accounts", "no denial of service", "no social engineering", "no more than N requests per second", "add the header `X-Bug-Bounty: yourhandle`".
- **Safe harbor:** the promise that good-faith research within the rules won't be pursued legally.

:::warning Rules you can't break
Stay in scope. Use your own test accounts. Never access, keep or share real users' data beyond the minimum needed to prove the bug, and stop as soon as you've proven it. Never run denial-of-service tests. Never threaten, pressure or demand payment for a bug ("pay me or I publish" is extortion, not disclosure). Breaking these rules can end with your account banned at best and a criminal case at worst.
:::

## Choosing targets as a beginner

- Start with programs that are **new** (launched recently) or have **wide scope** (wildcard domains): less-picked-over ground.
- Choose an application you can understand deeply. Logic flaws and access-control bugs in a complex app pay far better than the duplicates everyone finds with the same scanner.
- **Go deep, not wide.** Spending a month on one program beats a day each on thirty.
- Expect **duplicates** (someone else reported it first) and **informatives** (not a security issue) early on. Everybody gets them.

## Recon, briefly

Experienced hunters spend much of their time on reconnaissance:

- Subdomain discovery from certificate transparency logs (`crt.sh`), passive DNS, and tools like `subfinder` and `amass`
- Finding live hosts and technologies with `httpx`
- Collecting URLs from the Wayback Machine (`waybackurls`, `gau`) and JavaScript files for hidden endpoints and parameters
- Content discovery with `ffuf` and good wordlists (SecLists)

Recon finds the forgotten staging server and the old API version. But the bug is found by understanding the app, with the skills from the rest of this program.

## Coordinated disclosure outside bounty programs

Not every organization has a program. If you find something by accident:

1. Look for `/.well-known/security.txt`, a "security" or "responsible disclosure" page, or a `security@` address.
2. Send a clear, polite report with the minimum detail needed to reproduce, and no data beyond what proves it.
3. Agree on a timeline: 90 days from report to public disclosure is a widely used default (Google Project Zero's policy), extended if a fix is in progress.
4. If you get no answer, organizations like your national CERT can help coordinate.

## Getting credit: CVEs

When you find a vulnerability in software that other people install (an open-source library, a CMS plugin, a router's firmware), it can get a **CVE** identifier, the global catalog of public vulnerabilities. Report it to the maintainers (GitHub's private vulnerability reporting makes this easy), help them fix it, and request a CVE through GitHub, the vendor, or MITRE. CVEs are a respected line on a security CV.

```quiz
? A program's scope is *.example.com, but the policy lists shop.example.com as out of scope. Can you test shop.example.com?
- Yes, the wildcard covers it
+ No, explicit exclusions override the wildcard
- Only with automated tools
> Read the whole policy; exclusions are as binding as the scope.

? You find an IDOR that exposes customer addresses. How much data should you access to prove it?
+ As little as possible, ideally only your own second test account's data
- A sample of 100 records to show the scale
- The whole table, so the company knows what leaked
> Prove the bug, then stop. Explaining that ids are sequential conveys the scale.

? A company doesn't respond to your report. Which action is appropriate?
- Publish the full exploit immediately
- Ask for money to keep quiet
+ Follow up, then involve a coordinator such as a national CERT, and disclose responsibly after a reasonable deadline
> Coordinated disclosure balances users' safety with the public's right to know.
```
