---
title: Storing Passwords
minutes: 25
---

Assume your database will leak one day: through SQL injection, a stolen backup, an exposed admin panel or a careless employee. The question is what the attacker gets. Done right, they get a pile of hashes that would take centuries to crack. Done wrong, they get every user's password, which most users have reused on their email and bank.

## What not to do

| Storage | What a leak gives the attacker |
| --- | --- |
| Plaintext | Every password, instantly |
| Encrypted (AES) | Every password, as soon as they find the key, which is usually on the same server |
| `md5(password)`, `sha256(password)` | Most passwords within hours: fast hashes can be guessed billions of times per second on a GPU |
| `sha256(salt + password)` | Better, but still billions of guesses per second per hash |
| **bcrypt / scrypt / Argon2id** | A few guesses per second per hash: only the weakest passwords fall |

## Hashing, salting, and why speed is the enemy

A **hash** is a one-way function: easy to compute, infeasible to reverse. But attackers don't reverse hashes; they **guess**: hash `password123`, compare, hash `Summer2026!`, compare, billions of times, using lists of real leaked passwords.

A **salt** is a random value stored next to each hash and mixed into it. It means identical passwords get different hashes, and precomputed tables ("rainbow tables") are useless. It does **not** slow down guessing one specific hash.

What slows down guessing is a **deliberately slow** hash function, designed for passwords:

```playground Fast hash vs slow hash
--- js
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function sha256(pw) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(pw))); }
async function pbkdf2(pw, salt, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}

(async () => {
  let t = performance.now();
  for (let i = 0; i < 1000; i++) await sha256('guess' + i);
  const fast = (performance.now() - t) / 1000;

  const salt = crypto.getRandomValues(new Uint8Array(16));
  t = performance.now();
  await pbkdf2('guess', salt, 600000);
  const slow = performance.now() - t;

  console.log(`SHA-256:         ${fast.toFixed(4)} ms per guess`);
  console.log(`PBKDF2 (600k):   ${slow.toFixed(0)} ms per guess`);
  console.log(`The slow hash makes each guess ~${Math.round(slow / fast).toLocaleString()}× more expensive.`);
  console.log('Same password, two salts:');
  console.log(' ', await pbkdf2('hunter2', crypto.getRandomValues(new Uint8Array(16)), 1000));
  console.log(' ', await pbkdf2('hunter2', crypto.getRandomValues(new Uint8Array(16)), 1000));
})();
```

## What to use

In order of preference (from the [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)):

1. **Argon2id**, with at least 19 MiB of memory, 2 iterations, 1 degree of parallelism.
2. **scrypt**, if Argon2 isn't available.
3. **bcrypt**, with a cost of 10 or more. Note that bcrypt only uses the first 72 bytes of a password.
4. **PBKDF2-HMAC-SHA256** with 600,000+ iterations, if you need FIPS compliance.

```js
// Node: argon2 (npm i argon2). The salt and parameters are stored inside the hash string.
import argon2 from 'argon2';
const hash = await argon2.hash(password, { type: argon2.argon2id });
// $argon2id$v=19$m=65536,t=3,p=4$c2FsdHNhbHQ…$hashhash…
const ok = await argon2.verify(hash, attempt);
```

```python
# Python: argon2-cffi
from argon2 import PasswordHasher
ph = PasswordHasher()
h = ph.hash(password)
ph.verify(h, attempt)          # raises if wrong
if ph.check_needs_rehash(h):   # parameters got stronger since this hash was made
    h = ph.hash(attempt)
```

Use the library's `verify` function: it compares in **constant time**, so response timing doesn't reveal how much of a hash matched.

## A pepper

A **pepper** is a secret key mixed into every hash (for example an HMAC of the password before hashing), stored **outside** the database, in a secrets manager. If only the database leaks, the hashes are useless without it. It's a good extra layer, not a replacement for a slow hash.

## Password policy that actually helps

Modern guidance ([NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html)) is the opposite of the old "one uppercase, one symbol, change it every 90 days":

- ✅ A **minimum length** of at least 8 (15 if it's the only factor), and a **maximum** of at least 64, so passphrases work.
- ✅ **Check against breached passwords** (the [Have I Been Pwned](https://haveibeenpwned.com/API/v3#PwnedPasswords) range API lets you do this without sending the password).
- ✅ Allow paste and password managers. Allow all characters, including spaces and emoji.
- ❌ No composition rules (they produce `Password1!`).
- ❌ No forced periodic changes (they produce `Password2!`). Change only on evidence of compromise.
- ❌ No password hints or "security questions".

:::exercise Crack a leak
Juice Shop's *User Credentials* challenge (from the Injection lab) gave you its users' password hashes. What algorithm are they? (32 hex characters is a clue.) Put a few into a public lookup site such as [crackstation.net](https://crackstation.net). How many fall instantly? What does that tell you about the algorithm?
:::

```quiz
? Why is SHA-256 a bad choice for storing passwords?
- It can be reversed
+ It's designed to be fast, so attackers can test billions of guesses per second
- It produces collisions
> Password hashes must be deliberately slow. SHA-256 is built for speed.

? What does a salt protect against?
+ Precomputed tables, and identical passwords having identical hashes
- Slow brute force of a single hash
- SQL injection
> Salts make each hash unique, but don't make guessing one hash slower. Slowness comes from the algorithm.

? Which password policy follows current NIST guidance?
- At least one symbol, number and capital; change every 90 days
+ A minimum length, a generous maximum, and a check against known breached passwords
- Exactly 8 characters with no spaces
> Length and breach checks help; composition rules and forced rotation make passwords worse.
```
