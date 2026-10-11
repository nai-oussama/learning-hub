---
title: Designing REST APIs
minutes: 30
---

**REST** is a set of conventions for designing APIs around **resources** (users, posts, orders) and standard HTTP methods. Following REST makes your API predictable: other developers (and future you) can guess how it works.

## Resources and routes

For a resource like `notes`:

| Method | Path | Action | Success status |
| --- | --- | --- | --- |
| `GET` | `/api/notes` | List all notes | `200` |
| `GET` | `/api/notes/:id` | Get one note | `200` (or `404`) |
| `POST` | `/api/notes` | Create a note | `201` + the new note |
| `PATCH` | `/api/notes/:id` | Update some fields | `200` + the updated note |
| `PUT` | `/api/notes/:id` | Replace the whole note | `200` |
| `DELETE` | `/api/notes/:id` | Delete a note | `204` (no content) |

Conventions:

- Use **nouns**, not verbs: `/api/notes`, not `/api/getNotes`. The HTTP method is the verb.
- Use **plural** resource names.
- Nest related resources: `/api/users/7/notes`.
- Use the query string for filtering, sorting and paging: `/api/notes?tag=work&sort=-createdAt&page=2`.

## Building a full CRUD API

```js server.js
import express from 'express';
import { randomUUID } from 'node:crypto';

const app = express();
app.use(express.json());

let notes = [
  { id: randomUUID(), title: 'Learn REST', content: 'Resources + methods', done: false },
];

// LIST (with optional filtering)
app.get('/api/notes', (req, res) => {
  const { done, q } = req.query;
  let result = notes;
  if (done !== undefined) result = result.filter((n) => n.done === (done === 'true'));
  if (q) result = result.filter((n) => n.title.toLowerCase().includes(q.toLowerCase()));
  res.json(result);
});

// READ ONE
app.get('/api/notes/:id', (req, res) => {
  const note = notes.find((n) => n.id === req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

// CREATE
app.post('/api/notes', (req, res) => {
  const { title, content = '' } = req.body ?? {};
  if (!title) return res.status(400).json({ error: 'title is required' });
  const note = { id: randomUUID(), title, content, done: false };
  notes.push(note);
  res.status(201).json(note);
});

// UPDATE (partial)
app.patch('/api/notes/:id', (req, res) => {
  const note = notes.find((n) => n.id === req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  const { title, content, done } = req.body ?? {};
  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  if (done !== undefined) note.done = Boolean(done);
  res.json(note);
});

// DELETE
app.delete('/api/notes/:id', (req, res) => {
  const before = notes.length;
  notes = notes.filter((n) => n.id !== req.params.id);
  if (notes.length === before) return res.status(404).json({ error: 'Note not found' });
  res.sendStatus(204);
});

app.listen(3000, () => console.log('http://localhost:3000'));
```

:::note Only copy the fields you expect
Notice that PATCH copies **specific** fields, rather than doing `Object.assign(note, req.body)`. Otherwise a client could overwrite fields like `id` or `isAdmin`. This vulnerability is called **mass assignment**.
:::

## Organizing with Router

As the API grows, split the routes into files:

```text
src/
├── server.js
├── routes/
│   ├── notes.routes.js
│   └── users.routes.js
└── controllers/
    └── notes.controller.js
```

```js routes/notes.routes.js
import { Router } from 'express';
import * as notes from '../controllers/notes.controller.js';

const router = Router();

router.get('/', notes.list);
router.get('/:id', notes.getOne);
router.post('/', notes.create);
router.patch('/:id', notes.update);
router.delete('/:id', notes.remove);

export default router;
```

```js server.js
import notesRouter from './routes/notes.routes.js';
app.use('/api/notes', notesRouter);   // every route in the router is prefixed with /api/notes
```

## Consistent responses

Pick a format and stick to it. For example, errors could always look like `{ "error": "message" }` and lists could include paging info:

```json
{ "data": [ … ], "page": 1, "totalPages": 5 }
```

:::exercise Books API
Build a full CRUD API for `books` (`title`, `author`, `year`, `read`) using `Router` and a controller file. Support `GET /api/books?author=…&read=true` and `?sort=year`. Test every route with Thunder Client or curl, including the error cases (missing title, unknown id).
:::

```quiz
? Which is the most RESTful route for deleting user 5?
- POST /api/deleteUser?id=5
- GET /api/users/5/delete
+ DELETE /api/users/5
> The method is the verb and the path is the resource.

? What's the conventional status for a successful POST that created something?
- 200
+ 201
- 204
> 201 Created, usually returning the new resource.

? Why not just do Object.assign(note, req.body) in PATCH?
- It's too slow
+ Clients could overwrite fields they shouldn't, like id or role
- Object.assign doesn't work on objects
> Always whitelist the fields a client is allowed to change.
```
