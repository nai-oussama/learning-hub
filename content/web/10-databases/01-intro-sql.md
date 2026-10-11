---
title: Databases & SQL Basics
minutes: 30
---

JSON files work for small projects. But what about two users writing at the same time, millions of records, or fast searching? You need a **database**.

## Types of databases

| | Relational (SQL) | Document (NoSQL) |
| --- | --- | --- |
| Examples | **PostgreSQL**, MySQL, SQLite | MongoDB, Firestore |
| Data shape | **Tables** with rows and columns, like spreadsheets with strict rules | Flexible JSON-like documents |
| Relationships | First-class (foreign keys, JOINs) | Usually embedded or handled manually |
| Query language | **SQL** | Each database has its own API |

We'll focus on **SQL**. It's been the industry standard for 50 years, it's in almost every job posting, and the concepts carry over to every relational database. We'll use **SQLite**: the database is a single file, and there's no server to install.

## Tables, rows and columns

```text
users
┌────┬──────────────┬───────────────────┬────────────┐
│ id │ name         │ email             │ created_at │   ← columns (fields)
├────┼──────────────┼───────────────────┼────────────┤
│  1 │ Ada Lovelace │ ada@example.com   │ 2025-01-01 │   ← a row (record)
│  2 │ Alan Turing  │ alan@example.com  │ 2025-01-02 │
└────┴──────────────┴───────────────────┴────────────┘
```

Every table has a **primary key**, a column that uniquely identifies each row (usually `id`).

## Creating a table

```sql
CREATE TABLE users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE,
  age        INTEGER CHECK (age >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

**Constraints** protect your data: `NOT NULL` (required), `UNIQUE` (no duplicates), `CHECK` (a custom rule) and `DEFAULT` (an automatic value).

## CRUD in SQL

```sql
-- Create
INSERT INTO users (name, email, age) VALUES ('Ada', 'ada@example.com', 36);

-- Read
SELECT * FROM users;
SELECT name, email FROM users WHERE age > 30;

-- Update  ⚠️ without WHERE, EVERY row is updated!
UPDATE users SET age = 37 WHERE id = 1;

-- Delete  ⚠️ without WHERE, EVERY row is deleted!
DELETE FROM users WHERE id = 1;
```

## Try it: real SQL in your browser

This playground runs a real SQLite database. Edit the SQL and the results update. Try adding your own `INSERT`, then a `SELECT` with a `WHERE`.

```playground SQL playground
--- sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  age INTEGER,
  country TEXT
);

INSERT INTO users (name, email, age, country) VALUES
  ('Ada Lovelace', 'ada@example.com', 36, 'UK'),
  ('Alan Turing', 'alan@example.com', 41, 'UK'),
  ('Grace Hopper', 'grace@example.com', 85, 'USA'),
  ('Linus Torvalds', 'linus@example.com', 55, 'Finland'),
  ('Margaret Hamilton', 'margaret@example.com', 88, 'USA');

SELECT * FROM users;

SELECT name, age FROM users WHERE country = 'USA';

UPDATE users SET age = age + 1 WHERE name = 'Ada Lovelace';

SELECT name, age FROM users WHERE id = 1;

-- Try: INSERT a duplicate email and read the error.
```

## Filtering, sorting and limiting

```sql
SELECT * FROM users WHERE age >= 18 AND country = 'UK';
SELECT * FROM users WHERE country IN ('UK', 'USA');
SELECT * FROM users WHERE name LIKE 'A%';        -- starts with A (% = anything)
SELECT * FROM users WHERE age BETWEEN 30 AND 60;
SELECT * FROM users WHERE email IS NULL;          -- not "= NULL"!

SELECT * FROM users ORDER BY age DESC;            -- sort (ASC is the default)
SELECT * FROM users ORDER BY created_at DESC LIMIT 10 OFFSET 20;  -- pagination!
```

## Aggregates and grouping

```sql
SELECT COUNT(*) FROM users;
SELECT AVG(age), MIN(age), MAX(age) FROM users;

SELECT country, COUNT(*) AS total
FROM users
GROUP BY country
HAVING COUNT(*) > 1          -- like WHERE, but filters groups
ORDER BY total DESC;
```

```playground Queries practice
--- sql
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL, stock INTEGER);
INSERT INTO products (name, category, price, stock) VALUES
  ('Laptop', 'tech', 999.99, 5),
  ('Mouse', 'tech', 24.50, 120),
  ('Desk', 'furniture', 349.00, 12),
  ('Chair', 'furniture', 189.00, 0),
  ('Monitor', 'tech', 279.00, 18),
  ('Lamp', 'furniture', 45.00, 33);

-- 1. Products under $300, cheapest first
SELECT name, price FROM products WHERE price < 300 ORDER BY price;

-- 2. Out of stock?
SELECT name FROM products WHERE stock = 0;

-- 3. Count and average price per category
SELECT category, COUNT(*) AS items, ROUND(AVG(price), 2) AS avg_price
FROM products GROUP BY category;

-- Your turn: the total inventory value (price * stock) per category
```

:::exercise SQL drills
Using the products table above, write queries for:
1. The 3 most expensive products.
2. Products whose name contains "o".
3. The total number of items in stock.
4. Categories with an average price above $200.
5. A 10% price increase for every furniture item. Then SELECT to check the result.
:::

```quiz
? What happens if you run `DELETE FROM users;` with no WHERE?
- Nothing; WHERE is required
+ Every row in the table is deleted
- Only the first row is deleted
> Always double-check WHERE clauses on UPDATE and DELETE.

? How do you check for a missing value in SQL?
- WHERE email = NULL
+ WHERE email IS NULL
- WHERE email == undefined
> NULL isn't equal to anything, not even NULL. Use IS NULL.

? Which clause filters GROUPS after aggregation?
- WHERE
+ HAVING
- ORDER BY
> WHERE filters rows before grouping, and HAVING filters groups after it.
```
