---
title: Middleware
minutes: 25
---

**Middleware** is the core idea of Express. A middleware is a function that sits *between* the incoming request and your route handler. It can inspect or modify the request, end the response early, or pass control along with `next()`.

```text
request ─▶ [logger] ─▶ [json parser] ─▶ [auth check] ─▶ [route handler] ─▶ response
             next()        next()          next() or 401
```

## Writing middleware

```js
function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - start}ms`);
  });
  next();   // ⚠️ pass control on, or the request hangs forever
}

app.use(logger);   // runs for EVERY request
```

A middleware must do one of two things:

1. Call `next()` to continue to the next middleware or route, **or**
2. Send a response (`res.json(...)`, `res.status(401)...`) to end the chain.

## Where middleware applies

```js
app.use(logger);                      // every request
app.use('/api', apiLimiter);          // only paths starting with /api
app.get('/admin', requireAdmin, handler);  // a single route
router.use(requireAuth);              // every route in this router
```

**Order matters.** Middleware runs in the order you register it. A body parser has to come *before* the routes that read `req.body`.

## Built-in and popular middleware

```js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';

app.use(helmet());               // sets security-related HTTP headers
app.use(cors());                 // allow requests from other origins (more on this later)
app.use(morgan('dev'));          // request logging
app.use(express.json());         // parse JSON bodies → req.body
app.use(express.urlencoded({ extended: true }));  // parse HTML form posts
app.use(express.static('public'));
```

```bash
npm install cors morgan helmet
```

## Adding data to the request

Middleware often attaches data for the handlers that come later. This is exactly how authentication works:

```js
function requireApiKey(req, res, next) {
  const key = req.get('x-api-key');
  if (key !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Invalid API key' });
  }
  req.client = { name: 'Mobile app' };   // available in the next handlers
  next();
}

app.get('/api/secret', requireApiKey, (req, res) => {
  res.json({ message: `Hello, ${req.client.name}` });
});
```

## Middleware factories

A function that **returns** middleware lets you configure it (closures in action!):

```js
function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

app.delete('/api/users/:id', requireAuth, requireRole('admin'), deleteUser);
```

:::exercise Write three middleware
1. `requestTimer`: adds an `X-Response-Time` header to every response.
2. `validateId`: for routes with `:id`, returns `400` if the id isn't a valid number.
3. `rateLimit(maxPerMinute)`: a factory that counts requests per IP (`req.ip`) in a `Map` and responds with `429 Too Many Requests` when the limit is exceeded.
:::

```quiz
? What happens if a middleware neither calls next() nor sends a response?
- Express calls next() automatically
+ The request hangs until it times out
- The server crashes
> Every middleware has to continue the chain or end it.

? Why must express.json() be registered before your routes?
+ Middleware runs in order, so req.body must be parsed before handlers read it
- It doesn't matter where you put it
- Routes can't use middleware otherwise
> Order of registration = order of execution.

? How do you apply a middleware to only ONE route?
- app.use(mw, '/route')
+ app.get('/route', mw, handler)
- You can't
> List middleware before the final handler in the route definition.
```
