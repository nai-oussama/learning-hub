---
title: Your First HTTP Server
minutes: 30
---

This is the moment you become a back-end developer: you'll write a program that **receives HTTP requests and sends responses**, which is exactly what servers do.

## HTTP refresher

Every request has a **method**, a **path**, **headers** and sometimes a **body**. Every response has a **status code**, **headers** and a **body**.

| Method | Meaning |
| --- | --- |
| `GET` | Read data |
| `POST` | Create something |
| `PUT` / `PATCH` | Replace / update something |
| `DELETE` | Delete something |

| Status | Meaning |
| --- | --- |
| `200 OK`, `201 Created`, `204 No Content` | Success |
| `301`, `302` | Redirect |
| `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found` | The client made a mistake |
| `500 Internal Server Error` | The server made a mistake |

## Hello, server

```js server.js
import http from 'node:http';

const server = http.createServer((req, res) => {
  console.log(req.method, req.url);
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from my server!');
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
```

```bash
node --watch server.js
```

Open `http://localhost:3000` in your browser. 🎉 `localhost` means "this computer", and `3000` is the port. Stop the server with `Ctrl + C`.

The callback runs **once for every request**:

- `req` (request): what the client sent, such as `req.method`, `req.url` and `req.headers`.
- `res` (response): what you send back, with `res.writeHead(status, headers)` and `res.end(body)`.

## Routing and JSON

```js server.js
import http from 'node:http';

const books = [
  { id: 1, title: 'Eloquent JavaScript' },
  { id: 2, title: "You Don't Know JS" },
];

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end('<h1>Book API</h1><a href="/api/books">See books</a>');
  }

  if (req.method === 'GET' && url.pathname === '/api/books') {
    return sendJson(res, 200, books);
  }

  const match = url.pathname.match(/^\/api\/books\/(\d+)$/);
  if (req.method === 'GET' && match) {
    const book = books.find((b) => b.id === Number(match[1]));
    return book ? sendJson(res, 200, book) : sendJson(res, 404, { error: 'Book not found' });
  }

  sendJson(res, 404, { error: 'Route not found' });
});

server.listen(3000, () => console.log('http://localhost:3000'));
```

## Reading a request body (POST)

The body arrives in **chunks** (as a stream), so you have to collect them:

```js
async function readBody(req) {
  let body = '';
  for await (const chunk of req) body += chunk;
  return body ? JSON.parse(body) : {};
}

// inside the handler (make the callback async):
if (req.method === 'POST' && url.pathname === '/api/books') {
  const data = await readBody(req);
  const book = { id: books.length + 1, title: data.title };
  books.push(book);
  return sendJson(res, 201, book);
}
```

## Testing your API

A browser can only easily make GET requests. To test the other methods:

```bash
curl http://localhost:3000/api/books
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title": "Clean Code"}'
```

Or use a GUI tool: the **Thunder Client** or **REST Client** extensions for VS Code, [Postman](https://www.postman.com), or [Bruno](https://www.usebruno.com).

:::note This is hard work, on purpose
Notice how much manual effort routing and body parsing take with plain `http`. That's exactly why frameworks like **Express** exist. Next module! Knowing what happens underneath makes you much better at using them.
:::

:::exercise Static file server
Make a server that serves files from a `public/` folder: `/` serves `public/index.html`, and `/style.css` serves `public/style.css`. Set the right `Content-Type` based on the file extension (`.html` → `text/html`, `.css` → `text/css`, `.js` → `text/javascript`), and return a 404 page for missing files. Watch out: block paths containing `..`, or someone could read any file on your computer!
:::

```quiz
? Which status code means "created successfully"?
- 200
+ 201
- 204
> 201 Created is the usual response to a successful POST.

? In http.createServer((req, res) => …), when does the callback run?
- Once, when the server starts
+ Once for every incoming request
- Only for GET requests
> Every request goes through the same handler, so you route by method and path.

? What does res.end() do?
+ Sends the body (if any) and finishes the response
- Stops the server
- Ends the request from the client's side
> Every request must eventually get res.end(), or the client waits forever.
```
