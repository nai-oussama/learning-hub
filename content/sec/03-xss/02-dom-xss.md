---
title: DOM-Based XSS: Sources & Sinks
minutes: 25
---

In **DOM-based XSS**, the vulnerable code is the site's own JavaScript. It reads attacker-controllable data (a **source**) and passes it into a function that can run code or create HTML (a **sink**). The server may never see the payload at all, so server-side filters and logs don't help.

## Sources: where attacker data comes from

| Source | Example attacker URL |
| --- | --- |
| `location.hash` | `https://site/#<img src=x onerror=…>` (never sent to the server) |
| `location.search`, `URLSearchParams` | `https://site/?name=<svg onload=…>` |
| `location.href`, `document.URL` | Either of the above |
| `document.referrer` | The page the attacker linked from |
| `window.name` | Set by the attacker's page before navigating to yours |
| `postMessage` data | Sent by any window that holds a reference to yours |
| `localStorage`, cookies | If an attacker could write them earlier |
| API responses | If they contain other users' content |

## Sinks: where data becomes code

| Sink | Danger |
| --- | --- |
| `el.innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` | Parses HTML: event handlers run |
| `eval`, `new Function`, `setTimeout(string)`, `setInterval(string)` | Runs a string as JavaScript |
| `el.href`, `el.src`, `location = …`, `location.href = …`, `window.open` | A `javascript:` URL runs code |
| jQuery `$(html)`, `.html()`, `.append(string)` | Parse HTML |
| `el.setAttribute('on…', …)`, `srcdoc` | Event handlers, whole documents |

Safe alternatives: `textContent`, `innerText`, `createElement` + `setAttribute` for non-event attributes, `URL` parsing with a protocol check for links.

```playground Exploit a DOM XSS
--- html
<p>Welcome, <span id="name"></span>!</p>
<p><a id="back">← Back</a></p>
<p>Try these as the "URL" (this sandbox can't change its real address):</p>
<ul>
  <li><code>?name=Ana</code></li>
  <li><code>?name=&lt;img src=x onerror=console.log('💥 name sink')&gt;</code></li>
  <li><code>?name=Ana&amp;back=javascript:console.log('💥 href sink')</code> then click Back</li>
</ul>
<input id="url" size="60" value="?name=<img src=x onerror=console.log('💥 name sink')>"> <button id="go">Visit</button>
--- js
function page(search) {
  const params = new URLSearchParams(search);           // SOURCE
  document.querySelector('#name').innerHTML = params.get('name') || 'guest';   // ❌ SINK
  document.querySelector('#back').href = params.get('back') || '/';            // ❌ SINK
}
document.querySelector('#go').onclick = () => page(document.querySelector('#url').value);
page('?name=Ana');
```

The fixed version:

```js
const name = params.get('name') || 'guest';
document.querySelector('#name').textContent = name;              // ✅ text only

const back = params.get('back');
const url = back ? new URL(back, location.origin) : null;
document.querySelector('#back').href =
  url && url.origin === location.origin ? url.href : '/';        // ✅ same-origin links only
```

:::warning javascript: URLs
Checking that a link "starts with http" isn't enough if you check the raw string: `JavaScript:`, ` javascript:` (leading space), `java&#x09;script:` and `jav\tascript:` are all accepted by browsers in various places. Parse it with `new URL()` and check `url.protocol` is `http:` or `https:`, or better, restrict links to your own origin.
:::

## Frameworks and their escape hatches

Frameworks protect you until you opt out:

```jsx
// React
<div>{userBio}</div>                                   // ✅ escaped
<div dangerouslySetInnerHTML={{ __html: userBio }} />  // ❌ raw HTML
<a href={userWebsite}>site</a>                         // ⚠️ javascript: URLs: validate the protocol
```

```html
<!-- Vue -->
<p>{{ bio }}</p>          <!-- ✅ -->
<p v-html="bio"></p>      <!-- ❌ -->

<!-- Angular -->
<p>{{ bio }}</p>                  <!-- ✅ -->
<p [innerHTML]="bio"></p>         <!-- sanitized by Angular, but bypassSecurityTrustHtml() turns that off -->
```

When you review code, search for these escape hatches first. In a real codebase, `grep -rn "dangerouslySetInnerHTML\|v-html\|innerHTML\|bypassSecurityTrust\|eval(" src/` finds most XSS candidates in seconds.

## When you really need user HTML

Rich text editors, Markdown and email previews do need to render HTML from users. **Sanitize** it with a maintained library that parses the HTML and keeps only an allowlist of tags and attributes:

```js
import DOMPurify from 'dompurify';
el.innerHTML = DOMPurify.sanitize(userHtml);   // strips scripts, event handlers, javascript: URLs
```

Never write your own sanitizer with regular expressions. HTML parsing has too many edge cases, and every homemade sanitizer gets bypassed.

:::tip Trusted Types
Modern Chromium browsers support **Trusted Types**, a CSP feature that makes dangerous sinks like `innerHTML` throw unless they're given a value created by an approved policy. It turns DOM XSS from "hope we never forgot" into an error you see in testing. You'll meet it in the next-but-one lesson.
:::

```quiz
? Which line is a DOM XSS sink?
- el.textContent = location.hash
+ el.innerHTML = location.hash
- console.log(location.hash)
> innerHTML parses the string as HTML, so event handlers in it run.

? A payload in location.hash never reaches the server. What does that mean for defense?
+ Server-side filters, WAFs and logs never see it, so the fix must be in the client-side code
- It can't be exploited
- It's only exploitable in old browsers
> The fragment after # isn't sent in HTTP requests.

? A link is built with el.href = userUrl, after checking !userUrl.startsWith('javascript:'). Is it safe?
- Yes, that blocks javascript: URLs
+ No: JavaScript:, a leading space or an embedded tab still run; parse with new URL() and allow only http: and https:
> Blocklisting a raw string misses the many forms browsers accept. Parse it, then allowlist the protocol.
```
