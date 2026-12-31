---
title: postMessage & Prototype Pollution
minutes: 25
---

Two bugs that live entirely in JavaScript, and grow in importance as more logic moves into the browser.

## postMessage

`window.postMessage` lets windows from different origins talk: an embedded payment widget tells the page "paid", a popup login sends a token back to its opener, a chat widget receives settings. It's safe when both sides check who they're talking to, and a gift to attackers when they don't.

```js
// ❌ Receiver: accepts messages from any origin and writes them into the page
window.addEventListener('message', (e) => {
  document.getElementById('banner').innerHTML = e.data.html;      // DOM XSS from any site
  if (e.data.token) localStorage.token = e.data.token;              // token injection
});

// ❌ Sender: sends a secret to whatever window is there, whatever its origin now is
popup.postMessage({ token }, '*');
```

An attacker's page can open or frame the vulnerable page and send it messages. If the page sends secrets with target origin `'*'`, the attacker's page can navigate the frame or popup to its own origin and receive them.

```js
// ✅ Receiver: check the origin exactly, then treat the data as untrusted
window.addEventListener('message', (e) => {
  if (e.origin !== 'https://pay.example') return;
  if (typeof e.data?.status !== 'string') return;
  document.getElementById('banner').textContent = e.data.status;
});

// ✅ Sender: name the exact origin that may receive it
popup.postMessage({ token }, 'https://app.example');
```

The same origin-check mistakes as CORS appear here: `e.origin.includes('example.com')`, `indexOf`, unanchored regexes.

```playground An unchecked message listener
--- html
<div id="banner">Waiting for the payment widget…</div>
<iframe id="evil" style="display:none"></iframe>
--- js
// The vulnerable page's listener
addEventListener('message', (e) => {
  console.log('message from origin', JSON.stringify(e.origin));
  document.getElementById('banner').innerHTML = e.data;           // ❌ no origin check, raw HTML
});

// An "attacker" frame with a different (opaque) origin sends a message to this window
document.getElementById('evil').srcdoc = `<script>
  parent.postMessage('<img src=x onerror="document.body.style.background=\\'crimson\\'; console.log(\\'💥 XSS via postMessage\\')">', '*');
<\/script>`;
```

**Finding these:** in DevTools, search the page's scripts for `addEventListener('message'` and `onmessage`, and check each listener for an origin check and dangerous sinks. The browser extension **PostMessage-tracker** and DOM Invader (built into Burp's browser) log every message and listener.

## Prototype pollution

In JavaScript, objects inherit properties from `Object.prototype`. If attacker-controlled keys can reach it, a property set there appears on **every** object that doesn't define its own:

```js
const user = {};
user.isAdmin;                         // undefined
({}).__proto__.isAdmin = true;        // pollute the shared prototype
user.isAdmin;                         // true  ← and on every other object too
```

The usual entry point is a recursive merge or a "set by path" utility fed with parsed JSON or query strings:

```playground Polluting Object.prototype
--- js
function merge(target, source) {                      // ❌ a naive deep merge
  for (const key in source) {
    if (typeof source[key] === 'object' && source[key] !== null) {
      target[key] = target[key] || {};
      merge(target[key], source[key]);
    } else target[key] = source[key];
  }
  return target;
}

const defaults = { theme: 'light' };
const userPrefs = JSON.parse('{"theme":"dark","__proto__":{"isAdmin":true}}');   // from the request
merge(defaults, userPrefs);

const session = { user: 'ana' };
console.log('session.isAdmin =', session.isAdmin, '(this object never had that property!)');
if (session.isAdmin) console.log('💥 admin check passed for every user');

// Clean up so the rest of this page isn't affected
delete Object.prototype.isAdmin;
```

In the browser, prototype pollution usually becomes **DOM XSS** through a "gadget": library code that reads an option the page never set, like `config.innerHTML` or `options.src`, and now finds the attacker's value on the prototype. Pollution through the URL (`?__proto__[x]=y` or `#constructor[prototype][x]=y`) is common in older query-string parsers. On the server (Node), gadgets in templating engines and `child_process` options have led to remote code execution.

**Fixes:**

- Never merge untrusted objects with naive recursive merges. Validate input with a schema first; keep the libraries (lodash, jQuery's `extend`, query-string parsers) updated.
- Block dangerous keys in path-setting code: `__proto__`, `constructor`, `prototype`.
- Use `Object.create(null)` or `Map` for dictionaries built from user input.
- Defense in depth: `Object.freeze(Object.prototype)` at startup (test that your dependencies tolerate it), or Node's `--disable-proto=delete`.

```quiz
? What must a message event listener check before using e.data?
+ That e.origin is exactly an origin it trusts
- That e.data is a string
- Nothing, postMessage is same-origin only
> Any window that holds a reference to yours can send it a message.

? Why is postMessage(secret, '*') dangerous?
- It's slower
+ Whatever page the target window currently shows, from any origin, receives the secret
- It sends the message to every tab
> Name the exact target origin so the browser drops the message if the window has navigated elsewhere.

? How does a polluted Object.prototype turn into XSS in the browser?
+ Library code reads an option the page never set, finds the attacker's value on the prototype, and passes it to a dangerous sink
- The browser runs Object.prototype as a script
- It doesn't; prototype pollution only affects servers
> These library code paths are called gadgets.
```
