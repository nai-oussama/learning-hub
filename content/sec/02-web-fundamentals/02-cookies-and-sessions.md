---
title: Cookies & Sessions
minutes: 25
---

HTTP is **stateless**: each request stands alone. Logins work because the browser sends a token with every request that says *who you are*, almost always in a cookie. Steal or forge that token and you **are** that user. That's why so many attacks aim at it.

## How a session works

```text
1. POST /login  {email, password}
                           ← 200 OK
                             Set-Cookie: sid=Yx9…Qp; HttpOnly; Secure; SameSite=Lax
2. GET /account
   Cookie: sid=Yx9…Qp      → server looks up sid → "this is user 42"
```

The session id is a **bearer token**: whoever *bears* it is logged in. It's as valuable as the password, and often more, because it skips the password and any MFA.

## Cookie attributes are security controls

| Attribute | What it does | Protects against |
| --- | --- | --- |
| `HttpOnly` | JavaScript can't read the cookie (`document.cookie` won't show it) | Session theft through XSS |
| `Secure` | Only sent over HTTPS | Theft on insecure networks |
| `SameSite=Lax` | Not sent on cross-site subrequests and POSTs (only top-level GET navigations) | CSRF |
| `SameSite=Strict` | Never sent on any cross-site request | CSRF, more strictly |
| `SameSite=None` | Always sent (requires `Secure`) | Nothing: needed only for legitimate cross-site use |
| `Domain` | Which hosts get the cookie. Setting it **widens** scope to all subdomains | Leave it out unless you need it |
| `Path` | Which paths get the cookie | Not a security boundary |
| `Max-Age` / `Expires` | When it expires. Without them it's a "session cookie" that ends with the browser | Long-lived theft |

Chrome and Edge treat a cookie with no `SameSite` attribute as `Lax`, but Firefox and Safari don't, so never rely on the default: set it explicitly.

```playground What JavaScript can see
--- html
<p>Cookies set by this page:</p>
<pre id="out"></pre>
--- js
// In a real browser, an HttpOnly cookie set by the server would NOT appear here,
// which is exactly why XSS can't steal it. Cookies set by JavaScript are never HttpOnly.
document.cookie = 'theme=dark; SameSite=Lax';
document.cookie = 'session=7f3a9c-pretend-this-is-secret; SameSite=Lax';

document.querySelector('#out').textContent = document.cookie || '(none: this sandbox may block cookies)';
console.log('Any script on the page, including an attacker\'s, can read:', document.cookie);
```

## What makes a good session id

- **Long and random:** at least 128 bits from a cryptographically secure generator (`crypto.randomBytes(32)`, `secrets.token_urlsafe(32)`). Never a counter, a timestamp, a hash of the username, or `Math.random()`.
- **Meaningless:** the id is a lookup key, not data. Don't encode the user id or role in it.
- **Rotated on login:** issue a **new** id when someone logs in (or changes privilege). Otherwise you're open to **session fixation**: an attacker gets a session id, tricks the victim into using it, waits for them to log in, and is then logged in too.
- **Destroyed on logout:** delete it on the server, not just in the browser.
- **Expiring:** an idle timeout (say 30 minutes for a bank, days for a social app) and an absolute timeout.

## localStorage is not a safer cookie

Many single-page apps keep tokens in `localStorage` instead. The trade-off:

| | `HttpOnly` cookie | `localStorage` |
| --- | --- | --- |
| Readable by XSS | ❌ No | ✅ Yes, and it can be sent anywhere |
| Sent automatically (CSRF risk) | ✅ Yes, mitigated by `SameSite` | ❌ No |

An XSS bug can still *act as* the user either way, but with `localStorage` the attacker can also steal the token and keep using it from their own machine for as long as it's valid. Prefer an `HttpOnly; Secure; SameSite=Lax` cookie.

## Testing sessions

When you test an app, check its session cookie:

- [ ] Are `HttpOnly`, `Secure` and `SameSite` set?
- [ ] Does the id change after login? (Note it before, log in, compare.)
- [ ] After logout, does the old id still work if you replay a request with it in Repeater?
- [ ] Log in twice: do the ids look random, or similar to each other?
- [ ] Does removing the cookie from a request actually get you a 401?

:::exercise Inspect a real session
In DVWA (or any lab app), open DevTools → Application → Cookies. Note each cookie's flags. Log out, then replay an authenticated request from your proxy history with the old cookie. Does the server still accept it?
:::

```quiz
? An app's session cookie has HttpOnly set. What does that prevent?
+ JavaScript on the page, including injected scripts, from reading the cookie
- The cookie from being sent over HTTP
- Cross-site request forgery
> HttpOnly hides the cookie from document.cookie. Secure and SameSite cover the others.

? Why must an app issue a new session id when a user logs in?
- To make the cookie smaller
+ To stop session fixation, where an attacker plants a known id before the victim logs in
- Because the old one has expired
> If the id stays the same, whoever knew it before login is logged in too.

? Which session id is acceptable?
- base64(user_id + ":" + timestamp)
- md5(username)
+ 32 bytes from a cryptographically secure random generator
- An auto-incrementing number
> Session ids must be unguessable, and only randomness gives you that.
```
