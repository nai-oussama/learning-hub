---
title: Relationships & JOINs
minutes: 30
---

Real data is connected: users write posts, posts have comments, orders contain products. Relational databases model these connections with **foreign keys**, and query across them with **JOINs**.

## Why not put everything in one table?

```text
❌ orders (with the customer info duplicated on every row)
id | customer_name | customer_email   | product
1  | Ada           | ada@example.com  | Laptop
2  | Ada           | ada@example.com  | Mouse     ← if Ada changes her email, you must update every row
```

Instead, store each fact **once** and link tables together. This is called **normalization**.

## One-to-many

One user has many notes. Each note belongs to one user:

```sql
CREATE TABLE users (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE notes (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title   TEXT NOT NULL
);
```

`user_id` is a **foreign key**: it must match an existing `users.id`. `ON DELETE CASCADE` means that deleting a user also deletes their notes.

## Many-to-many

A note can have many tags, and a tag can be on many notes. You need a **join table**:

```text
notes            note_tags              tags
┌────┬───────┐   ┌─────────┬────────┐   ┌────┬──────────┐
│ id │ title │   │ note_id │ tag_id │   │ id │ name     │
│ 1  │ …     │◀──│ 1       │ 1      │──▶│ 1  │ work     │
│ 2  │ …     │   │ 1       │ 2      │   │ 2  │ urgent   │
└────┴───────┘   │ 2       │ 1      │   └────┴──────────┘
                 └─────────┴────────┘
```

```sql
CREATE TABLE note_tags (
  note_id INTEGER REFERENCES notes(id) ON DELETE CASCADE,
  tag_id  INTEGER REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (note_id, tag_id)
);
```

## JOINs

```sql
-- INNER JOIN: only the rows that match on both sides
SELECT notes.title, users.email
FROM notes
JOIN users ON users.id = notes.user_id;

-- LEFT JOIN: every row from the left table, even with no match (the right side is NULL)
SELECT users.email, COUNT(notes.id) AS note_count
FROM users
LEFT JOIN notes ON notes.user_id = users.id
GROUP BY users.id;
```

```text
INNER JOIN           LEFT JOIN
   ┌───┐┌───┐          ┌───┐┌───┐
   │ A ██ B │          │███████ B │
   └───┘└───┘          └───┘└───┘
  only the overlap     all of A + the matches from B
```

## Try it

```playground Relationships playground
--- sql
PRAGMA foreign_keys = ON;

CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE posts (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL
);
CREATE TABLE tags (id INTEGER PRIMARY KEY, name TEXT UNIQUE);
CREATE TABLE post_tags (
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

INSERT INTO users (id, name) VALUES (1, 'Ada'), (2, 'Alan'), (3, 'Grace');
INSERT INTO posts (user_id, title) VALUES
  (1, 'Notes on the Analytical Engine'),
  (1, 'Poetical science'),
  (2, 'Computing machinery and intelligence');
INSERT INTO tags (id, name) VALUES (1, 'math'), (2, 'ai'), (3, 'history');
INSERT INTO post_tags VALUES (1, 1), (1, 3), (3, 2), (3, 1);

-- Posts with their author
SELECT posts.title, users.name AS author
FROM posts JOIN users ON users.id = posts.user_id;

-- Every user with their post count (Grace has 0, so we need a LEFT JOIN)
SELECT users.name, COUNT(posts.id) AS posts
FROM users LEFT JOIN posts ON posts.user_id = users.id
GROUP BY users.id;

-- Posts with their tags (many-to-many through post_tags)
SELECT p.title, GROUP_CONCAT(t.name, ', ') AS tags
FROM posts p
JOIN post_tags pt ON pt.post_id = p.id
JOIN tags t ON t.id = pt.tag_id
GROUP BY p.id;

-- Try: delete user 1, then select all posts. What happened, and why?
```

## Designing a schema

1. List the **nouns** in your app: these become tables (users, notes, tags).
2. List each table's **attributes**: these become columns.
3. Work out the **relationships**: one-to-many means a foreign key on the "many" side, and many-to-many means a join table.
4. Add **constraints**: `NOT NULL`, `UNIQUE`, foreign keys.
5. Add **indexes** on columns you search or join by often:

```sql
CREATE INDEX idx_notes_user_id ON notes(user_id);
```

:::tip Draw it first
Sketch your tables and the arrows between them on paper, or use [dbdiagram.io](https://dbdiagram.io), before writing any SQL. Ten minutes of design saves hours of migrations.
:::

:::exercise Design a blog schema
Design and create tables for a blog: users, posts, comments (each belongs to a post and a user), and categories (a post has one category). Insert sample data, then write queries for: every post with its author and category; the comment count per post; and the 5 most recent comments with the commenter's name and the post title.
:::

```quiz
? Where does the foreign key go in a one-to-many relationship (user → posts)?
+ In the posts table, as user_id
- In the users table, as post_id
- In a separate join table
> The "many" side points to the "one" side.

? What's needed for a many-to-many relationship?
- Two foreign keys in one of the tables
+ A join table with foreign keys to both tables
- A JSON column
> For example, post_tags(post_id, tag_id).

? Which JOIN includes users who have no posts?
- INNER JOIN
+ LEFT JOIN (users on the left)
- No JOIN can do that
> LEFT JOIN keeps every row from the left table.
```
