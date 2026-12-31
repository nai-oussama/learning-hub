---
title: Lab Setup & Threat Model
difficulty: Beginner
time: 3–4 hours
summary: Build your hacking lab, map OWASP Juice Shop through an intercepting proxy, and write a threat model for it before you attack anything.
---

Before you attack an application, you need to understand it. In this lab you'll set up your tools, explore Juice Shop the way a professional starts every engagement, and write a threat model that will guide the rest of the program.

## Part 1: The lab

- [ ] Docker installed, and Juice Shop running on `127.0.0.1:3000`
- [ ] Burp Suite Community or ZAP installed, with its browser opening Juice Shop
- [ ] HTTPS interception working (you can see the full request and response bodies)
- [ ] A notes folder with a `juice-shop.md` file
- [ ] `curl` working from your terminal against `http://localhost:3000/rest/products/search?q=apple`

## Part 2: Map the application

Use the app like a normal customer for 30 minutes with the proxy running: browse, search, register, log in, add to basket, check out, leave a review, change your profile.

Then, from the proxy history, write down in your notes:

- [ ] Every distinct API endpoint you saw (method + path), grouped by feature
- [ ] Which endpoints need you to be logged in, and how the login is sent (cookie? header?)
- [ ] Every parameter that holds an **id** (basket, user, product, review…)
- [ ] Every place where text you typed is shown back on a page
- [ ] Every place the app takes a file, a URL or rich text from you
- [ ] The technologies you can identify (server, framework, front end) and how you know

:::tip Look for what isn't linked
Juice Shop's JavaScript bundle mentions routes that no menu links to. Search the `main.js` file in the Sources panel for `path:` and see what you find.
:::

## Part 3: Threat model

- [ ] A data flow diagram (ASCII, a photo of paper, or [draw.io](https://app.diagrams.net)) with trust boundaries marked
- [ ] A STRIDE table with at least **two threats per letter**, each tied to a specific endpoint or feature from Part 2
- [ ] Each threat ranked high, medium or low, with one sentence on why
- [ ] Your **top five** things to test first, which you'll come back to as you learn each attack

## Stretch goals

- [ ] Open Juice Shop's **Score Board** (finding it is the first challenge) and solve any one-star challenge
- [ ] Repeat Part 2 for DVWA and compare: what's different about a classic server-rendered app versus a single-page app?
