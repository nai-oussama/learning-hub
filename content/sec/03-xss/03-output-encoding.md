---
title: Contexts & Output Encoding
minutes: 25
---

"Escape the output" is the right rule, but *how* you escape depends on **where** the data lands. HTML-encoding is perfect between tags and useless inside a `<script>` block or a `href`. Attackers look for the context first, then pick the payload; defenders do the same, then pick the encoder.

## The five common contexts

```html
<!-- 1. HTML body -->
<p>Hello, USER</p>

<!-- 2. HTML attribute -->
<input value="USER">
<div class=USER>                 <!-- unquoted: even worse -->

<!-- 3. URL in an attribute -->
<a href="USER">profile</a>

<!-- 4. Inside a script -->
<script>const name = 'USER';</script>

<!-- 5. Inside CSS -->
<div style="color: USER">
```

| Context | Breaking out looks like | Correct defense |
| --- | --- | --- |
| HTML body | `<img src=x onerror=…>` | HTML-encode `& < > " '` |
| Quoted attribute | `" onmouseover="…` or `"><svg onload=…>` | HTML-encode, **always quote** attributes |
| Unquoted attribute | ` onmouseover=…` (just a space) | Quote it. Then HTML-encode |
| URL attribute | `javascript:…` | Validate the scheme (or same origin), then encode |
| JS string | `';…;//` or `</script><script>…` | Don't. Pass data via JSON in a data attribute or `<script type="application/json">` |
| CSS | `red; background:url(…)` | Allowlist values (`/^#[0-9a-f]{6}$/i`) |

```playground One input, five contexts
--- html
<label>Your input: <input id="in" size="50" value='" autofocus onfocus="console.log(`💥 attribute`)'></label>
<button id="go">Render</button>
<p>Presets:
  <button class="p">&lt;img src=x onerror=console.log(`💥 body`)&gt;</button>
  <button class="p">" autofocus onfocus="console.log(`💥 attribute`)</button>
  <button class="p">javascript:console.log(`💥 url`)</button>
  <button class="p">';console.log(`💥 script`);//</button>
</p>
<label><input type="checkbox" id="enc"> HTML-encode everything</label>
<div id="out"></div>
--- css
#out > div { border: 1px solid #ccc; padding: 6px; margin: 6px 0; font: 13px monospace; }
--- js
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
document.querySelectorAll('.p').forEach((b) => b.onclick = () => { document.querySelector('#in').value = b.textContent; });

document.querySelector('#go').onclick = () => {
  const raw = document.querySelector('#in').value;
  const v = document.querySelector('#enc').checked ? esc(raw) : raw;
  const out = document.querySelector('#out');
  out.innerHTML = `
    <div>body: ${v}</div>
    <div>attribute: <input value="${v}"></div>
    <div>url: <a href="${v}">click me</a></div>`;
  // The script context: building JS source with the value inside a string
  try { new Function(`const name = '${v}'; console.log('script ran, name =', name)`)(); }
  catch (e) { console.log('script context error:', e.message); }
};
```

Run each preset with and without encoding. Notice that HTML-encoding stops the body and attribute payloads, but **not** the `javascript:` URL (it has no special characters to encode), and the script context breaks differently depending on the quotes.

## Data into JavaScript: the safe pattern

Never build JavaScript source code out of data. Put the data somewhere inert and *read* it:

```html
<!-- ✅ JSON in a non-executable script block. Escape "<" so "</script>" can't end it early. -->
<script id="data" type="application/json">{"name":"\u003c/script\u003e\u003cscript\u003e…"}</script>
<script>
  const { name } = JSON.parse(document.getElementById('data').textContent);
</script>

<!-- ✅ Or a data attribute (HTML-encoded like any attribute) -->
<div id="profile" data-name="Ana &amp; Ben"></div>
<script>const name = document.getElementById('profile').dataset.name;</script>
```

## Templates do it for you, mostly

Server templates auto-escape for the **HTML body and attribute** contexts:

```jinja
{# Jinja2 / Django #}
<p>{{ name }}</p>              {# ✅ escaped #}
<p>{{ name|safe }}</p>          {# ❌ raw #}
<a href="{{ url }}">x</a>       {# ⚠️ escaped, but javascript: still works #}
<script>var n = "{{ name }}";</script>   {# ⚠️ wrong context: use the json_script filter #}
```

The `⚠️` lines are where real XSS bugs hide in "safe" frameworks: the template escaped the value, just for the wrong context.

## Input validation still helps

Output encoding is the real fix, but validating input narrows what an attacker can send:

- A username matching `^[a-zA-Z0-9_]{3,20}$` can never contain a payload.
- A color picker should only accept `^#[0-9a-f]{6}$`.
- A website field should parse as an `http`/`https` URL.

Validate on the way in, encode on the way out. Do both.

:::exercise Find the context
In DVWA, set the security level to **Low** and try the *XSS (Reflected)* and *XSS (Stored)* pages. For each, inject `xss7z<>"'` first, view the page source, and work out the context before writing a payload. Then raise the level to **Medium** and figure out what the filter does by reading the response (and then the source, with *View Source* at the bottom of the page).
:::

```quiz
? User input is placed inside <a href="…"> and HTML-encoded. Which payload still works?
- "><script>…</script>
+ javascript:alert(document.domain)
- <img src=x onerror=…>
> It contains no characters that HTML-encoding changes. Validate the URL's scheme.

? What's the safest way to pass server data to a script on the page?
- Insert it into a JS string literal with quotes escaped
+ Serialize it as JSON into a <script type="application/json"> block (with < escaped) or a data attribute, then parse it
- Use eval on a JSON string
> Data stays data: it's parsed, never executed.

? Why must attribute values always be quoted?
+ Unquoted, a single space lets an attacker start a new attribute such as an event handler
- Browsers ignore unquoted attributes
- It's only a style rule
> In <div class=USER>, the input "x onmouseover=…" adds a new attribute without needing any special characters.
```
