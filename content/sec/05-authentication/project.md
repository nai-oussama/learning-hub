---
title: Break & Rebuild a Login
difficulty: Intermediate
time: 6–10 hours
summary: Attack a deliberately weak authentication system (enumeration, weak hashes, no rate limit, a broken reset flow), then rebuild it to current best practice.
---

You'll get a small Express app with registration, login, and password reset, all implemented badly. Break it, then rebuild it.

## Setup

Write (or have your earlier Notes API become) an app with these deliberately weak behaviors:

- Passwords stored as unsalted `sha1`
- Login says "no such user" or "wrong password"
- No rate limiting
- Password reset tokens are `Date.now().toString(36)`, never expire, and the reset link uses `req.get('host')`
- After a reset, existing sessions stay valid
- An optional TOTP step that the API doesn't actually enforce on `/api/me`

## Part 1: Attack

- [ ] Enumerate valid accounts from a list of 100 emails, using the message **and** separately using timing
- [ ] Brute-force a weak test account with a short wordlist (Burp Intruder, `ffuf`, or a script)
- [ ] Dump the hash table and crack the hashes with `hashcat -m 100` (or `john`) and the `rockyou.txt` list
- [ ] Predict a reset token issued a few seconds ago
- [ ] Demonstrate Host-header poisoning of the reset link (log the email to the console instead of sending it)
- [ ] Reach `/api/me` without completing TOTP

## Part 2: Rebuild

- [ ] Argon2id (or bcrypt with cost ≥ 12), with automatic rehashing on login if parameters change
- [ ] Generic errors and equal timing (dummy hash for unknown users)
- [ ] Rate limits per IP and per account, with growing delays rather than hard lockout
- [ ] Breached-password check on registration and reset with the HIBP range API (k-anonymity)
- [ ] Reset tokens: 32 random bytes, stored hashed, 30-minute expiry, single use, link from a configured origin, all sessions revoked afterwards, and a "your password was changed" email
- [ ] TOTP enforced server-side on every authenticated route, with attempt limits and no code reuse
- [ ] A test file that re-runs every attack from Part 1 and asserts it fails

## Stretch goals

- [ ] Add passkey (WebAuthn) login with [SimpleWebAuthn](https://simplewebauthn.dev)
- [ ] Add "Sign in with GitHub" with the code flow, `state` and PKCE, identifying users by GitHub's numeric id, not email
