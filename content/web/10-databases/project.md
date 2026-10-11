---
title: Notes API with a Real Database
difficulty: Intermediate
time: 6–10 hours
summary: Migrate your Notes REST API from a JSON file to SQLite, with a proper schema, many-to-many tags, full-text search, pagination and transactions.
---

Upgrade your Notes API from the Express module so it uses a real SQL database. If you built a clean service layer, most of your code stays the same, and that's the point.

## Schema

```text
notes (id, title, content, pinned, created_at, updated_at)
tags  (id, name UNIQUE)
note_tags (note_id → notes.id, tag_id → tags.id)   PRIMARY KEY (note_id, tag_id)
```

## Requirements

### Database
- [ ] A `db/schema.sql` file with every `CREATE TABLE` / `CREATE INDEX`, applied at startup (`CREATE … IF NOT EXISTS`)
- [ ] Foreign keys enabled, and `ON DELETE CASCADE` on `note_tags`
- [ ] Indexes on `note_tags(tag_id)` and `notes(created_at)`
- [ ] A `npm run seed` script that resets the database and inserts realistic sample data

### API (same endpoints as before)
- [ ] Every query uses placeholders. No string-built SQL with user input
- [ ] Creating or updating a note with `tags: ["a", "b"]` creates any missing tags and links them, **inside a transaction**
- [ ] Each note in a response includes its `tags` array
- [ ] Filtering by tag (`?tag=work`) uses a JOIN
- [ ] Search (`?q=`) uses `LIKE` on the title and content
- [ ] Sorting uses an allowlist (`?sort=created`, `-created`, `title`)
- [ ] Pagination with `LIMIT`/`OFFSET`, returning `{ data, page, limit, total, totalPages }`
- [ ] `GET /api/tags` returns the tags with their note counts (`LEFT JOIN` + `GROUP BY`)

### Quality
- [ ] SQL lives only in the service/repository layer
- [ ] `app.db` is in `.gitignore`, and `DB_FILE` comes from `.env`
- [ ] The README explains how to set up, seed and run the project

## Hints

:::tip Fetching tags for many notes efficiently
Avoid running one query per note (the "N+1 problem"). Fetch the page of notes, then get all their tags in a single query with `WHERE note_id IN (…)`, or use `GROUP_CONCAT`:
```sql
SELECT n.*, GROUP_CONCAT(t.name) AS tags
FROM notes n
LEFT JOIN note_tags nt ON nt.note_id = n.id
LEFT JOIN tags t ON t.id = nt.tag_id
GROUP BY n.id
```
Then split the comma-separated string in JavaScript.
:::

:::tip Upserting tags
```sql
INSERT INTO tags (name) VALUES (?) ON CONFLICT(name) DO NOTHING;
SELECT id FROM tags WHERE name = ?;
```
:::

## Stretch goals

- [ ] Full-text search with SQLite's FTS5 extension
- [ ] Migrations: numbered `.sql` files plus a `migrations` table that records which ones have run
- [ ] Switch to PostgreSQL (Neon or Supabase free tier) using the `pg` package. Your service layer is the only thing that should change
