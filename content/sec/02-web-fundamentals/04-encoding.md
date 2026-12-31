---
title: Encodings & Filter Evasion
minutes: 20
---

The same character can be written many ways: `<` is also `%3C`, `&lt;`, `&#60;`, `\u003c` and `\x3c`. Applications decode data at many layers, and a security filter that checks the data at one layer can be bypassed by encoding the payload for another. Understanding encoding is how you both find these bypasses and write code that isn't fooled by them.

## The encodings you'll meet

| Encoding | Example of `<script>` | Used in |
| --- | --- | --- |
| URL (percent) encoding | `%3Cscript%3E` | URLs, form bodies |
| Double URL encoding | `%253Cscript%253E` | Filters that decode once, apps that decode twice |
| HTML entities | `&lt;script&gt;` or `&#60;script&#62;` | HTML text and attributes |
| JavaScript escapes | `\u003cscript\u003e` or `\x3cscript\x3e` | JS strings, JSON |
| Base64 | `PHNjcmlwdD4=` | Tokens, cookies, data URLs |
| Hex | `3c7363726970743e` | Binary data, some databases |

```playground Encode and decode
--- js
const s = `<script>alert("hi") & 'bye'</script>`;

const htmlEncode = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t)));
const hex = (t) => [...new TextEncoder().encode(t)].map((b) => b.toString(16).padStart(2, '0')).join('');

console.log('original      ', s);
console.log('URL           ', encodeURIComponent(s));
console.log('double URL    ', encodeURIComponent(encodeURIComponent(s)));
console.log('HTML entities ', htmlEncode(s));
console.log('JSON / JS     ', JSON.stringify(s));
console.log('base64        ', b64(s));
console.log('hex           ', hex(s));

// Decoding is just as easy, which is why encoding is never security on its own
console.log('decoded b64   ', atob(b64(s)));
```

:::warning Encoding is not encryption
Base64 and hex hide nothing. A cookie like `eyJ1c2VyIjoiYW5hIiwicm9sZSI6InVzZXIifQ==` is just `{"user":"ana","role":"user"}`. If you find encoded data in a cookie or parameter, **decode it**, see whether it holds something worth changing (a role, a user id, a price), and check whether the server notices when you change it.
:::

## Why filters get bypassed

Here's a filter that tries to block path traversal by rejecting `../`:

```js
// ❌ Checks before decoding
app.get('/download', (req, res) => {
  const raw = req.originalUrl.split('?file=')[1];     // still percent-encoded
  if (raw.includes('../')) return res.status(400).send('Nope');
  res.sendFile(path.join(FILES, decodeURIComponent(raw)));
});
// ?file=..%2F..%2Fetc%2Fpasswd  passes the check, then decodes to ../../etc/passwd
```

The pattern is always the same: the **check** and the **use** see the data in different forms. The common variations:

- **Decode after the check:** the filter sees `%2e%2e%2f`, the file system sees `../`.
- **Double decoding:** the filter decodes once and sees `%2e%2e%2f`; a second decode produces `../`.
- **Case:** a filter blocks `<script>` but not `<ScRiPt>`.
- **Stripping instead of rejecting:** a filter removes `<script>`, so `<scr<script>ipt>` becomes `<script>`.
- **Unicode normalization:** the filter sees a fullwidth `＜` (U+FF1C) and lets it through; a later step normalizes it to `<`.
- **Alternative syntax:** a filter blocks `<script>`, but `<img src=x onerror=…>` runs code too.

```playground Break a blocklist
--- js
// A naive "XSS filter" that strips the word script, once, case-sensitively.
const filter = (s) => s.replace('<script>', '').replace('</script>', '');

const payloads = [
  '<script>steal()</script>',
  '<SCRIPT>steal()</SCRIPT>',
  '<scr<script>ipt>steal()</script>',
  '<img src=x onerror=steal()>',
  '<svg onload=steal()>',
];
for (const p of payloads) console.log(filter(p).includes('steal') && /<(script|img|svg)/i.test(filter(p)) ? '💥 bypass' : '🛡 blocked', '→', filter(p));
```

## The defender's rules

1. **Canonicalize first, then validate.** Decode input fully to the one form your code will use, then check that form.
2. **Allowlist, don't blocklist.** "Filenames are `[a-z0-9_-]+\.pdf`" can't be bypassed by encoding. "Filenames don't contain `../`" can.
3. **Encode for the output context, at the moment of output.** Data going into HTML gets HTML-encoded, into a URL gets URL-encoded, into SQL gets a parameter. You'll see this rule again and again.
4. **Reject, don't repair.** Stripping bad parts out of input creates new bad input.

:::exercise Decode a token
Log in to Juice Shop and copy the `token` from localStorage. It has three parts separated by dots. Base64-decode the first two parts (in Burp Decoder, or with `atob()` in the console after swapping `-` for `+` and `_` for `/`). What does the app store about you in it? You'll attack this token in the Sessions module.
:::

```quiz
? A filter rejects any request containing "../". Which input might still reach the file system as ../?
- ../
+ ..%2F (if the app decodes after checking)
- ..\\ on Linux
> When the check and the use see different encodings, the check can be bypassed.

? A cookie contains eyJyb2xlIjoidXNlciJ9. What should a tester do?
+ Base64-decode it, see it's {"role":"user"}, and test whether changing it to admin is accepted
- Ignore it, it's encrypted
- Report it as a vulnerability immediately
> Encoded isn't encrypted. Whether it's a bug depends on whether the server trusts a modified value.

? Which approach to validating a filename is hardest to bypass?
- Remove every ../ from it
- Reject it if it contains ../ or ..\\
+ Accept it only if it matches an allowlist pattern like ^[a-z0-9_-]+\.pdf$
> An allowlist defines what's good, so no clever encoding of something bad can match.
```
