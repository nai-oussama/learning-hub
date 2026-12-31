---
title: Server-Side Request Forgery (SSRF)
minutes: 30
---

Lots of features make the **server** fetch a URL: link previews, "import from URL", webhooks, PDF generators that load images, avatar-by-URL, RSS readers. If an attacker controls the URL, they control where your server sends requests from *inside* your network, past the firewall, with your server's identity. That's **server-side request forgery**.

## Why it's dangerous

Your server can reach things the internet can't:

| Target | Example URL | What the attacker gets |
| --- | --- | --- |
| Cloud metadata | `http://169.254.169.254/latest/meta-data/iam/security-credentials/` | Temporary cloud credentials: often full account takeover |
| Internal admin panels | `http://localhost:8080/admin`, `http://10.0.0.5/` | Apps that trust "anything from inside" |
| Internal APIs and databases | `http://redis:6379/`, `http://elasticsearch:9200/_search` | Data, sometimes command execution |
| Other protocols | `file:///etc/passwd`, `gopher://…`, `dict://…` | Local files; raw bytes to internal services |
| Port scanning | `http://10.0.0.1:22` vs `:23` | A map of the internal network from response timing |

The 2019 Capital One breach, over 100 million records, started with an SSRF that read cloud credentials from the metadata service.

## The vulnerable code

```js
// ❌ "Fetch a preview of any link"
app.get('/api/preview', async (req, res) => {
  const r = await fetch(req.query.url);
  const html = await r.text();
  res.json({ title: html.match(/<title>(.*?)<\/title>/i)?.[1] });
});
```

`/api/preview?url=http://169.254.169.254/latest/meta-data/` returns whatever the metadata service says (if the code returned the body, or leaked it in an error).

## Blind SSRF

Often the response isn't shown. It's still useful to an attacker: point the URL at a server you control (Burp Collaborator, interactsh) to confirm the fetch happens, use timing to scan ports, and hit internal endpoints that *do* things on GET.

## Why blocklists fail

The obvious fix, "reject URLs with `localhost` or `169.254.169.254`," is bypassed in many ways:

```playground Many ways to write 127.0.0.1
--- js
// Every one of these reaches the loopback interface (or the metadata IP) on most systems.
const variants = [
  'http://127.0.0.1/', 'http://localhost/', 'http://127.1/', 'http://0/',
  'http://2130706433/',            // decimal
  'http://0x7f000001/',            // hex
  'http://0177.0.0.1/',            // octal
  'http://[::1]/', 'http://[::ffff:127.0.0.1]/',
  'http://169.254.169.254/', 'http://2852039166/',   // metadata, decimal
  'http://127.0.0.1.nip.io/',      // a public DNS name that resolves to 127.0.0.1
  'http://evil.example@127.0.0.1/',// userinfo: the host is after the @
];
// A typical naive filter: take the text between // and the next /, and compare it to a blocklist.
const naiveBlock = (u) => ['localhost', '127.0.0.1', '169.254.169.254'].includes(u.split('/')[2]);
for (const v of variants) {
  let host; try { host = new URL(v).hostname; } catch { host = '(invalid)'; }
  console.log((naiveBlock(v) ? '🛡 blocked ' : '💥 allowed ') + v.padEnd(34) + ' → URL parser sees host: ' + host);
}
```

Plus two harder ones:

- **Redirects:** the URL is a harmless external site that responds `302 Location: http://169.254.169.254/…`, and the HTTP client follows it.
- **DNS rebinding:** a domain that resolves to a public IP when you check it, and to `127.0.0.1` a second later when you fetch it.

## Defending against SSRF

Layer these, most important first:

1. **Don't fetch arbitrary URLs.** If you only need images from three providers, allowlist those hostnames exactly.
2. **Resolve, then check, then connect to that IP.** Resolve the hostname yourself, reject private, loopback, link-local and reserved ranges (both IPv4 and IPv6), and make the request to the **resolved IP** so DNS can't change in between. Re-check after every redirect, or disable redirects. Libraries like `ssrf-req-filter` / `request-filtering-agent` (Node) and `advocate` (Python) do this.
3. **Only allow `http:` and `https:`**, and expected ports.
4. **Network-level controls:** run fetchers in a separate network segment with egress rules that block internal ranges and the metadata IP.
5. **Harden the metadata service:** on AWS, require **IMDSv2**, which needs a `PUT` with a special header first, something most SSRF bugs can't do. GCP and Azure require a `Metadata-Flavor` / `Metadata` header.
6. **Don't return raw responses or detailed errors** to the user.

```js
// ✅ A sketch with request-filtering-agent: refuses private and reserved IPs, including after redirects
import { useAgent } from 'request-filtering-agent';
import fetch from 'node-fetch';

const u = new URL(req.query.url);
if (!['http:', 'https:'].includes(u.protocol)) return res.sendStatus(400);
const r = await fetch(u, { agent: useAgent(u.href), redirect: 'manual', size: 1_000_000, timeout: 5000 });
```

:::tip Where to look for SSRF
Any parameter that holds a URL or host: `url`, `uri`, `link`, `src`, `dest`, `redirect`, `callback`, `webhook`, `feed`, `image`, `avatar`, `host`, `domain`. Also less obvious places: PDF and HTML-to-image generators (an injected `<img src="http://169.254.169.254/…">` or `<iframe>`), SVG and XML parsers, file imports that accept URLs, and webhooks you configure in settings.
:::

```quiz
? Why is SSRF against a cloud server so dangerous?
+ The server can reach the metadata service, which can hand out cloud credentials
- It lets the attacker read cookies
- It's only dangerous for on-premises servers
> Metadata credentials can give access to storage, databases and more in the cloud account.

? A URL filter blocks "127.0.0.1" and "localhost". Which still reaches the loopback address?
- http://127.0.0.2.example.com
+ http://2130706433/
- http://example.com/127.0.0.1
> 2130706433 is 127.0.0.1 written as a decimal integer.

? What closes the DNS-rebinding hole in an SSRF check?
- Checking the hostname twice
+ Resolving once, validating the IP, and connecting to that same IP
- Using HTTPS
> If you resolve again when connecting, the answer can change between check and use.
```
