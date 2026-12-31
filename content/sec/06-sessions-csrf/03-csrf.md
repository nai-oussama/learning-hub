---
title: Cross-Site Request Forgery (CSRF)
minutes: 25
---

The same-origin policy stops other sites from *reading* your responses, but not from *sending* requests to you. If the browser attaches the victim's cookies to those requests, the attacker can make the victim's browser do things on your site: change their email, transfer money, delete their account. That's **cross-site request forgery**.

## The attack

The victim is logged in to `bank.example`. They visit the attacker's page, which contains:

```html
<!-- evil.example/cute-cats.html -->
<form action="https://bank.example/transfer" method="POST" id="f">
  <input type="hidden" name="to" value="attacker">
  <input type="hidden" name="amount" value="1000">
</form>
<script>document.getElementById('f').submit()</script>
```

The form submits to the bank. If the bank's session cookie is sent along, the bank sees an authenticated request from the victim and makes the transfer. The attacker never sees the response, and doesn't need to.

Three things must be true for CSRF:

1. A **state-changing action** the attacker wants.
2. **Cookie-based** (or otherwise automatic) authentication: browsers attach cookies; they don't attach `Authorization` headers on their own.
3. **No unpredictable parameter**: the attacker can construct the whole request in advance.

## SameSite changed the game, partially

With `SameSite=Lax` (the browser default for cookies without the attribute in Chrome and Edge), cookies are **not** sent on cross-site POSTs, iframes, images or `fetch`. The form above no longer carries the session. But CSRF isn't dead:

| Still exploitable when… | Why |
| --- | --- |
| The app changes state on **GET** (`/account/delete?confirm=1`) | Lax still sends cookies on top-level GET navigations |
| The cookie is explicitly `SameSite=None` | Common for apps embedded in other sites, or SSO |
| The attacker controls a **sibling subdomain** | Same-site requests get even Strict cookies |
| Method override: `POST /x?_method=GET` or the reverse | Framework quirks route a GET to a POST handler |
| Firefox and Safari | Their defaults and protections differ from Chrome's |
| Cookie set less than 2 minutes ago (Chrome) | A temporary exception lets top-level cross-site POSTs carry brand-new cookies |

So `SameSite` is excellent defense in depth, but not the whole defense.

## JSON APIs

"My API only accepts JSON, so it's safe." Usually true, because a cross-site HTML form can't send `Content-Type: application/json`, and a cross-site `fetch` with that type triggers a CORS preflight. But check the server really **rejects** other types: if it also parses `text/plain` or form-encoded bodies, a form can send:

```html
<form action="https://api.example/settings" method="POST" enctype="text/plain">
  <input name='{"email":"attacker@evil.example","x":"' value='"}'>
</form>
<!-- body: {"email":"attacker@evil.example","x":"="} -->
```

## Defenses

**1. CSRF tokens (the synchronizer token pattern).** A random value tied to the session, included in every form or as a header, and checked on every state-changing request. The attacker's page can't read it (thanks to the SOP), so it can't include it.

```html
<form method="POST" action="/transfer">
  <input type="hidden" name="_csrf" value="{{ csrfToken }}">
  …
</form>
```

Most frameworks have it built in: Django's `{% csrf_token %}`, Rails' `protect_from_forgery`, Laravel's `@csrf`, Spring Security. In Express, use the double-submit pattern with [csrf-csrf](https://www.npmjs.com/package/csrf-csrf) (the old `csurf` package is deprecated).

**2. `SameSite=Lax` or `Strict` cookies.** Always.

**3. Never change state on GET.** Ever.

**4. Check `Origin` (or `Sec-Fetch-Site`) on state-changing requests.** Modern browsers send them; reject requests whose origin isn't yours:

```js
app.use((req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const site = req.get('Sec-Fetch-Site');
  if (site && !['same-origin', 'none'].includes(site)) return res.status(403).end();
  const origin = req.get('Origin');
  if (origin && origin !== process.env.APP_ORIGIN) return res.status(403).end();
  next();
});
```

**5. Require JSON (and reject everything else), or a custom header** for APIs. Cross-site forms can't set custom headers, and cross-site `fetch` can't without passing CORS.

**6. Re-authentication for the most sensitive actions**, which no forged request can supply.

## Testing for CSRF

1. Find a state-changing request in your proxy history.
2. Remove the CSRF token (or the whole parameter) and resend. Accepted? Bug.
3. Send another user's valid token, or an empty value, or the same token twice. Does the server actually tie the token to the session?
4. Change the method (POST → GET) and see if it's still accepted without a token.
5. Check the session cookie's `SameSite`, then build a proof-of-concept HTML page (Burp Pro generates one; it's easy by hand) and open it in a browser where you're logged in to your test account.

```playground A CSRF proof of concept
--- html
<!-- The page an attacker would host. Here it targets a fake endpoint, and the form opens in a new tab. -->
<h3>🐱 You won a free cat picture!</h3>
<form id="csrf" action="https://bank.example/transfer" method="POST" target="_blank">
  <input type="hidden" name="to" value="attacker">
  <input type="hidden" name="amount" value="1000">
  <button>Claim prize</button>
</form>
--- js
// A real attack would call csrf.submit() automatically on load. We just show what would be sent.
const form = document.querySelector('#csrf');
console.log('On click, the browser would POST to', form.action);
console.log('Body:', new URLSearchParams(new FormData(form)).toString());
console.log('Cookies for bank.example are attached only if its session cookie is SameSite=None (or Lax in some edge cases).');
```

```quiz
? Why can't a CSRF attack read the response of the request it forges?
+ The same-origin policy blocks reading cross-origin responses; CSRF only needs the request to happen
- The response is encrypted
- CSRF attacks always fail
> CSRF is a "blind" attack: the damage is done by the request itself.

? An API authenticates with an Authorization: Bearer header set by JavaScript, not cookies. Is it vulnerable to classic CSRF?
- Yes, always
+ Generally no: browsers don't attach that header automatically to cross-site requests
- Only on GET requests
> CSRF relies on credentials the browser sends by itself, like cookies.

? The session cookie is SameSite=Lax. Which action is still at risk?
- A POST /transfer form submitted from another site
+ GET /account/delete?confirm=yes, reached by a top-level link
- A fetch() POST from another site
> Lax cookies are sent on top-level GET navigations. Never change state with GET.
```
