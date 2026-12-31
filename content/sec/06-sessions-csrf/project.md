---
title: Session & Token Security Audit
difficulty: Intermediate
time: 5–8 hours
summary: Forge JWTs, fixate sessions and build working CSRF proofs of concept against a vulnerable app, then fix it with regenerated sessions, pinned JWT verification and layered CSRF defenses.
---

## Part 1: Practice targets

- [ ] PortSwigger Web Security Academy: complete the **JWT** apprentice labs ("unverified signature", "flawed signature verification") and one practitioner lab ("weak signing key")
- [ ] PortSwigger: complete the **CSRF** apprentice lab and the "SameSite Lax bypass via method override" lab
- [ ] Juice Shop: **Unsigned JWT** or **Forged Signed JWT**

## Part 2: Your own vulnerable app

Build a small Express app (or extend your Notes API) with **two** login modes behind a flag:

- **Session mode:** `express-session` with the default MemoryStore, no `regenerate()` on login, cookie `SameSite=None`, logout that only clears the cookie, and `POST /email` to change the account email (no CSRF token). Add `GET /email?new=…` "for convenience".
- **JWT mode:** HS256 with the secret `secret`, verification that reads `alg` from the header and accepts `none`, `exp` ignored, token kept in `localStorage`.

Then demonstrate, with a short write-up and screenshots for each:

- [ ] Session fixation: plant an id before login and use it after
- [ ] An old session id still working after logout
- [ ] A CSRF PoC page (served from a different origin, e.g. `localhost:9000`) that changes the victim's email via POST, and another via the GET route
- [ ] `alg: none` and a cracked-secret forgery, each giving you admin
- [ ] An expired token still being accepted

## Part 3: Fix it

- [ ] Sessions: Redis or SQLite store, `regenerate()` on login and privilege change, `destroy()` on logout, `SameSite=Lax`, `HttpOnly`, `Secure`
- [ ] CSRF: tokens on every state-changing route **and** an `Origin`/`Sec-Fetch-Site` check; the GET route removed
- [ ] Re-authentication required to change the email
- [ ] JWT: `jose` with a pinned algorithm, a 32-byte random secret from the environment, `iss`/`aud`/`exp` validated, 15-minute access tokens and a revocable refresh token in an `HttpOnly` cookie
- [ ] Every attack in Part 2 re-run and shown to fail

## Stretch goals

- [ ] Add a "devices" page listing active sessions with a "log out everywhere" button
- [ ] Switch JWT mode to RS256 with a JWKS endpoint, then try the algorithm-confusion attack against your fixed verifier and confirm it fails
