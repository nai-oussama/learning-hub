---
title: Content Security Policy
minutes: 25
---

Output encoding prevents XSS. **Content Security Policy** (CSP) limits the damage when, one day, someone forgets. It's an HTTP response header that tells the browser which scripts, styles, images and connections the page is allowed to use. A good CSP turns most XSS bugs into a blocked script and a console error.

## A first policy

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'
```

| Directive | Meaning |
| --- | --- |
| `default-src 'self'` | By default, load everything only from this origin |
| `script-src 'self'` | Scripts only from files on this origin: **no inline scripts, no event handlers, no `eval`** |
| `object-src 'none'` | No Flash/plugins |
| `base-uri 'none'` | Stop injected `<base>` tags from redirecting relative script URLs |

With that policy, `<img src=x onerror=…>` and `<script>steal()</script>` both fail, because inline code isn't allowed. The attacker would need to get a malicious **file** onto your origin.

```playground CSP in action
--- html
<p>The same page, with the same XSS bug, loaded twice. Only the second sends a CSP.</p>
<div class="row"><iframe id="a"></iframe><iframe id="b"></iframe></div>
--- css
.row { display: flex; flex-wrap: wrap; gap: 8px; } iframe { flex: 1 1 220px; height: 90px; border: 1px solid #999; }
--- js
const injected = '<img src=x onerror="document.body.style.background=`crimson`; parent.postMessage(window.name + `: 💥 injected handler ran`, `*`)">';

function page(label, csp) {
  return `<!doctype html><html><head>
    ${csp ? `<meta http-equiv="Content-Security-Policy" content="${csp}">` : ''}
    </head><body><b>${label}</b><div id="c"></div>
    <script nonce="r4nd0m">
      name = ${JSON.stringify(label)};
      document.addEventListener('securitypolicyviolation', (e) =>
        parent.postMessage(name + ': 🛡 blocked by CSP (' + e.violatedDirective + ')', '*'));
      // The trusted script renders a comment from the database without escaping:
      document.getElementById('c').innerHTML = ${JSON.stringify(injected)};
      parent.postMessage(name + ': trusted script ran', '*');
    <\/script></body></html>`;
}
addEventListener('message', (e) => console.log(e.data));
document.querySelector('#a').srcdoc = page('No CSP', '');
document.querySelector('#b').srcdoc = page('Strict CSP', "script-src 'nonce-r4nd0m'; object-src 'none'; base-uri 'none'");
```

Both frames run their trusted, nonce-carrying script. Only the frame without a CSP also runs the attacker's `onerror` handler.

## Nonces and hashes: allowing your inline scripts

Real apps often have some inline script. Instead of `'unsafe-inline'` (which allows the attacker's inline scripts too), use a **nonce**: a fresh random value per response, placed in the header and on each legitimate script tag.

```js
// Express: a new nonce for every response
app.use((req, res, next) => {
  res.locals.nonce = crypto.randomBytes(16).toString('base64');
  res.set('Content-Security-Policy',
    `script-src 'nonce-${res.locals.nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`);
  next();
});
```

```html
<script nonce="<%= nonce %>">initApp()</script>
```

An attacker's injected `<script>` doesn't know the nonce, so it doesn't run. `'strict-dynamic'` lets scripts you trust load further scripts, which makes nonces practical with bundlers and tag managers. A **hash** (`'sha256-…'`) works the same way for a fixed inline script.

This "strict CSP" (nonce or hash + `strict-dynamic`) is what Google recommends, because allowlists of domains are routinely bypassed.

## Why domain allowlists fail

```http
script-src 'self' https://cdn.jsdelivr.net https://www.google.com
```

Looks strict. But `cdn.jsdelivr.net` serves *any* npm package, including old Angular versions that turn HTML into code, and some Google endpoints return **JSONP**, which lets the caller choose a function to run. An attacker just loads a script from an allowed domain that does their bidding. If a CDN or a site with JSONP is on your allowlist, assume the policy can be bypassed.

## Weak CSPs to flag in a review

| Directive | Problem |
| --- | --- |
| `script-src 'unsafe-inline'` | Inline scripts and handlers allowed: most XSS still works |
| `script-src 'unsafe-eval'` | `eval` and friends allowed |
| `script-src *` or `https:` or `data:` | Scripts from anywhere |
| No `object-src` or `base-uri` | Old but real bypasses |
| Only `Content-Security-Policy-Report-Only` | Reports violations but blocks nothing |

Use Google's [CSP Evaluator](https://csp-evaluator.withgoogle.com) to check a policy quickly.

## Rolling it out without breaking the site

1. Start with `Content-Security-Policy-Report-Only` and a `report-to` endpoint. Nothing breaks; you collect violations.
2. Fix what legitimately breaks: move inline handlers (`onclick="…"`) into JS files, add nonces.
3. Switch the header to enforcing.
4. Keep reporting on, so a new violation in production tells you about a bug, or an attack.

## Trusted Types

CSP can also lock down DOM sinks:

```http
Content-Security-Policy: require-trusted-types-for 'script'
```

Now `el.innerHTML = someString` throws a `TypeError`. Code must pass a `TrustedHTML` object created by a policy you define (usually one that runs DOMPurify), which means every dangerous sink in the codebase goes through one reviewed function.

:::warning Defense in depth, not a fix
CSP is a second wall. A page with an XSS bug and a strict CSP still has a bug: CSP can be weakened later by someone adding a domain, and some attacks (injecting HTML that steals form data, "dangling markup") don't need scripts at all. Fix the injection, and keep the CSP.
:::

```quiz
? Why is 'unsafe-inline' in script-src a problem?
+ It allows inline scripts and event handlers, which is exactly what most XSS payloads use
- It slows down the page
- It blocks your own scripts
> It undoes most of the protection CSP gives against XSS.

? What makes a nonce-based CSP effective?
- The nonce is the same on every page so it can be cached
+ A fresh unguessable nonce per response means injected scripts can't carry the right value
- Nonces encrypt the script
> A reused or predictable nonce would let the attacker include it.

? script-src 'self' https://cdn.jsdelivr.net. Why is this weak?
- jsdelivr is slow
+ The CDN serves arbitrary packages, so an attacker can load a library that runs their payload
- 'self' allows everything
> Allowlisting a host that serves anyone's code allows the attacker's code too.
```
