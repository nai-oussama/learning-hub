---
title: HTTP in Depth
minutes: 25
---

Every web attack is, in the end, an HTTP request. If you can read and write raw HTTP fluently, you can test anything, regardless of the framework, language or front end it's built with.

## Anatomy of a request

```http
POST /api/login?next=%2Fdashboard HTTP/1.1
Host: shop.lab
User-Agent: Mozilla/5.0
Content-Type: application/json
Cookie: lang=en; session=7f3a9c
Origin: https://shop.lab
Content-Length: 44

{"email":"ana@shop.lab","password":"hunter2"}
```

- **Request line:** the method, the path with its **query string**, and the protocol version.
- **Headers:** `Name: value` pairs. The server sees exactly what was sent; nothing stops a client from inventing or changing any of them.
- **A blank line**, then the **body**.

Each of these is an input an attacker controls. Testers routinely change all of them: the method, every query parameter, every header, every field of the body, and the `Content-Type` that says how to parse the body.

## Anatomy of a response

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Set-Cookie: session=91bd2e; Path=/; HttpOnly; Secure; SameSite=Lax
Cache-Control: no-store
X-Powered-By: Express

{"id":42,"email":"ana@shop.lab","role":"customer"}
```

Already there's something to note: `X-Powered-By: Express` tells an attacker exactly what framework to look up known bugs for. Leaks like this are called **information disclosure**, and response headers are full of them.

## Methods

| Method | Meaning | Security notes |
| --- | --- | --- |
| `GET` | Read | Must never change data: links, images and prefetchers trigger GETs without asking |
| `POST` | Create / act | The default for forms |
| `PUT` / `PATCH` | Replace / update | Often forgotten in authorization checks |
| `DELETE` | Delete | Same |
| `OPTIONS` | "What's allowed?" | Used by CORS preflight requests |
| `HEAD` | GET without the body | Sometimes skips checks that GET has |

:::tip Try the other methods
If `GET /api/users/42` is protected, try `PUT`, `PATCH`, `DELETE`, and even `HEAD` on the same path. Routing and authorization are often configured separately per method, and a missing check on one is a classic finding. Some frameworks also accept an override header like `X-HTTP-Method-Override: DELETE`.
:::

## Status codes tell you things

| Code | Means | What a tester learns |
| --- | --- | --- |
| `200` | OK | |
| `301`/`302` | Redirect | Where the app sends you, and sometimes the body of the page anyway |
| `400` | Bad request | Your input reached a parser; the message may say which one |
| `401` | Not authenticated | The route exists and needs a login |
| `403` | Forbidden | The route exists and you're not allowed: try another method, path or role |
| `404` | Not found | Maybe. Some apps return 404 for "not yours", others 403, which leaks what exists |
| `405` | Method not allowed | Lists the methods that **are** allowed in the `Allow` header |
| `500` | Server error | You broke something. Errors often reveal the technology, the query, or a file path |

## Headers attackers care about

| Header | Why it matters |
| --- | --- |
| `Host` | Some apps build links (like password-reset links!) from it, so a forged Host header can poison them |
| `X-Forwarded-For` | Some apps trust it for the client's IP, so attackers spoof it to dodge rate limits or IP allowlists |
| `Origin`, `Referer` | Used (sometimes wrongly) for CSRF protection |
| `Content-Type` | Decides which parser reads the body. Switching JSON to XML or form data can reach different code |
| `Cookie` / `Authorization` | Your identity. Remove them to check if a route really needs authentication |

## HTTP from code

The playground's JavaScript can build requests like any client. Try changing the method and headers and watch the output:

```playground Build a raw request
--- js
function raw({ method, url, headers = {}, body = '' }) {
  const u = new URL(url);
  const lines = [`${method} ${u.pathname}${u.search} HTTP/1.1`, `Host: ${u.host}`];
  for (const [k, v] of Object.entries(headers)) lines.push(`${k}: ${v}`);
  if (body) lines.push(`Content-Length: ${new TextEncoder().encode(body).length}`);
  return lines.join('\r\n') + '\r\n\r\n' + body;
}

console.log(raw({
  method: 'POST',
  url: 'https://shop.lab/api/cart?coupon=SAVE10',
  headers: {
    'Content-Type': 'application/json',
    'Cookie': 'session=7f3a9c',
    'X-Forwarded-For': '127.0.0.1',   // the server can't verify this
  },
  body: JSON.stringify({ productId: 7, quantity: -100 }),
}));
```

## HTTPS

HTTPS is HTTP inside **TLS**, which gives you encryption (nobody on the network can read it), integrity (nobody can change it) and authentication (you're really talking to `shop.lab`). It protects data **in transit**. It does nothing about what the server does with the data, so every attack in this program works just as well over HTTPS.

:::exercise Read your own traffic
With your proxy running, log in to Juice Shop. In the login request, find the method, the `Content-Type`, and the body. In the response, find every header that reveals something about the server. Then send the request to Repeater and send it again with the `Content-Type` changed to `text/plain`. What happens?
:::

```quiz
? Which part of an HTTP request can an attacker control?
- Only the body
- The body and query string, but not headers
+ All of it: method, path, query, headers and body
> The client builds the whole request. Nothing in it can be trusted.

? A route returns 403 for GET. What's a sensible next test?
+ Try other methods like PUT, PATCH, DELETE and HEAD on the same path
- Give up, the route is protected
- Send the same GET request faster
> Authorization is sometimes only checked for some methods.

? An app uses the X-Forwarded-For header to rate-limit logins by IP. What's the problem?
- None, it's a standard header
+ Clients can set it to anything, so an attacker sends a new value with each request
> Only trust X-Forwarded-For when it's set by your own proxy, and strip any value the client sent.
```
