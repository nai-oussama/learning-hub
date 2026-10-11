---
title: Authentication & Password Hashing
minutes: 30
---

Almost every app needs users. Getting authentication wrong can expose people's passwords, which they've often reused on their email and bank accounts too. So let's do it right.

## Two different questions

- **Authentication (authN):** *Who are you?* (logging in)
- **Authorization (authZ):** *What are you allowed to do?* (Can this user delete this note?)

| Status | Meaning |
| --- | --- |
| `401 Unauthorized` | Actually means **unauthenticated**: "I don't know who you are. Log in." |
| `403 Forbidden` | "I know who you are, but you're not allowed to do this." |

## Never store plain-text passwords

If your database leaks (and leaks happen to big companies all the time), plain-text passwords are instantly usable by attackers. Instead, store a **hash**.

A **hash function** turns input into a fixed-length fingerprint, **one-way**:

```text
"hunter2"  ──hash──▶  $2b$12$KIX9Wv5i0P.Yw3H3q9Ue7uI2…   (can't be reversed)
```

At login, you hash the submitted password and compare the two hashes.

### Hashing ≠ encryption

- **Encryption** is two-way: whoever has the key can decrypt. That's wrong for passwords.
- **Hashing** is one-way. That's right for passwords.

### Why not just SHA-256?

General-purpose hashes like SHA-256 are designed to be **fast**, so attackers can try billions of guesses per second. Password hashing algorithms (**bcrypt**, **argon2**, scrypt) are deliberately **slow** and automatically add a random **salt**, which means two users with the same password get different hashes.

## Using bcrypt

```bash
npm install bcryptjs
```

```js
import bcrypt from 'bcryptjs';

// On register
const passwordHash = await bcrypt.hash(plainPassword, 12);  // 12 = cost factor (each +1 doubles the time)

// On login
const ok = await bcrypt.compare(submittedPassword, user.password_hash);  // true / false
```

## Register and login endpoints

```sql
CREATE TABLE users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
```

```js routes/auth.routes.js
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db/index.js';

const router = Router();

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

router.post('/register', async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body ?? {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const { email, password } = parsed.data;

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (exists) return res.status(409).json({ error: 'Email already registered' });

  const hash = await bcrypt.hash(password, 12);
  const { lastInsertRowid } = db
    .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)')
    .run(email, hash);

  res.status(201).json({ id: lastInsertRowid, email });   // ⚠️ never send the hash back
});

router.post('/login', async (req, res) => {
  const { email = '', password = '' } = req.body ?? {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase());

  const ok = user && (await bcrypt.compare(String(password), user.password_hash));
  if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

  // ✅ Credentials are correct. Next lesson: keep them logged in (session or token)
  res.json({ id: user.id, email: user.email });
});

export default router;
```

:::tip Use a generic error message
Say "Invalid email or password". Don't say "No user with that email". Telling an attacker which emails are registered makes their job easier.
:::

## Password rules that actually help

- Require a minimum length (8–12+ characters). Length beats complexity rules.
- Allow long passphrases and every character, including spaces and emoji.
- Check new passwords against known-breached passwords (the [Have I Been Pwned](https://haveibeenpwned.com/API/v3#PwnedPasswords) API) for extra safety.
- Rate-limit login attempts (you'll see this in the security lesson).

:::note Consider an auth provider
For production apps, services like Auth0, Clerk, Supabase Auth or Firebase Auth handle passwords, social login, MFA and resets for you. Building it yourself once, as you're doing here, teaches you what those services do and how to judge them.
:::

```quiz
? Why store a hash instead of the password?
+ So leaked database contents can't directly reveal users' passwords
- Hashes take less disk space
- It makes logins faster
> Hashing is one-way; plain text isn't protected at all.

? Why use bcrypt instead of SHA-256 for passwords?
- SHA-256 is reversible
+ bcrypt is deliberately slow and salted, which makes brute-force guessing far harder
- bcrypt produces shorter hashes
> Fast hashes are great for files, and terrible for passwords.

? Which status means "logged in, but not allowed"?
- 401
+ 403
- 404
> 401 = not authenticated, 403 = authenticated but forbidden.
```
