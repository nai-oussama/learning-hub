---
title: Ethics, Scope & the Law
minutes: 15
---

The skills in this program are the same ones criminals use. The only difference between a security professional and an attacker is **permission**. This lesson is short, but it's the most important one in the program.

## The one rule

> **Never test a system you don't own or don't have explicit, written permission to test.**

"I was just looking," "I didn't change anything," "I was going to report it" and "it was publicly accessible" are not defenses. Laws such as the US Computer Fraud and Abuse Act, the UK Computer Misuse Act, and their equivalents in nearly every country make **unauthorized access** a crime in itself, whatever your intent.

:::warning Things that count as unauthorized testing
- Typing `' OR 1=1--` into a real website's login form "to see what happens"
- Changing the ID in a URL to view someone else's account
- Running a vulnerability scanner against a company's website
- Using credentials you found in a leak, even once, even to "check if they work"
:::

## Where you *can* practice

There's no shortage of legal targets, and they're better for learning than real sites anyway, because they're built to teach:

| Where | What it is |
| --- | --- |
| **The playgrounds in this program** | Tiny vulnerable pages that run in a sandbox in your browser |
| **[OWASP Juice Shop](https://owasp.org/www-project-juice-shop/)** | A modern, deliberately insecure online shop with 100+ challenges. You'll run it locally in the next lesson |
| **[DVWA](https://github.com/digininja/DVWA)** | The Damn Vulnerable Web Application: classic PHP vulnerabilities at adjustable difficulty |
| **[PortSwigger Web Security Academy](https://portswigger.net/web-security)** | Free online labs, hosted for you to attack, by the makers of Burp Suite |
| **CTFs** (capture the flag competitions) | Timed hacking challenges, on sites like [picoCTF](https://picoctf.org) and [CTFtime](https://ctftime.org) |
| **Bug bounty programs** | Real companies that invite testing **within a published scope**, on platforms like HackerOne and Bugcrowd |
| **Your own apps** | Anything you wrote and host yourself (but not the platform it runs on) |

## Scope and rules of engagement

Professional security testing (a **penetration test**, or pentest) always starts with a written agreement. Even bug bounty programs publish theirs. Read them before you touch anything:

- **In scope:** exactly which domains, apps and IP addresses you may test. `app.example.com` in scope does **not** mean `admin.example.com` is.
- **Out of scope:** what you must not touch. Often third-party services, physical offices, and staff (no phishing).
- **Forbidden techniques:** usually denial of service, social engineering, and anything that changes or deletes other people's data.
- **Data handling:** what to do if you see personal data. The answer is almost always: stop, don't download it, and report it.
- **Safe harbor:** the organization's promise not to take legal action if you follow the rules.

## Doing the least harm

Even with permission, a good tester proves impact with the **smallest possible action**:

- To show an IDOR bug, read **your own second test account's** data, not a real customer's.
- To show SQL injection, extract the database version, not the users table.
- To show you can delete files, create one of your own and delete that.
- Never keep data you didn't need, and never use access you gained to go further than the agreement allows.

## Responsible disclosure

If you stumble on a vulnerability in a real site by accident (it happens: you notice your own account page shows someone else's name), the ethical path is:

1. **Stop.** Don't explore further to "confirm" it.
2. Look for a `security.txt` file (at `/.well-known/security.txt`), a bug bounty page, or a security contact.
3. Report what you saw, clearly and privately, without demands.
4. Give them reasonable time to fix it (90 days is a common default) before talking about it publicly.

You'll practice writing those reports in the final module.

:::exercise Read a real policy
Open the [HackerOne directory](https://hackerone.com/directory/programs) or [Bugcrowd's programs](https://bugcrowd.com/engagements), pick any public program and read its policy. Write down: three assets in scope, two things out of scope, and whether denial-of-service testing is allowed.
:::

```quiz
? You notice a website's search box might be vulnerable to SQL injection. You don't have permission. What should you do?
- Try one quick payload to confirm it, then report it
+ Don't test it; report what you noticed through their security contact if you think it's worth raising
- Run an automated scanner so your report is more complete
> Testing without permission is unauthorized access, even a single payload.

? A bug bounty program lists *.example.com in scope and "third-party services" out of scope. The help desk at example.zendesk.com is vulnerable. Can you test it?
- Yes, it's used by example.com
+ No, it's a third-party service and not under *.example.com
> Scope is literal. When in doubt, ask the program first.

? You've confirmed an IDOR bug in an authorized test. What's the best way to show its impact?
+ Read data from a second test account you created
- Download a sample of real customer records
- Change a real customer's email to prove you can
> Prove impact with the smallest action, using your own test data.
```
