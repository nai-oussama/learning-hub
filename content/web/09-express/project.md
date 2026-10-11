---
title: Notes REST API
difficulty: Intermediate
time: 8–12 hours
summary: A production-style REST API for notes with Express, layered architecture, validation, filtering, pagination, error handling and JSON-file persistence.
---

Build the back end for a notes app. You'll **extend this same API** in the Database and Auth modules, and then build a React front end for it, so the structure you set up now pays off later.

## Data model

```json
{
  "id": "6f1c…",
  "title": "Learn Express",
  "content": "Middleware is just functions",
  "tags": ["learning", "backend"],
  "pinned": false,
  "createdAt": "2025-03-14T10:00:00.000Z",
  "updatedAt": "2025-03-14T10:00:00.000Z"
}
```

## Endpoints

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | Returns `{ status: "ok" }` |
| `GET` | `/api/notes` | Supports `?q=`, `?tag=`, `?pinned=true`, `?sort=createdAt` or `-createdAt`, `?page=&limit=` |
| `GET` | `/api/notes/:id` | `404` if missing |
| `POST` | `/api/notes` | Validated, returns `201` |
| `PATCH` | `/api/notes/:id` | Partial update, bumps `updatedAt` |
| `DELETE` | `/api/notes/:id` | Returns `204` |
| `GET` | `/api/tags` | Every tag in use, with counts |

## Requirements

### Architecture
- [ ] Folders: `routes/`, `controllers/`, `services/` (data logic), `middleware/`, `schemas/`, `utils/`
- [ ] Controllers handle HTTP only (req/res). Services hold the logic and data access and know nothing about Express
- [ ] Configuration comes from `.env` (`PORT`, `DATA_FILE`), with a `.env.example` committed

### Behavior
- [ ] Notes persist to a JSON file and survive restarts
- [ ] Zod validation on create and update, with helpful 400 responses listing each bad field
- [ ] Search (`q`) matches the title and content, case-insensitively
- [ ] Pagination returns `{ data, page, limit, total, totalPages }`
- [ ] A `HttpError` class, a 404 route handler and a centralized error handler. No stack traces leak to clients
- [ ] `helmet`, `cors` and `morgan` (logging only in development)

### Documentation & testing
- [ ] A `README.md` documenting every endpoint with example requests and responses
- [ ] A `requests.http` file (REST Client extension) or a Bruno/Postman collection covering every endpoint, including error cases

## Hints

:::tip Service layer example
```js services/notes.service.js
import { load, save } from '../utils/store.js';

export async function createNote(data) {
  const notes = await load();
  const now = new Date().toISOString();
  const note = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
  notes.push(note);
  await save(notes);
  return note;
}
```
Because services don't know about HTTP, swapping the JSON file for a real database in the next module only changes this layer.
:::

:::tip Pagination math
```js
const start = (page - 1) * limit;
const data = filtered.slice(start, start + limit);
const totalPages = Math.ceil(filtered.length / limit);
```
:::

## Stretch goals

- [ ] Rate limiting with `express-rate-limit`
- [ ] Soft delete: a `deletedAt` field, plus `POST /api/notes/:id/restore`
- [ ] Interactive API docs with Swagger/OpenAPI (`swagger-ui-express`)
- [ ] Serve a simple vanilla-JS front end from `public/` that uses the API
