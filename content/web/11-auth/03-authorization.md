---
title: Protecting Routes & Authorization
minutes: 25
---

Once you know **who** the user is, you have to check **what they're allowed to do** on every request. Broken access control is the #1 risk in the [OWASP Top 10](https://owasp.org/Top10/).

## The requireAuth middleware

```js middleware/auth.js
import { db } from '../db/index.js';

export function requireAuth(req, res, next) {
  const userId = req.session?.userId;        // (or read it from a verified JWT)
  if (!userId) return res.status(401).json({ error: 'Please log in' });

  const user = db.prepare('SELECT id, email, role FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(401).json({ error: 'Please log in' });

  req.user = user;                           // available in every later handler
  next();
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) return res.status(403).json({ error: 'Forbidden' });
  next();
};
```

```js
app.use('/api/notes', requireAuth, notesRouter);           // protect a whole router
app.get('/api/admin/stats', requireAuth, requireRole('admin'), getStats);
app.get('/api/auth/me', requireAuth, (req, res) => res.json(req.user));
```

## Ownership: the most common security bug

Logging in isn't enough. You must check that the user **owns** the resource:

```js
// ❌ IDOR (Insecure Direct Object Reference): any logged-in user can read ANY note by changing the id
router.get('/:id', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  res.json(note);
});

// ✅ Scope every query to the current user
router.get('/:id', (req, res) => {
  const note = db
    .prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.user.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});
```

Apply this to **every** query: list, read, update and delete. For UPDATE and DELETE, add `AND user_id = ?` too, and check `changes`.

:::tip 404 vs 403 for other people's data
When a user asks for someone else's private resource, returning **404** (rather than 403) avoids confirming that it exists.
:::

## Setting ownership on create

Always take the owner from the **server-side session**, never from the request body:

```js
// ❌ the client could send any user_id
const { title, user_id } = req.body;

// ✅
db.prepare('INSERT INTO notes (user_id, title) VALUES (?, ?)').run(req.user.id, title);
```

## Role-based access control (RBAC)

```sql
ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'));
```

Roles go on the **server**. Hiding the "Delete" button in the UI is a nice touch for users, but it isn't security. Attackers call your API directly.

## Front-end auth flow

```js
// Log in (the cookie is set by the server)
await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',            // send and receive cookies (needed for cross-origin)
  body: JSON.stringify({ email, password }),
});

// On app start: am I logged in?
const res = await fetch('/api/auth/me', { credentials: 'include' });
const user = res.ok ? await res.json() : null;
```

:::exercise Two-user test
Create two accounts. As user A, create a note and copy its id. Log in as user B and try to GET, PATCH and DELETE that note by id. Every attempt must fail with 404. Then try creating a note while sending `"user_id": <A's id>` in the body, and check who owns it.
:::

```quiz
? What is an IDOR vulnerability?
+ Accessing another user's data by changing an id in the request, because ownership isn't checked
- A type of SQL injection
- Forgetting to hash passwords
> Fix it by scoping every query to the current user.

? Where should the owner's id come from when creating a resource?
- The request body
- A hidden form field
+ The authenticated session or token on the server
> Never trust the client to say who it is.

? Is hiding an admin button in the UI enough to protect an admin feature?
- Yes
+ No, the server must check the role on every request
> Anyone can call your API with curl.
```
