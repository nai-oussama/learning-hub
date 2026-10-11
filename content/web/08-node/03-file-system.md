---
title: Working with Files & Paths
minutes: 25
---

Browsers can't freely read your files. Node can. The `fs` (file system) module reads and writes files, and `path` builds file paths safely.

## Reading and writing with fs/promises

Use the **promise-based** API with `async`/`await`:

```js files.js
import { readFile, writeFile, appendFile, mkdir, readdir, rm } from 'node:fs/promises';

await writeFile('hello.txt', 'Hello, file system!\n');     // create or overwrite
await appendFile('hello.txt', 'Another line\n');           // add to the end
const text = await readFile('hello.txt', 'utf8');          // 'utf8' gives a string, not raw bytes
console.log(text);

await mkdir('data', { recursive: true });                  // like mkdir -p
const files = await readdir('.');                          // list a directory
console.log(files);

await rm('hello.txt');                                     // delete
```

(Top-level `await` works in ES modules. Otherwise, wrap your code in an `async function`.)

## Handling errors

Reading a file that doesn't exist throws an error with `code: 'ENOENT'` ("Error NO ENTry"):

```js
async function readJson(file, fallback) {
  try {
    const text = await readFile(file, 'utf8');
    return JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;   // the file doesn't exist yet: fine
    throw err;                                    // anything else is a real problem
  }
}
```

## JSON files as a tiny database

This is perfect for small tools and your first APIs:

```js store.js
import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('./data.json', import.meta.url); // a path relative to THIS file

export async function load() {
  try {
    return JSON.parse(await readFile(FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

export async function save(data) {
  await writeFile(FILE, JSON.stringify(data, null, 2)); // pretty-printed with 2 spaces
}
```

## The path module

Windows uses `\` in paths, while Mac and Linux use `/`. `path` handles the difference for you:

```js
import path from 'node:path';

path.join('data', 'users', 'ada.json');   // 'data/users/ada.json' (or 'data\\users\\ada.json' on Windows)
path.resolve('data.json');                // an absolute path from the current working directory
path.extname('photo.jpg');                // '.jpg'
path.basename('/a/b/photo.jpg');          // 'photo.jpg'
path.dirname('/a/b/photo.jpg');           // '/a/b'
```

### Paths relative to your file

Relative paths like `'data.json'` resolve from **where you ran `node`**, not from where the file lives. To build a path relative to the current file:

```js
import path from 'node:path';

const dataFile = path.join(import.meta.dirname, 'data.json'); // Node 20.11+
// In CommonJS, the equivalent is __dirname
```

## Sync vs async

`fs` also has synchronous versions, like `readFileSync`. They **block** everything else while they run. That's fine for scripts and startup config, but avoid them in servers, where they'd freeze every request.

:::exercise File organizer
Write `organize.js`, which takes a folder path as an argument and moves each file into a subfolder named after its extension (`images/`, `documents/`, `other/`). Use `readdir`, `path.extname`, `mkdir` with `{ recursive: true }` and `rename`. Test it on a folder of **copies**!
:::

```quiz
? Why pass 'utf8' to readFile?
+ So you get a string instead of a raw Buffer of bytes
- To make the read faster
- It's required for every file
> Without an encoding, you get a Buffer.

? What does the error code ENOENT mean?
- Permission denied
+ The file or directory doesn't exist
- The disk is full
> ENOENT = "Error NO ENTry".

? Why should servers avoid readFileSync?
- It's deprecated
+ It blocks the event loop, so no other requests can be handled while it runs
- It can't read JSON
> Use the async fs/promises API in servers.
```
