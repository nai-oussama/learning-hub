---
title: Security Headers & Secure Configuration
minutes: 20
---

Many protections in this program come down to a few response headers. Set them once, at the edge or in middleware, and every page gets them. Missing them is the most common finding in any assessment, under OWASP's **Security Misconfiguration**.

## The headers that matter

| Header | Recommended value | Protects against |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Downgrade to HTTP, cookie theft on hostile networks |
| `Content-Security-Policy` | A strict, nonce-based policy (XSS module) plus `frame-ancestors 'none'` | XSS, clickjacking, data injection |
| `X-Content-Type-Options` | `nosniff` | Browsers guessing that an uploaded "image" is HTML or a script |
| `Referrer-Policy` | `strict-origin-when-cross-origin` (or `no-referrer`) | Tokens and private paths leaking in `Referer` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Injected or third-party code using powerful browser features |
| `Cross-Origin-Opener-Policy` | `same-origin` | Other windows getting a handle to yours (cross-window attacks, some side channels) |
| `Cross-Origin-Resource-Policy` | `same-origin` (for private resources) | Other sites embedding your resources |
| `Cache-Control` | `no-store` on pages with private data | Personal data stored in shared caches or the browser's back button |
| `X-Frame-Options` | `DENY` | Clickjacking in old browsers |

And headers to **remove**: `X-Powered-By`, detailed `Server` versions, and anything else that announces your stack.

```js
// Express: helmet sets sensible defaults for most of the list
import helmet from 'helmet';
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: { directives: { scriptSrc: ["'self'", (req, res) => `'nonce-${res.locals.nonce}'`] } },
  strictTransportSecurity: { maxAge: 63072000, includeSubDomains: true, preload: true },
}));
```

```json
// vercel.json: headers for every route of a static site
{
  "headers": [{
    "source": "/(.*)",
    "headers": [
      { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "Content-Security-Policy", "value": "frame-ancestors 'none'; object-src 'none'; base-uri 'none'" }
    ]
  }]
}
```

:::warning HSTS is hard to undo
`Strict-Transport-Security` makes browsers refuse plain HTTP for your domain for `max-age` seconds, and `preload` builds it into browsers themselves. Make sure **every** subdomain serves HTTPS before adding `includeSubDomains` and `preload`. Start with a short `max-age` and raise it.
:::

```playground Grade a set of headers
--- js
// Paste headers from DevTools → Network → a document request → Response Headers.
const raw = `
content-type: text/html; charset=utf-8
x-powered-by: Express
set-cookie: sid=abc123; Path=/
content-security-policy: script-src 'self' 'unsafe-inline'
`;

const h = Object.fromEntries(raw.trim().split('\n').map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()]; }));
const checks = [
  ['HSTS', () => /max-age=\d{7,}/.test(h['strict-transport-security'] || '')],
  ['CSP without unsafe-inline', () => h['content-security-policy'] && !/unsafe-inline/.test(h['content-security-policy'])],
  ['Framing blocked', () => /frame-ancestors/.test(h['content-security-policy'] || '') || /deny|sameorigin/i.test(h['x-frame-options'] || '')],
  ['nosniff', () => h['x-content-type-options'] === 'nosniff'],
  ['Referrer-Policy', () => !!h['referrer-policy']],
  ['No X-Powered-By', () => !h['x-powered-by']],
  ['Cookie HttpOnly + Secure + SameSite', () => !h['set-cookie'] || /httponly/i.test(h['set-cookie']) && /secure/i.test(h['set-cookie']) && /samesite/i.test(h['set-cookie'])],
];
for (const [name, ok] of checks) console.log(ok() ? '✅' : '❌', name);
```

## Misconfiguration beyond headers

The rest of "security misconfiguration" is a checklist of things left in the wrong state:

- [ ] **Debug mode off** in production (Django `DEBUG=False`, Flask debugger off: the Werkzeug console is remote code execution)
- [ ] **Generic error pages**: no stack traces, SQL errors or framework version banners
- [ ] **Default credentials changed** and sample apps, test pages and `phpinfo()` removed
- [ ] **Directory listing off**; no `.git/`, `.env`, `backup.zip`, `*.bak` or `*.map` files reachable by URL
- [ ] **Admin interfaces** (database admin, metrics, `/actuator`, Kubernetes dashboards) not exposed to the internet
- [ ] **Cloud storage** buckets private unless they're meant to be public
- [ ] **CORS** with an exact allowlist
- [ ] **TLS**: modern versions only (1.2+), valid certificates, HTTP redirects to HTTPS
- [ ] **Least privilege everywhere**: the app's database user, its cloud role, its container user (not root)

Run a quick external check with [securityheaders.com](https://securityheaders.com) or Mozilla's [HTTP Observatory](https://developer.mozilla.org/en-US/observatory) against your own sites.

```quiz
? What does X-Content-Type-Options: nosniff prevent?
+ The browser guessing a file's type from its content and, for example, running an "image" as a script
- Cross-site request forgery
- Cookie theft
> With nosniff, the browser respects the Content-Type you set.

? Why remove the X-Powered-By header?
- It slows the response
+ It tells attackers which framework and version to look up known vulnerabilities for
- Browsers reject it
> It's a small information leak, but a free one to close.

? Why be careful before adding includeSubDomains and preload to HSTS?
+ Every subdomain must work over HTTPS, and preloading is hard to reverse
- It disables cookies
- It breaks CSP
> A subdomain that only serves HTTP becomes unreachable for months.
```
