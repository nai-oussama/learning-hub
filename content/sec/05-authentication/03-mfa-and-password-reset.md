---
title: MFA & Password Reset Flaws
minutes: 25
---

Multi-factor authentication stops most credential stuffing cold, and password reset lets people back in when they forget. Both are also favorite targets, because a flaw in either one is a way around the password entirely.

## The kinds of second factor

| Factor | Strength | Weak spot |
| --- | --- | --- |
| SMS / email codes | Weak | SIM swapping, phishing, interception |
| TOTP apps (Google Authenticator, Authy) | Good | Can be phished in real time by a proxy site |
| Push approval | Good | "MFA fatigue": spam the victim with prompts until they tap Approve |
| **Passkeys / WebAuthn / security keys** | Strongest | Bound to the real domain, so phishing sites can't use them |

**Passkeys** are worth singling out: the browser only lets a site use the key created for *its own* domain, so a phishing page at `paypa1-login.example` simply can't get a valid response. They're the only common factor that's phishing-resistant by design.

## How TOTP works

A time-based one-time password is an HMAC of the current 30-second window, keyed with a secret shared once (through the QR code):

```playground Generate TOTP codes
--- js
// RFC 6238 TOTP, the algorithm behind authenticator apps.
const b32 = (s) => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = '';
  for (const c of s.replace(/=+$/, '')) bits += A.indexOf(c).toString(2).padStart(5, '0');
  return new Uint8Array(bits.match(/.{8}/g).map((b) => parseInt(b, 2))); };

async function totp(secret, t = Date.now(), step = 30) {
  const counter = new DataView(new ArrayBuffer(8));
  counter.setUint32(4, Math.floor(t / 1000 / step));
  const key = await crypto.subtle.importKey('raw', b32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, counter.buffer));
  const o = h[19] & 15;
  const n = ((h[o] & 127) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 1e6;
  return String(n).padStart(6, '0');
}

const SECRET = 'JBSWY3DPEHPK3PXP';   // the secret inside the QR code
(async () => {
  console.log('previous window:', await totp(SECRET, Date.now() - 30000));
  console.log('current  window:', await totp(SECRET));
  console.log('next     window:', await totp(SECRET, Date.now() + 30000));
  console.log('Only 1,000,000 possible codes: without rate limiting, guessing one is just a matter of requests.');
})();
```

## MFA implementation bugs

Strong factors are often bolted on badly. Things to test:

- **Skipping the step.** After the password step, the app sets a half-logged-in session and redirects to `/mfa`. Does `/account` already work? Does the API?
- **Brute-forcing the code.** A 6-digit code has 1,000,000 values. Without a limit on attempts per code and per session, it falls in minutes. With 3 valid windows accepted, even faster.
- **Response manipulation.** The front end decides: `{"mfa_ok": false}` → change it to `true` in the proxy, and the app carries on.
- **Code not bound to the user.** Enter *your* valid code during the *victim's* login.
- **Code reuse.** Can the same code be used twice?
- **Weaker paths.** Does the "remember this device" cookie, the API, the mobile app, or SSO skip MFA? Can you disable MFA without re-entering it?
- **Recovery codes** that never expire, aren't single-use, or can be regenerated without MFA.

## Password reset: the most-abused feature

A good reset flow:

1. The user enters their email. The app **always** says "If an account exists, we've sent a link."
2. It creates a **random** token (32+ bytes from a CSPRNG), stores only its **hash**, with an expiry of around 15–60 minutes.
3. It emails a link containing the token, built from a **configured** base URL.
4. On use, it checks the token's hash, expiry and that it hasn't been used, sets the new password, **invalidates the token and all existing sessions**, and emails the user that their password changed.

Each step has a classic bug:

| Bug | Example |
| --- | --- |
| Predictable token | `md5(email + timestamp)`, a sequential number, a short numeric code without rate limiting |
| Token leaked | Returned in the API response, or in the `Referer` header sent to third-party scripts on the reset page |
| Never expires / reusable | The link from a year-old email still works |
| **Host header poisoning** | The link is built from the request's `Host` header. The attacker requests a reset for the victim with `Host: evil.example`; the victim gets a real email with a link to `https://evil.example/reset?token=…`, clicks it, and the attacker has the token |
| Account confusion | `email=victim@x.com&email=attacker@x.com`, or `{"email":["victim@x.com","attacker@x.com"]}`, sends the victim's token to both |
| Sessions survive | After the reset, the attacker who stole the old password is still logged in |
| Security questions | "Mother's maiden name" is on social media |

```js
// ❌ Host header poisoning
const link = `${req.protocol}://${req.get('host')}/reset?token=${token}`;
// ✅ A fixed, configured origin
const link = new URL(`/reset?token=${token}`, process.env.APP_ORIGIN).href;
```

:::exercise Juice Shop resets
Juice Shop's *Reset Jim's Password*, *Reset Bender's Password* and *Reset Bjoern's Password* challenges all attack the security-question reset. Solve at least two using only public information about the characters. Then write the fix you'd recommend for the whole feature, using the "good reset flow" above.
:::

```quiz
? Why are passkeys resistant to phishing when TOTP codes aren't?
+ The browser only uses a passkey with the exact domain it was created for, so a fake site can't get a valid response
- Passkeys are longer than six digits
- Passkeys expire faster
> A TOTP code typed into a phishing site can be relayed to the real one. A passkey signature for the wrong origin is useless.

? A reset email's link is built from the request's Host header. What can an attacker do?
- Nothing, the email goes to the victim
+ Request a reset for the victim with a forged Host, so the emailed link points to the attacker's site and leaks the token when clicked
- Read the victim's email
> Build links from a configured origin, never from request headers.

? After the password step, the app redirects to /mfa but /api/account already returns data. What's the bug?
- None, the redirect is enough
+ The session is treated as fully logged in before the second factor is verified
- The MFA code is too short
> Every protected route must check that MFA is complete, not rely on the front end's redirect.
```
