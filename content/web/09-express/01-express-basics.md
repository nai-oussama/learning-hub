---
title: Express Basics
minutes: 25
---

**Express** is the most popular web framework for Node.js. It takes everything that was tedious with the raw `http` module (routing, parsing JSON, sending responses) and makes it a one-liner.

## Setup

```bash
mkdir express-intro && cd express-intro
npm init -y
npm install express
```

Add `"type": "module"` and a dev script to `package.json`:

```json package.json
{
  "type": "module",
  "scripts": {
    "dev": "node --watch --env-file-if-exists=.env server.js",
    "start": "node server.js"
  }
}
```

## Hello, Express

```js server.js
import express from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

Compare that to the raw `http` version. No `writeHead`, no URL parsing, no `if` chains.

## Routes

A route is **method + path + handler**:

```js
app.get('/about', (req, res) => res.send('About page'));
app.post('/messages', (req, res) => res.send('Created a message'));
app.put('/messages/:id', handler);
app.patch('/messages/:id', handler);
app.delete('/messages/:id', handler);
```

## Reading the request

```js
// Route parameters: /users/42
app.get('/users/:id', (req, res) => {
  req.params.id;        // '42' (always a string!)
});

// Query string: /search?q=pizza&limit=10
app.get('/search', (req, res) => {
  req.query.q;          // 'pizza'
  req.query.limit;      // '10'
});

// JSON body: needs the express.json() middleware
app.use(express.json());
app.post('/users', (req, res) => {
  req.body;             // { name: 'Ada', email: '…' }
});

// Headers
req.get('Authorization');
```

## Sending responses

```js
res.send('text or <h1>html</h1>');
res.json({ message: 'Hello' });           // sets Content-Type: application/json ✅
res.status(201).json(newUser);            // status code + JSON
res.status(404).json({ error: 'Not found' });
res.sendStatus(204);                      // a status with no body
res.redirect('/login');
res.sendFile(path.join(import.meta.dirname, 'public', 'index.html'));
```

## Serving static files

One line serves a whole folder of HTML, CSS, JS and images:

```js
app.use(express.static('public'));
// public/index.html → http://localhost:3000/
// public/style.css  → http://localhost:3000/style.css
```

Now your Express server can host your front end **and** an API at the same time.

## A complete mini example

```js server.js
import express from 'express';

const app = express();
app.use(express.json());
app.use(express.static('public'));

const quotes = [
  { id: 1, text: 'Talk is cheap. Show me the code.', author: 'Linus Torvalds' },
  { id: 2, text: 'First, solve the problem. Then, write the code.', author: 'John Johnson' },
];

app.get('/api/quotes', (req, res) => {
  res.json(quotes);
});

app.get('/api/quotes/random', (req, res) => {
  res.json(quotes[Math.floor(Math.random() * quotes.length)]);
});

app.get('/api/quotes/:id', (req, res) => {
  const quote = quotes.find((q) => q.id === Number(req.params.id));
  if (!quote) return res.status(404).json({ error: 'Quote not found' });
  res.json(quote);
});

app.post('/api/quotes', (req, res) => {
  const { text, author } = req.body;
  const quote = { id: quotes.length + 1, text, author };
  quotes.push(quote);
  res.status(201).json(quote);
});

app.listen(3000, () => console.log('http://localhost:3000'));
```

:::warning Route order matters
Express checks routes **top to bottom** and uses the first match. If `/api/quotes/:id` came before `/api/quotes/random`, then "random" would be treated as an `:id`!
:::

:::exercise Quotes API + front end
Build the example above. Then create `public/index.html` with a button that fetches `/api/quotes/random` and displays the quote, plus a form that POSTs a new quote. Your first full-stack app! 🎉
:::

```quiz
? How do you read the 42 in a GET /users/42 request with route /users/:id?
- req.query.id
+ req.params.id
- req.body.id
> Route parameters are in req.params. The query string is in req.query.

? Why is req.body undefined in your POST route?
+ You forgot app.use(express.json())
- POST requests don't have bodies
- You need to restart your computer
> The JSON body parser middleware must run before your routes.

? What does app.use(express.static('public')) do?
- Makes the public folder read-only
+ Serves the files in the public folder at matching URLs
- Prevents caching
> It's an easy way to host your front-end files.
```
