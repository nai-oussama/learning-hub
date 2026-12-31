---
title: Threat Modeling
minutes: 20
---

Finding bugs one at a time is useful. Preventing whole classes of them before the code is written is better. **Threat modeling** is a structured way to ask, early: *what are we building, what can go wrong, and what will we do about it?*

## The four questions

Every threat modeling method boils down to four questions (from the [Threat Modeling Manifesto](https://www.threatmodelingmanifesto.org)):

1. **What are we working on?** Draw it.
2. **What can go wrong?** List threats.
3. **What are we going to do about it?** Choose mitigations.
4. **Did we do a good enough job?** Review and test.

## 1. Draw a data flow diagram

Draw the components, the data that moves between them, and the **trust boundaries** that data crosses. Boxes and arrows are enough:

```text
                    ┊ trust boundary: the internet
 ┌─────────┐  HTTPS ┊  ┌─────────────┐   SQL   ┌──────────┐
 │ Browser │ ───────┊─▶│  API server │ ──────▶ │ Postgres │
 └─────────┘        ┊  └─────────────┘         └──────────┘
                    ┊        │ HTTPS
                    ┊        ▼
                    ┊  ┌──────────────┐
                    ┊  │ Payments API │  (third party)
                    ┊  └──────────────┘
```

Every arrow crossing a boundary is a place to look hard: what does the receiver assume about the data, and who could send something else?

## 2. Find threats with STRIDE

**STRIDE** is a checklist of six kinds of threat. Walk through each component and each arrow, and ask about each letter:

| Threat | Means | Breaks | Example |
| --- | --- | --- | --- |
| **S**poofing | Pretending to be someone else | Authentication | Stolen session cookie, forged JWT |
| **T**ampering | Changing data you shouldn't | Integrity | Changing the price in a request |
| **R**epudiation | Denying you did something | Accountability | No logs of who deleted the records |
| **I**nformation disclosure | Reading data you shouldn't | Confidentiality | Stack traces, IDOR, verbose errors |
| **D**enial of service | Making it unavailable | Availability | Unbounded uploads, regex that never ends |
| **E**levation of privilege | Gaining more power | Authorization | A normal user reaching admin routes |

## 3. Decide what to do

For each threat, pick one:

- **Mitigate** it: add a control (validation, an authorization check, rate limiting).
- **Eliminate** it: remove the feature or the data. Data you don't store can't leak.
- **Transfer** it: let a specialist handle it (a payment provider stores card numbers, not you).
- **Accept** it: write down that the risk is low enough and why.

Rank threats by **likelihood × impact**. A trivial-to-exploit bug that leaks every user's password is fixed today; a theoretical attack that needs physical access to the server can wait.

## A worked example: "upload a profile picture"

| STRIDE | Threat | Mitigation |
| --- | --- | --- |
| Spoofing | Upload a picture to another user's profile | Take the user id from the session, never from the request |
| Tampering | Upload `shell.php` instead of an image | Allowlist types, re-encode images, store outside the web root with random names |
| Repudiation | Someone uploads abusive images and denies it | Log uploader id, time and IP |
| Information disclosure | Photos contain GPS location in EXIF metadata | Strip metadata when re-encoding |
| Denial of service | Upload a 5 GB file, or a "decompression bomb" image | Size limits before and after decoding |
| Elevation of privilege | A crafted image exploits the image library | Keep the library updated, process in a sandboxed worker |

Notice that one small feature produced six concrete requirements. That's the value: each of those is a bug that never gets written.

:::tip Threat model as a tester, too
When you test someone else's app, do a quick threat model first. It tells you where to look. A feature that fetches a URL you give it? Think SSRF. One that renders your text in other people's browsers? Think XSS. One that takes an id? Think IDOR.
:::

:::exercise Model a password reset
Draw the data flow for "forgot password" in a typical app: the user enters an email, gets a link with a token, clicks it and sets a new password. Then run STRIDE over it and find at least one threat per letter. You'll check your answers against the real attacks in the Authentication module.
:::

```quiz
? In STRIDE, an attacker who changes the "role" field in their profile update request from "user" to "admin" is an example of…
- Spoofing
- Repudiation
+ Elevation of privilege (via tampering)
> They gain powers they shouldn't have. The tampering is the technique; elevation of privilege is the result.

? Where should you look hardest in a data flow diagram?
- At the database
+ Wherever data crosses a trust boundary
- At the front-end code
> Crossing a boundary is where untrusted data meets code that may trust it.

? Your app doesn't need users' dates of birth, but stores them. What's the strongest mitigation against them leaking?
- Encrypt them
+ Stop collecting them and delete the ones you have
- Add more logging
> Eliminating data removes the risk entirely.
```
