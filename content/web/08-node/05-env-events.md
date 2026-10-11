---
title: Environment Variables, Events & Streams
minutes: 20
---

Three more Node concepts you'll use in every real back end.

## Environment variables

Configuration that changes between environments (your laptop vs production), and **secrets** like database passwords and API keys, should **never** be hard-coded. They go in **environment variables**:

```js
const port = process.env.PORT || 3000;
const dbUrl = process.env.DATABASE_URL;
```

### .env files

Locally, keep them in a `.env` file:

```env .env
PORT=4000
DATABASE_URL=postgres://localhost/myapp
JWT_SECRET=change-me-to-something-long-and-random
```

Modern Node can load it directly, with no package needed:

```bash
node --env-file=.env server.js
```

```json package.json (scripts)
"dev": "node --watch --env-file=.env server.js"
```

:::warning .env stays out of Git
Add `.env` to `.gitignore`. Commit a `.env.example` file instead, with the variable names and fake values, so teammates know what they need to set.
:::

When you deploy, you'll set these variables in your hosting provider's dashboard.

## Events

Much of Node is built on the **EventEmitter**: objects that emit named events, which listeners react to. (`addEventListener` in the browser is the same idea.)

```js
import { EventEmitter } from 'node:events';

const orders = new EventEmitter();

orders.on('placed', (order) => {
  console.log(`📧 Sending confirmation for order #${order.id}`);
});
orders.on('placed', (order) => {
  console.log(`📦 Reserving stock for ${order.items.length} items`);
});

orders.emit('placed', { id: 42, items: ['book', 'pen'] });
```

HTTP servers, streams and many libraries are EventEmitters: `server.on('request', …)`, `req.on('data', …)`.

## Streams

Streams process data **piece by piece** instead of loading it all into memory. That's essential for big files, video and uploads:

```js
import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

// Compress a huge file using very little memory
await pipeline(
  createReadStream('huge-log.txt'),
  createGzip(),
  createWriteStream('huge-log.txt.gz'),
);
```

You've already used a stream: `req` in your HTTP server is a readable stream, and `res` is a writable one.

## The event loop, revisited

Node does slow I/O work (files, network, databases) **in the background** and runs your callbacks once it's done. That's how a single thread serves thousands of users. The golden rule: **don't block the event loop**. Avoid long synchronous loops and `*Sync` functions inside request handlers.

```js
// ❌ blocks every user for seconds
app.get('/report', (req, res) => {
  const data = fs.readFileSync('huge.csv');   // and then heavy processing…
});

// ✅ non-blocking
app.get('/report', async (req, res) => {
  const data = await fs.promises.readFile('huge.csv');
});
```

:::exercise Configurable server
Take your HTTP server from the last lesson. Read `PORT` and a `GREETING` from a `.env` file using `--env-file`, create a `.env.example`, and make sure `.env` is in `.gitignore`. Then add an EventEmitter that logs every request (`method`, `url`, time taken) from a separate `logger.js` module.
:::

```quiz
? Where should an API secret key live?
- In your JavaScript source code
- In package.json
+ In an environment variable (for example from a .env file that isn't committed)
> Secrets in code end up in Git history, and from there in leaks.

? What does `node --env-file=.env app.js` do?
+ Loads the variables from .env into process.env before running app.js
- Encrypts the .env file
- Creates a .env file
> It's built into Node 20.6+, so you don't need the dotenv package.

? Why are streams useful?
- They make code shorter
+ They process data in chunks without loading everything into memory
- They're the only way to read files
> Streams let a small server handle huge files.
```
