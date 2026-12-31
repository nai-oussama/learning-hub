---
title: Attacks on the Login Form
minutes: 25
---

The login form is the front door, and attackers have many ways to try it without ever touching the password database.

## Username enumeration

First, the attacker wants a list of valid accounts. Apps leak it in surprisingly many ways:

| Where | Leak |
| --- | --- |
| Login | "No account with that email" vs "Wrong password" |
| Registration | "That email is already registered" |
| Password reset | "We've sent a link" vs "No such user" |
| Response time | The app only hashes the password if the user exists, so valid users take 100 ms longer |
| Response size, status, redirect | Any difference at all, even an extra space |
| Lockout | "Account locked" only appears for real accounts |

```playground Timing leaks valid users
--- js
// A login that only runs the slow hash when the user exists.
const users = { 'ana@shop.lab': 'hash…' };
const slowHash = () => { const end = performance.now() + 60; while (performance.now() < end); };

function loginLeaky(email) {
  if (!users[email]) return 'Invalid email or password';   // returns fast
  slowHash();                                              // slow only for real users
  return 'Invalid email or password';
}
function loginSafe(email) {
  slowHash();                                              // always the same work
  return 'Invalid email or password';
}

for (const [name, fn] of [['leaky', loginLeaky], ['safe', loginSafe]]) {
  for (const email of ['nobody@shop.lab', 'ana@shop.lab', 'ghost@shop.lab']) {
    const t = performance.now(); const msg = fn(email);
    console.log(name.padEnd(5), email.padEnd(17), `${(performance.now() - t).toFixed(0).padStart(3)} ms`, msg);
  }
}
```

**Defenses:** the same message, status and timing for every failure ("Invalid email or password"); hash a dummy password when the user doesn't exist; for registration and reset, always say "If that address is valid, we've sent you an email" and send the real information by email.

## Guessing passwords

| Attack | How it works | Stopped by |
| --- | --- | --- |
| **Brute force** | Many passwords against one account | Per-account throttling, MFA |
| **Password spraying** | One common password (`Winter2026!`) against many accounts, staying under lockout limits | Breached-password checks, MFA, detecting many accounts failing from one source |
| **Credential stuffing** | Email/password pairs from other sites' leaks, tried at scale from many IPs | MFA, breached-password checks, bot detection, rate limits per account *and* per IP |

Credential stuffing is the big one: billions of leaked pairs are traded freely, people reuse passwords, and a 0.5% success rate over a million attempts is 5,000 accounts.

## Rate limiting and lockout, done carefully

- **Limit per account and per IP**, and per IP range. Attackers rotate through thousands of residential proxy IPs, so per-IP alone isn't enough.
- Prefer **slowing down** (exponential delays, a CAPTCHA after a few failures) over **locking out**. Hard lockouts let an attacker lock any user out on purpose, which is a denial of service.
- Don't trust `X-Forwarded-For` for the client IP unless your own proxy sets it.
- Count failures on the server. A counter in a cookie gets deleted.

```js
// express-rate-limit, keyed on the account as well as the IP
import { rateLimit } from 'express-rate-limit';
const perAccount = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10,
  keyGenerator: (req) => String(req.body?.email || '').toLowerCase(),
  message: { error: 'Too many attempts. Try again later or reset your password.' },
});
app.post('/api/login', perIp, perAccount, login);
```

## Default and hard-coded credentials

Never underestimate `admin` / `admin`. Admin panels, databases, routers, CI dashboards and freshly installed CMSs ship with default accounts, and lab apps (Juice Shop included) have accounts with guessable passwords. Testers try them first; attackers' bots try them constantly.

## Logic flaws in login

Some of the most valuable login bugs aren't about guessing at all:

- The password check is skipped for a certain input (an empty password, a `null`, an array, a very long string that crashes the hash and falls through).
- Logging in through an old **v1 API** or a mobile endpoint that has no MFA or rate limit.
- A "remember me" cookie that's just `base64(username)`.
- Responses that set the session **before** the second factor is checked.

:::tip Test like a professional
For any login, check: generic errors (enumeration), timing differences, the rate limit (and whether `X-Forwarded-For` resets it), lockout behavior, default credentials, other login endpoints (API, mobile, SSO, "legacy"), and what happens with unexpected types like `{"password": []}`.
:::

```quiz
? The login says "Unknown email" for some addresses and "Wrong password" for others. What's the risk?
+ Username enumeration: attackers learn which emails have accounts, then target only those
- None, it's helpful for users
- It reveals the password hash
> Valid accounts make spraying and stuffing much more efficient, and can be sensitive in themselves.

? An attacker tries "Spring2026!" once against 50,000 accounts. What is this called?
- Brute force
+ Password spraying
- Credential stuffing
> One password across many accounts stays under per-account limits.

? Why is a hard lockout after 5 failed attempts risky?
- It's not risky
+ An attacker can lock any user out on purpose, which is a denial of service
- It reveals the password
> Prefer delays and CAPTCHAs, and notify the user, rather than locking the account.
```
