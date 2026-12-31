---
title: Rate Limiting & Abuse Prevention
minutes: 20
---

Some attacks don't exploit a bug at all. They use the app exactly as designed, just a million times: guessing passwords, scraping every profile, creating fake accounts, buying out limited stock, sending SMS to premium numbers. Defending against **abuse** is about limits, and about making each attempt cost the attacker more than it costs you.

## Choosing what to limit

A good limit is keyed on what the attacker can't cheaply change:

| Key | Good for | Weakness |
| --- | --- | --- |
| IP address | Anonymous endpoints | Attackers rotate through thousands of proxy IPs; many real users share one IP (offices, mobile carriers) |
| Account / user id | Logged-in actions, login attempts per target account | Attackers create more accounts |
| Target object | "Attempts on this coupon code", "codes sent to this phone number" | |
| Session / device fingerprint | Bots that keep cookies | Easy to reset |
| Global | Costly features (SMS, AI, exports) | Can be used to deny service to everyone |

In practice you layer several: per IP, per account, per target, plus a global circuit breaker on anything that costs money.

## Algorithms

```playground Token bucket vs. fixed window
--- js
// Fixed window: N requests per minute, counter resets on the minute.
function fixedWindow(limit, windowMs) {
  const counts = new Map();
  return (key, now) => {
    const w = Math.floor(now / windowMs);
    const k = key + ':' + w;
    counts.set(k, (counts.get(k) || 0) + 1);
    return counts.get(k) <= limit;
  };
}
// Token bucket: a bucket of N tokens refilled at a steady rate; bursts are smoothed.
function tokenBucket(capacity, refillPerMs) {
  const buckets = new Map();
  return (key, now) => {
    const b = buckets.get(key) ?? { tokens: capacity, t: now };
    b.tokens = Math.min(capacity, b.tokens + (now - b.t) * refillPerMs); b.t = now;
    const ok = b.tokens >= 1; if (ok) b.tokens -= 1;
    buckets.set(key, b); return ok;
  };
}

// An attacker sends 10 requests just before a minute boundary and 10 just after.
const times = [...Array(10)].map((_, i) => 59_900 + i) .concat([...Array(10)].map((_, i) => 60_000 + i));
const fw = fixedWindow(10, 60_000), tb = tokenBucket(10, 10 / 60_000);
console.log('fixed window allowed:', times.filter((t) => fw('ip1', t)).length, 'of 20 in 0.1 seconds (the boundary burst)');
console.log('token bucket allowed:', times.filter((t) => tb('ip1', t)).length, 'of 20');
```

Fixed windows allow double bursts at the boundary; **sliding windows** and **token buckets** don't. Whatever you pick, store counters in a shared store (Redis) when you run more than one server, or each instance gets its own limit.

## Responding to limits

- Return **`429 Too Many Requests`** with a `Retry-After` header.
- For logins, **slow down** and add challenges rather than locking accounts.
- For suspected bots, add friction: a CAPTCHA or proof-of-work challenge, email verification, or a delay.
- Don't reveal more than needed: "Too many attempts" is enough.

## Bypasses to test for

- **Spoofed client IP:** `X-Forwarded-For: 1.2.3.4`, `X-Real-IP`, `True-Client-IP`, `CF-Connecting-IP`. If the app trusts any of these from the client, every request gets a fresh limit.
- **Key normalization:** the limit is on `ana@shop.lab`, but `ANA@shop.lab`, `ana@shop.lab ` (trailing space) or `ana+1@shop.lab` reach the same account with fresh counters.
- **Other routes to the same action:** `/api/login` is limited, but `/api/v1/login`, `/mobile/login`, the GraphQL `login` mutation, or `/api/login/` (trailing slash) aren't.
- **Batching:** many operations in one request (GraphQL aliases, JSON arrays).
- **Resetting:** does a successful login on the attacker's own account reset the IP's failure counter? (A classic.)
- **Race conditions:** 30 parallel requests all checked against the same counter value before any increments it.

## Bots and business flows

For flows that are attractive to automate (ticket sales, sign-up bonuses, inventory checks, gift card balance checks), rate limits aren't enough on their own. Combine:

- Bot detection (behavioral signals, device attestation on mobile, services like Cloudflare Turnstile or Vercel BotID).
- Business rules: one bonus per verified phone number or payment method, purchase limits per customer.
- Monitoring: alert on unusual volumes, new-account bursts, high failure ratios.

:::exercise Bypass a limit
Juice Shop's login has no rate limit at all (try it with Burp Intruder), but its **password reset** endpoint does. Send a burst of wrong security answers until you're limited, then find the request header that gives you a fresh limit. What one change to the server's configuration fixes it?
:::

```quiz
? A login limit is keyed on the X-Forwarded-For header. What's the problem?
+ The client can set that header to a new value on every request, getting a fresh limit each time
- X-Forwarded-For is always empty
- It blocks legitimate users
> Only trust forwarding headers set by your own proxy, and configure your framework's trust proxy setting to match.

? Why do rate limiters need a shared store like Redis in production?
- Redis is faster than memory
+ With several server instances, in-memory counters let attackers spread requests and get each instance's full limit
- It isn't needed
> A limit is only as global as its counter.

? What's the right response when a client exceeds a rate limit?
+ 429 Too Many Requests, with a Retry-After header
- 500 Internal Server Error
- 200 OK with an empty body
> 429 tells well-behaved clients to back off and when to retry.
```
