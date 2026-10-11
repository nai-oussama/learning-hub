---
title: Using a Database from Node.js
minutes: 30
---

Let's connect Express to a real database. We'll use **SQLite through `node:sqlite`**, which is built into Node 22.13 and later, so there's nothing to install. The patterns are identical for PostgreSQL and MySQL. Only the driver changes.

:::note Using an older Node version?
`npm install better-sqlite3` provides an almost identical API: `new Database('app.db')`, `db.prepare(sql).run/get/all`. (On some Node versions, `node:sqlite` prints an "experimental" warning. That's fine for learning.)
:::

## Connecting and creating the schema

```js db/index.js
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

const file = process.env.DB_FILE || path.join(import.meta.dirname, '..', 'app.db');
export const db = new DatabaseSync(file);

db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT NOT NULL,
    content    TEXT NOT NULL DEFAULT '',
    pinned     INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);
```

The database is the file `app.db`. Add `*.db` to `.gitignore`.

## Prepared statements and parameters

```js
const getNote = db.prepare('SELECT * FROM notes WHERE id = ?');
const note = getNote.get(5);              // one row, or undefined

const listNotes = db.prepare('SELECT * FROM notes ORDER BY created_at DESC');
const notes = listNotes.all();            // an array of rows

const insert = db.prepare('INSERT INTO notes (title, content) VALUES (?, ?)');
const result = insert.run('Hello', 'World');
result.lastInsertRowid;                   // the new id
result.changes;                           // the number of rows affected

// Named parameters
db.prepare('UPDATE notes SET title = :title WHERE id = :id').run({ id: 5, title: 'New' });
```

| Method | Returns | Use for |
| --- | --- | --- |
| `.get(...)` | The first row, or `undefined` | Fetching one thing |
| `.all(...)` | An array of rows | Lists |
| `.run(...)` | `{ changes, lastInsertRowid }` | INSERT, UPDATE, DELETE |

## ⚠️ SQL injection

**Never** build SQL by gluing user input into a string:

```js
// ❌ DANGEROUS
db.prepare(`SELECT * FROM users WHERE email = '${req.body.email}'`).get();
// If someone sends the email:  ' OR '1'='1
// the query becomes: SELECT * FROM users WHERE email = '' OR '1'='1'  → returns every user!
// Worse inputs can delete tables.

// ✅ SAFE: placeholders. The driver treats the value strictly as data, never as SQL
db.prepare('SELECT * FROM users WHERE email = ?').get(req.body.email);
```

SQL injection has been one of the most common and most damaging vulnerabilities on the web for decades. **Always use placeholders.**

:::warning Placeholders can't be used for identifiers
You can't use `?` for column or table names, or for `ASC`/`DESC`. If users can choose the sort column, check their choice against an allowlist:

```js
const SORTABLE = { created: 'created_at', title: 'title' };
const column = SORTABLE[req.query.sort] ?? 'created_at';
```
:::

## A repository / service module

Keep all the SQL in one place, behind simple functions:

```js services/notes.service.js
import { db } from '../db/index.js';

const stmts = {
  list: db.prepare('SELECT * FROM notes ORDER BY pinned DESC, created_at DESC LIMIT ? OFFSET ?'),
  count: db.prepare('SELECT COUNT(*) AS total FROM notes'),
  get: db.prepare('SELECT * FROM notes WHERE id = ?'),
  insert: db.prepare('INSERT INTO notes (title, content) VALUES (:title, :content)'),
  update: db.prepare(`UPDATE notes
    SET title = COALESCE(:title, title), content = COALESCE(:content, content), updated_at = datetime('now')
    WHERE id = :id`),
  remove: db.prepare('DELETE FROM notes WHERE id = ?'),
};

export function listNotes({ page = 1, limit = 20 } = {}) {
  const data = stmts.list.all(limit, (page - 1) * limit);
  const { total } = stmts.count.get();
  return { data, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export const getNote = (id) => stmts.get.get(id);

export function createNote({ title, content = '' }) {
  const { lastInsertRowid } = stmts.insert.run({ title, content });
  return getNote(lastInsertRowid);
}

export function updateNote(id, { title = null, content = null }) {
  const { changes } = stmts.update.run({ id, title, content });
  return changes ? getNote(id) : null;
}

export const deleteNote = (id) => stmts.remove.run(id).changes > 0;
```

Your controllers barely change. They call these functions instead of the JSON-file functions. That's the payoff of the service layer you built in the last project!

## Transactions

When several writes have to succeed or fail **together** (for example, moving money between two accounts), wrap them in a transaction:

```js
function transfer(fromId, toId, amount) {
  db.exec('BEGIN');
  try {
    db.prepare('UPDATE accounts SET balance = balance - ? WHERE id = ?').run(amount, fromId);
    db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(amount, toId);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');   // undo everything
    throw err;
  }
}
```

## Moving to PostgreSQL later

For production apps with many users, **PostgreSQL** is the most popular choice. Hosted options like [Neon](https://neon.tech) and [Supabase](https://supabase.com) have free tiers. The code looks very similar with the `pg` package:

```js
import pg from 'pg';
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const { rows } = await pool.query('SELECT * FROM notes WHERE id = $1', [id]);  // async, with $1 placeholders
```

Many teams also use an **ORM or query builder** ([Prisma](https://www.prisma.io), [Drizzle](https://orm.drizzle.team), Knex) for type safety and migrations. Learn plain SQL first. ORMs are much easier once you know what they generate.

:::exercise Wire up the database
Create the `db/index.js` and `notes.service.js` above in a fresh Express app, then build the 5 CRUD routes on top of them. Prove that SQL injection doesn't work: try creating a note with the title `'); DROP TABLE notes; --` and confirm it's saved as plain text.
:::

```quiz
? Which method returns ALL matching rows?
- .get()
+ .all()
- .run()
> .get() returns one row, and .run() is for writes.

? How do you prevent SQL injection?
- Remove quotes from user input
- Only use POST requests
+ Use parameterized queries (placeholders like ?)
> Placeholders keep data separate from SQL code.

? What does a transaction guarantee?
+ A group of statements either all succeed or are all rolled back
- Queries run faster
- Data is encrypted
> All-or-nothing: that's the "A" (Atomicity) in ACID.
```
