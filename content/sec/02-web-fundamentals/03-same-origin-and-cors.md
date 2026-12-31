---
title: The Same-Origin Policy & CORS
minutes: 25
---

You're logged in to your bank in one tab and visiting a random blog in another. What stops the blog's JavaScript from calling `fetch('https://bank.example/api/balance')` and reading the answer? The **same-origin policy** (SOP), the most important security rule in the browser.

## What an origin is

An **origin** is the triple **scheme + host + port**. Two URLs have the same origin only if all three match:

| URL | Same origin as `https://app.example.com`? |
| --- | --- |
| `https://app.example.com/settings` | ✅ Yes (the path doesn't matter) |
| `http://app.example.com` | ❌ Different scheme |
| `https://api.example.com` | ❌ Different host |
| `https://app.example.com:8443` | ❌ Different port |
| `https://example.com` | ❌ Different host |

```playground Compare origins
--- js
const base = new URL('https://app.example.com');
const tests = [
  'https://app.example.com/settings?tab=2',
  'http://app.example.com',
  'https://api.example.com',
  'https://app.example.com:8443',
  'https://app.example.com.evil.net',
];
for (const t of tests) {
  const u = new URL(t);
  console.log(u.origin === base.origin ? '✅ same  ' : '❌ cross ', t, '→ origin', u.origin);
}
```

## What the SOP blocks, and what it doesn't

The SOP stops a page from **reading** cross-origin responses. It does **not** stop it from **sending** requests:

| A page on `evil.example` can… | |
| --- | --- |
| Send a GET or POST to `bank.example` (with a form, an `<img>`, or `fetch`) | ✅ Allowed, and cookies may be attached |
| **Read** the response from `bank.example` | ❌ Blocked (unless CORS allows it) |
| Embed `bank.example` in an `<iframe>` | ✅ Allowed (unless the bank forbids framing) |
| Read or script that iframe's DOM | ❌ Blocked |
| Load a `<script src>` from `bank.example` and run it | ✅ Allowed (scripts are run, not read) |

That first row is the whole reason **CSRF** exists (you'll exploit it in the Sessions module), and the iframe row is the reason **clickjacking** exists.

## Same-site is not same-origin

**Site** is a looser idea than origin: the scheme plus the "registrable domain" (`example.com`, `example.co.uk`). `app.example.com` and `api.example.com` are **cross-origin** but **same-site**.

This matters because `SameSite` cookies use *site*, not *origin*. A request from `blog.example.com` to `app.example.com` is same-site, so `SameSite=Strict` cookies are sent. If any subdomain is compromised (an old marketing page with an XSS bug, a forgotten subdomain someone took over), `SameSite` won't protect the others.

## CORS: opting out of the SOP

Sometimes you *want* another origin to read your responses: your front end at `app.example.com` calling your API at `api.example.com`. **Cross-Origin Resource Sharing** lets the server say who's allowed:

```http
GET /api/me HTTP/1.1
Host: api.example.com
Origin: https://app.example.com
Cookie: session=…

HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://app.example.com
Access-Control-Allow-Credentials: true
```

For "non-simple" requests (other methods, JSON bodies, custom headers), the browser first sends an `OPTIONS` **preflight** to ask permission.

## CORS misconfigurations

CORS bugs are common because developers hit a CORS error, search for a fix, and paste whatever makes it go away:

```js
// ❌ Reflects any origin AND allows credentials: every website can read every user's data
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', req.headers.origin);
  res.set('Access-Control-Allow-Credentials', 'true');
  next();
});

// ❌ A broken check: "https://example.com.evil.net" and "https://evilexample.com" pass
if (origin.includes('example.com')) allow(origin);
if (origin.endsWith('example.com')) allow(origin);

// ❌ "null" origin allowed: sandboxed iframes and file:// pages send Origin: null
const allowed = ['https://app.example.com', 'null'];

// ✅ An exact allowlist
const ALLOWED = new Set(['https://app.example.com', 'https://admin.example.com']);
if (ALLOWED.has(origin)) {
  res.set('Access-Control-Allow-Origin', origin);
  res.set('Access-Control-Allow-Credentials', 'true');
  res.set('Vary', 'Origin');
}
```

Note: browsers refuse `Access-Control-Allow-Origin: *` together with credentials, which is exactly why lazy configs reflect the `Origin` header instead.

```playground Find the bypass
--- js
// Three origin checks found in real code. Which attacker origins get through?
const checks = {
  includes: (o) => o.includes('example.com'),
  endsWith: (o) => o.endsWith('example.com'),
  regex:    (o) => /^https:\/\/.*example.com$/.test(o),   // the dot is unescaped, and .* matches anything
  exact:    (o) => new Set(['https://app.example.com']).has(o),
};
const attackers = [
  'https://example.com.evil.net',
  'https://evilexample.com',
  'https://evil.net/example.com',
  'https://attacker-example.com',
  'https://app.example.com',      // the real one
];
for (const [name, ok] of Object.entries(checks)) {
  console.log(name.padEnd(9), attackers.filter(ok).join('  |  ') || '(none)');
}
```

## Testing for CORS bugs

Send an authenticated request with a forged `Origin` header and look at the response:

```bash
curl -s -i https://api.target.lab/api/me \
  -H 'Origin: https://evil.example' -b 'session=…' | grep -i access-control
```

If the response echoes `https://evil.example` with `Access-Control-Allow-Credentials: true`, any website the victim visits can read their data. Then try `null`, `https://target.lab.evil.example`, and `https://eviltarget.lab`.

:::warning CORS is not access control
CORS only tells *browsers* whether a page may read a response. `curl`, scripts and servers ignore it. Every API route still needs its own authentication and authorization.
:::

```quiz
? Are https://shop.example.com and https://shop.example.com:443/cart the same origin?
+ Yes, 443 is the default port for https, and paths don't count
- No, one has an explicit port
- No, the paths differ
> Scheme, host and port all match (443 is implied for https).

? A page on evil.example submits a form to bank.example. What does the same-origin policy do?
- Blocks the request
+ Lets the request go (with cookies, depending on SameSite), but stops evil.example reading the response
- Asks the user for permission
> The SOP protects reading, not sending. That's why CSRF is possible.

? An API sets Access-Control-Allow-Origin to whatever Origin the request sent, plus Allow-Credentials: true. What can an attacker do?
- Nothing, CORS is a security feature
+ Read any logged-in victim's API responses from a page on the attacker's own site
- Only read public data
> Reflecting the origin with credentials turns off the same-origin policy for that API.
```
