---
title: Clickjacking & Open Redirects
minutes: 20
---

Two bugs that are often dismissed as "low severity", and are regularly chained into account takeovers.

## Clickjacking

The same-origin policy lets any site **embed** your page in an iframe; it just can't read it. **Clickjacking** abuses that: the attacker loads your page in an invisible iframe and positions it so the victim's click on the attacker's page ("Play video ▶") actually lands on your page's button ("Delete account", "Make profile public", "Authorize app").

```playground Clickjacking demo
--- html
<p>Move the slider to see what the victim can't.</p>
<input type="range" id="op" min="0" max="100" value="0"> opacity of the hidden frame
<div class="stage">
  <button class="bait">▶ Play free video</button>
  <iframe id="victim" srcdoc="
    <style>body{font-family:sans-serif;margin:0;padding:20px;background:#fff}button{background:#d33;color:#fff;border:0;padding:10px 18px;font-size:15px;border-radius:6px}</style>
    <h4 style='margin:0 0 8px'>bank.example · Settings</h4>
    <button onclick=&quot;document.body.innerHTML='<h3>Account deleted 😱</h3>'&quot;>Delete my account</button>"></iframe>
</div>
--- css
.stage { position: relative; height: 140px; margin-top: 10px; }
.bait { position: absolute; left: 20px; top: 52px; padding: 10px 18px; font-size: 15px; }
#victim { position: absolute; left: 0; top: 0; width: 320px; height: 130px; border: 0; opacity: 0; }
--- js
document.querySelector('#op').oninput = (e) => { document.querySelector('#victim').style.opacity = e.target.value / 100; };
```

Variations include multi-step clickjacking (several aligned clicks), **cursorjacking** (a fake cursor drawn offset from the real one) and drag-and-drop attacks that move data into a framed form.

**The fix is a response header** that tells the browser who may frame the page:

```http
Content-Security-Policy: frame-ancestors 'none'          # nobody may frame it
Content-Security-Policy: frame-ancestors 'self'          # only your own origin
X-Frame-Options: DENY                                    # the older equivalent; send both for old browsers
```

`SameSite=Lax` cookies also help: a cross-site iframe won't carry the session, so the framed page shows a login screen instead of the real button. But apps that use `SameSite=None` (for embedding or SSO) are fully exposed. JavaScript "frame busting" (`if (top !== self) top.location = self.location`) is easily defeated with the iframe `sandbox` attribute; use the header.

**Testing:** check the response headers of sensitive pages, then build a quick HTML file with an iframe to the page. If it loads (and shows you logged in), demonstrate a click on something that matters.

## Open redirects

```text
https://shop.example/login?next=/account          ← intended
https://shop.example/login?next=https://evil.example/fake-login   ← open redirect
```

After login, the app redirects to whatever `next` says. On its own, this gives phishing credibility: the link really starts with `https://shop.example`. Chained, it's worse:

- **OAuth token theft:** if `redirect_uri` may point anywhere on `shop.example`, an open redirect on `shop.example` forwards the code or token to the attacker.
- **SSRF filter bypass:** a server that only fetches URLs on trusted domains follows the redirect to an internal address.
- **XSS:** `?next=javascript:alert(document.domain)` if the redirect is done in JavaScript (`location = next`).

### Validating redirects

Checks people write, and how they fail:

| Check | Bypass |
| --- | --- |
| Starts with `/` | `//evil.example` (protocol-relative), `/\evil.example` (some browsers treat `\` as `/`) |
| Contains `shop.example` | `https://evil.example/?shop.example`, `https://shop.example.evil.example` |
| Starts with `https://shop.example` | `https://shop.example.evil.example`, `https://shop.example@evil.example` |
| Domain blocklist | Any other domain |

```js
// ✅ Parse against your own origin and require the result to stay on it
function safeRedirect(next, fallback = '/') {
  try {
    const url = new URL(next, 'https://shop.example');
    return url.origin === 'https://shop.example' ? url.pathname + url.search + url.hash : fallback;
  } catch { return fallback; }
}
```

Even better: redirect to **named destinations** (`?next=account` → `/account` from a fixed map), or keep the return path in the session instead of the URL.

```quiz
? What stops a page from being clickjacked?
+ The Content-Security-Policy frame-ancestors directive (or X-Frame-Options)
- HTTPS
- A CAPTCHA
> The browser refuses to render the page inside a frame from a disallowed origin.

? A redirect check accepts any "next" value starting with "/". What gets through?
- /account
+ //evil.example
- /logout
> A URL starting with // is protocol-relative and points to another host.

? Why does an open redirect matter for OAuth?
+ If the redirect_uri allows any path on the domain, the open redirect forwards the authorization code or token to the attacker
- It doesn't affect OAuth
- It makes the login slower
> Redirect bugs are often the missing link in token-theft chains.
```
