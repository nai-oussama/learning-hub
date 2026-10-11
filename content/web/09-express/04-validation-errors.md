---
title: Validation & Error Handling
minutes: 30
---

A production API has to survive bad input, missing data and bugs gracefully. Users should get clear error messages, and the server should **never** crash or leak internal details.

## Validate everything that comes in

Never trust `req.body`, `req.params` or `req.query`. Checking by hand gets messy quickly, so use a validation library. **Zod** is a popular choice:

```bash
npm install zod
```

```js schemas/note.schema.js
import { z } from 'zod';

export const createNoteSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(100),
  content: z.string().max(5000).default(''),
  tags: z.array(z.string()).max(10).default([]),
});

export const updateNoteSchema = createNoteSchema.partial(); // every field optional
```

### A reusable validation middleware

```js middleware/validate.js
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    return res.status(400).json({
      error: 'Validation failed',
      details: result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }
  req.body = result.data;   // cleaned data: trimmed, with defaults, unknown fields removed
  next();
};
```

```js
router.post('/', validate(createNoteSchema), notes.create);
router.patch('/:id', validate(updateNoteSchema), notes.update);
```

## Centralized error handling

Instead of `try`/`catch` with `res.status(500)` in every route, **throw** errors and handle them all in one place.

### 1. A custom error class

```js utils/HttpError.js
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
```

### 2. Throw from handlers

```js
export async function getOne(req, res) {
  const note = await db.findNote(req.params.id);
  if (!note) throw new HttpError(404, 'Note not found');
  res.json(note);
}
```

In **Express 5**, errors thrown in `async` handlers (and rejected promises) are passed to the error handler **automatically**. In Express 4 you had to wrap every handler in `try`/`catch` and call `next(err)`.

### 3. The 404 and error handlers (registered last!)

```js server.js
// …all your routes above…

// 404 for any route that wasn't matched
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Error handler: Express recognizes it by its FOUR parameters
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);          // log real bugs for yourself
  res.status(status).json({
    error: status >= 500 ? 'Something went wrong' : err.message,  // don't leak internals
  });
});
```

:::warning Don't leak stack traces
Sending `err.stack` or raw database errors to the client gives attackers a map of your system. Log the details on the server and send a generic message for 500 errors.
:::

## Test the unhappy paths

For every endpoint, try:

- Missing required fields, the wrong types, and fields that are far too long.
- Ids that don't exist, or that are malformed.
- Invalid JSON in the body. (`express.json()` responds with a 400 for you.)
- Extra fields that shouldn't be accepted.

```bash
curl -X POST localhost:3000/api/notes -H "Content-Type: application/json" -d '{"title": ""}'
# {"error":"Validation failed","details":[{"field":"title","message":"Title is required"}]}
```

:::exercise Harden your Books API
Add Zod validation for creating and updating books (`year` must be an integer between 1450 and the current year), a `HttpError` class, a 404 handler and an error handler. Confirm that no input you send can crash the server or return a stack trace.
:::

```quiz
? How does Express recognize error-handling middleware?
- It's named errorHandler
+ It takes four parameters: (err, req, res, next)
- It's registered with app.error()
> The four-argument signature is what marks it.

? Where should the error handler be registered?
- First, before every route
+ Last, after all the routes and other middleware
- It doesn't matter
> Errors flow forward to the next error handler after the point where they were thrown.

? What should a 500 response body contain?
- The full stack trace, to help users debug
+ A generic message, with the details logged on the server
- Nothing at all, ever
> Never expose internal details to clients.
```
