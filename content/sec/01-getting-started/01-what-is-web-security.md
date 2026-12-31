---
title: What Web Security Is
minutes: 15
---

Every web application makes promises. *Only you can read your messages. Only the owner can delete this post. The price you pay is the price on the screen.* **Web security** is the work of making sure those promises hold, even when someone is actively trying to break them.

This program teaches you both sides. You'll learn how attackers find and exploit vulnerabilities, because you can't defend against something you don't understand. And every attack ends with the fix, because the goal is always software that can't be broken that way again.

## The CIA triad

Security people describe what they protect with three words:

| Property | The promise | When it breaks |
| --- | --- | --- |
| **Confidentiality** | Only the right people can **read** the data | A leaked database, another user's invoices visible to you |
| **Integrity** | Only the right people can **change** the data | A changed bank balance, a defaced home page, a forged order |
| **Availability** | The system **works** when people need it | A crashed server, an account locked out by an attacker |

Every vulnerability in this course breaks at least one of the three. When you find a bug, ask: *which promise does it break, and for whom?* That question is how you judge how serious it is.

## The attacker's mindset

Developers ask *"how do I make this work?"* Attackers ask *"what did the developer assume, and what happens if that's not true?"*

- The form has a `maxlength="20"`. *What if I send 20,000 characters straight to the server?*
- The URL is `/invoices/1041`. *What's at `/invoices/1040`?*
- The price is in a hidden field. *What if I change it?*
- The app shows my name on the page. *What if my name is `<script>…</script>`?*

The single most important idea in web security: **everything that comes from the client is controlled by the attacker.** URLs, headers, cookies, form fields, JSON bodies, file names, uploaded files. The browser is just one way to send a request; anyone can send any request they like with `curl` or a script.

```bash
# The browser would never let you pick a negative quantity. curl doesn't care.
curl -X POST https://shop.lab/api/cart \
  -H 'Content-Type: application/json' \
  -d '{"productId": 7, "quantity": -100}'
```

:::tip Trust boundaries
A **trust boundary** is any place where data crosses from something you don't control into something you do: the network into your server, a user's input into your SQL query, a third-party API into your page. Almost every bug in this course happens because data crossed a trust boundary without being checked.
:::

## The OWASP Top 10

[OWASP](https://owasp.org) (the Open Worldwide Application Security Project) is a nonprofit that publishes free, widely used security guidance. Its **Top 10** is the industry's list of the most critical web application risks, and you'll meet every entry in this program:

| # | Risk | Where you'll learn it |
| --- | --- | --- |
| A01 | Broken Access Control | Access Control |
| A02 | Security Misconfiguration | Secure Development |
| A03 | Software Supply Chain Failures | Client-Side Attacks |
| A04 | Cryptographic Failures | Authentication |
| A05 | Injection (including XSS) | XSS, Injection |
| A06 | Insecure Design | Threat modeling, Business logic |
| A07 | Authentication Failures | Authentication, Sessions |
| A08 | Software or Data Integrity Failures | Server-Side Attacks |
| A09 | Logging & Alerting Failures | Secure Development |
| A10 | Mishandling of Exceptional Conditions | Throughout |

The list is updated every few years and the exact order changes, but the same handful of mistakes has topped it for two decades. Learn them well and you'll recognize most real-world vulnerabilities on sight.

## What a vulnerability actually is

A **vulnerability** is a flaw an attacker can use. An **exploit** is the specific input or technique that uses it. The **impact** is what the attacker gains. A good security finding always covers all three:

```text
Vulnerability:  the /api/orders/:id endpoint doesn't check who owns the order
Exploit:        GET /api/orders/1040 while logged in as any user
Impact:         any customer can read any other customer's name, address and order history
```

You'll write findings like this in every module's lab, and in the final module you'll learn to turn them into professional reports.

## How this program works

- **Lessons** explain one vulnerability class at a time: why it happens, how to exploit it, how to find it, and how to fix it.
- **Playgrounds** let you run attacks against small, deliberately vulnerable pages that live in a sandbox inside the lesson. Nothing leaves your browser.
- **Labs** at the end of each module use free, deliberately vulnerable applications that you run on your own computer.

:::warning Only attack what you're allowed to
Everything in this program is practiced on code you own or on applications built to be attacked. Testing a real website without permission is illegal in most countries, even if you "don't do anything" once you get in. The next lesson covers exactly where the line is.
:::

```quiz
? A bug lets any logged-in user change the shipping address on someone else's order. Which property of the CIA triad does it break?
- Confidentiality
+ Integrity
- Availability
> The attacker can change data they shouldn't be able to change. That's integrity.

? A form field has maxlength="10" in its HTML. Can the server rely on the value being at most 10 characters?
- Yes, the browser enforces it
+ No, anyone can send any value with curl or a script
> Client-side checks are for user experience. Only checks on the server count for security.

? What's the difference between a vulnerability and an exploit?
+ The vulnerability is the flaw; the exploit is the specific input or technique that uses it
- They mean the same thing
- An exploit is a vulnerability that has been fixed
> One flaw can often be exploited in several ways.
```
