---
title: Path Traversal & File Uploads
minutes: 30
---

Two features with the file system at their core, and a long history of turning into full server compromise: serving files by name, and accepting files from users.

## Path traversal

```js
// ❌ Download any invoice by file name
app.get('/download', (req, res) => {
  res.sendFile(path.join(__dirname, 'invoices', req.query.file));
});
```

`?file=../../../../etc/passwd` walks up out of `invoices/` and reads any file the server process can: configuration files with database passwords, `.env`, SSH keys, source code, `/proc/self/environ` with secrets in environment variables.

```playground Where does the path end up?
--- js
// A minimal POSIX path resolver, like path.resolve()
function resolve(base, input) {
  const parts = (input.startsWith('/') ? input : base + '/' + input).split('/');
  const out = [];
  for (const p of parts) { if (p === '..') out.pop(); else if (p && p !== '.') out.push(p); }
  return '/' + out.join('/');
}
const BASE = '/srv/app/invoices';
const strip = (s) => s.replace(/\.\.\//g, '');   // a "sanitizer" that removes ../ once
for (const f of ['1041.pdf', '../config.json', '../../../../etc/passwd', '/etc/shadow', 'reports/../../.env', '....//....//etc/passwd']) {
  const full = resolve(BASE, strip(f));
  const inside = full.startsWith(BASE + '/');
  console.log((inside ? '✅ inside ' : '💥 ESCAPED') + '  ' + JSON.stringify(f).padEnd(26) + ' → stripped ' + JSON.stringify(strip(f)).padEnd(20) + ' → ' + full);
}
```

Even with the `../` stripping "sanitizer" applied, absolute paths get through untouched, and `....//` turns back into `../` once the inner `../` is removed. Stripping doesn't work.

**Variations attackers try:** URL-encoded (`..%2f`), double-encoded (`..%252f`), backslashes on Windows (`..\..\`), absolute paths (`/etc/passwd`), null bytes in old runtimes (`../../etc/passwd%00.pdf`), and prefix tricks if you check `startsWith('/srv/app/invoices')` without the trailing slash (`/srv/app/invoices-backup/…`).

**The fix:**

```js
// ✅ Best: don't use user input as a path at all. Look up by id, store files under random names.
const doc = await db.get('SELECT stored_name FROM invoices WHERE id = ? AND user_id = ?', [id, userId]);
res.sendFile(path.join(INVOICE_DIR, doc.stored_name));

// ✅ If you must accept a name: allowlist its format, resolve, and check it stays inside the base
const name = req.query.file;
if (!/^[\w-]+\.pdf$/.test(name)) return res.sendStatus(400);
const full = path.resolve(INVOICE_DIR, name);
if (!full.startsWith(INVOICE_DIR + path.sep)) return res.sendStatus(400);
res.sendFile(full);
```

Also: archives. Extracting a zip whose entries are named `../../app/server.js` (**Zip Slip**) writes outside the target folder. Validate every entry's resolved path the same way.

## File uploads

Uploads combine several risks at once:

| Risk | Example |
| --- | --- |
| **Code execution** | Upload `shell.php` to a folder the web server executes: visit `/uploads/shell.php?cmd=id` |
| **Stored XSS** | Upload an `.html` or `.svg` file with a script, served from your origin |
| **Overwriting files** | A file name of `../../app/config.js` or `.htaccess` |
| **Denial of service** | A 10 GB upload; a "zip bomb"; an image that's 50,000 × 50,000 pixels when decoded |
| **Parser exploits** | Malicious images, PDFs or Office files targeting the processing library (ImageMagick's "ImageTragick") |
| **Malware hosting** | Your domain serving someone's malware |

**Bypasses of weak checks:**

- Only the extension is checked: `shell.php.jpg`, `shell.pHp`, `shell.php5`, `shell.phtml`, `shell.php%00.jpg`.
- Only the `Content-Type` header is checked: it's set by the client; send `image/png` with PHP inside.
- Only "magic bytes" are checked: a valid GIF header followed by PHP (`GIF89a<?php system($_GET['c']); ?>`) is both a GIF and a script.

**A safe upload pipeline:**

1. **Limit the size** at the proxy and in the app, before reading the whole body.
2. **Allowlist types** by checking the content, and for images, **re-encode** them (decode and save as a fresh PNG/JPEG with `sharp` or Pillow). This strips metadata and any embedded payload.
3. **Generate the stored name** (a random UUID plus your own extension). Never use the user's filename for storage; keep it only as display text.
4. **Store outside the web root**, ideally in object storage (S3, Vercel Blob…) on a **separate domain** (`usercontent.example`), so even an HTML file can't run scripts on your main origin.
5. **Serve with safe headers:** `Content-Type` you set, `X-Content-Type-Options: nosniff`, and `Content-Disposition: attachment` for anything that isn't an image you re-encoded.
6. **Scan** for malware if users share files with each other.
7. **Process in isolation:** run converters in a sandboxed worker with limits on time and memory.

:::exercise Upload challenges
In DVWA, beat *File Upload* at **Low** and **Medium** to get a PHP file executing. Then solve Juice Shop's **Upload Size** and **Upload Type** (★★★) challenges. For each, say which step of the safe pipeline above would have stopped it.
:::

```quiz
? A filter removes every "../" from a filename. How can it be bypassed?
+ ....// becomes ../ after the inner ../ is removed
- It can't be bypassed
- With a longer filename
> Stripping creates new bad input. Reject instead, or better, never use input as a path.

? Why serve user uploads from a separate domain?
- It's faster
+ An uploaded HTML or SVG file can't run scripts on your main origin
- To save disk space
> A separate origin turns stored XSS via uploads into a script on a domain with nothing worth stealing.

? Which check on an uploaded image is the strongest?
- The Content-Type header says image/png
- The extension is .png
+ The file is decoded and re-encoded into a new PNG by an image library
> Re-encoding produces a clean file that contains only pixels.
```
