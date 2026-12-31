---
title: SQL Injection
minutes: 30
---

**SQL injection** (SQLi) happens when user input is pasted into a SQL query as text, so the input can change the query's *structure* instead of just its values. It's over 25 years old, it's still found every week, and a single SQLi bug can hand an attacker the entire database.

## How it happens

```js
// ❌ String concatenation: the input becomes part of the SQL code
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const sql = `SELECT * FROM users WHERE email = '${email}' AND password = '${password}'`;
  const user = await db.get(sql);
  if (user) return logIn(res, user);
  res.status(401).send('Invalid login');
});
```

Now log in with the email `admin@shop.lab'--` and any password. The server builds:

```sql
SELECT * FROM users WHERE email = 'admin@shop.lab'--' AND password = 'whatever'
```

The `'` closes the string, and `--` turns the rest of the line into a comment. The password check is gone. You're the admin.

Run the queries the server would build, against a real SQLite database:

```playground The queries the server builds
--- sql
CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, password TEXT, role TEXT);
INSERT INTO users VALUES
  (1, 'admin@shop.lab', 'S3cure!Admin', 'admin'),
  (2, 'ana@shop.lab',   'hunter2',      'customer'),
  (3, 'ben@shop.lab',   'letmein',      'customer');

-- (In the injected queries below, the -- comment swallows the rest of the line,
--  so a lone ; on the next line ends the statement.)

-- Normal login: email = ana@shop.lab, password = hunter2
SELECT id, email, role FROM users WHERE email = 'ana@shop.lab' AND password = 'hunter2';

-- email = admin@shop.lab'--      (the password check is commented out)
SELECT id, email, role FROM users WHERE email = 'admin@shop.lab'--' AND password = 'x'
;

-- email = ' OR 1=1--             (every row matches; most apps log you in as the first: the admin)
SELECT id, email, role FROM users WHERE email = '' OR 1=1--' AND password = 'x'
;
```

## Getting data out: UNION

Login bypass is just the start. When a query's results are shown on the page, **UNION** lets the attacker append the results of their own query:

```text
/products?category=Gifts' UNION SELECT email, password, NULL FROM users--
```

```playground UNION-based extraction
--- sql
CREATE TABLE products (name TEXT, price REAL, category TEXT);
CREATE TABLE users (email TEXT, password TEXT);
INSERT INTO products VALUES ('Mug', 9.5, 'Gifts'), ('Poster', 14, 'Gifts'), ('Laptop', 999, 'Tech');
INSERT INTO users VALUES ('admin@shop.lab', 'S3cure!Admin'), ('ana@shop.lab', 'hunter2');

-- The app's query: SELECT name, price, category FROM products WHERE category = '<input>'

-- Step 1: find the number of columns (ORDER BY 4 errors, so there are 3)
SELECT name, price, category FROM products WHERE category = 'Gifts' ORDER BY 3--'
;

-- Step 2: learn the schema (SQLite keeps it in sqlite_master; MySQL/Postgres use information_schema)
SELECT name, price, category FROM products WHERE category = 'x' UNION SELECT name, sql, type FROM sqlite_master--'
;

-- Step 3: dump the users table into the product list
SELECT name, price, category FROM products WHERE category = 'Gifts' UNION SELECT email, password, 'leaked' FROM users--'
;
```

The attacker's steps are always the same: **find the injection point, work out the column count, learn the schema, extract.**

## Every part of a query can be injectable

- `WHERE` values (strings and numbers: `?id=1 OR 1=1` needs no quote at all)
- `ORDER BY` columns (`?sort=price`): can't use parameters, so often concatenated
- Table or column names chosen by the user
- `LIMIT` and `OFFSET`
- `INSERT` and `UPDATE` values (`', role='admin` in a profile update)
- Anything in a raw query inside an ORM

## The fix: parameterized queries

Send the SQL **structure** and the **values** to the database separately. The database never parses the values as SQL, so there's nothing to inject into:

```js
// ✅ Node (pg, mysql2, better-sqlite3 all work the same way)
const user = await db.get(
  'SELECT * FROM users WHERE email = ? AND password_hash = ?', [email, hash]);
```

```python
# ✅ Python DB-API
cur.execute("SELECT * FROM users WHERE email = %s", (email,))
```

```java
// ✅ Java JDBC
PreparedStatement ps = conn.prepareStatement("SELECT * FROM users WHERE email = ?");
ps.setString(1, email);
```

Parameters only work for **values**. For identifiers like a sort column, use an allowlist:

```js
const SORTS = { price: 'price', name: 'name', newest: 'created_at DESC' };
const orderBy = SORTS[req.query.sort] ?? 'name';                       // ✅ never user text
const rows = await db.all(`SELECT * FROM products ORDER BY ${orderBy}`);
```

:::warning ORMs aren't automatically safe
ORMs parameterize their normal methods, but every one of them has a raw-SQL escape hatch: `sequelize.query()`, `knex.raw()`, Prisma's `$queryRawUnsafe`, Django's `.raw()` and `.extra()`, SQLAlchemy's `text()`. Concatenating into those is just as vulnerable. Prisma's tagged template ``$queryRaw`… ${value}` `` *is* parameterized; `$queryRawUnsafe` is not.
:::

:::tip Escaping is not the fix
"Escape the quotes" was the advice in the 2000s. It fails for numeric parameters (no quotes to escape), for some character encodings, and every time someone forgets. Parameters make the bug impossible instead of avoided.
:::

```quiz
? An app runs SELECT * FROM items WHERE id = ${req.query.id}. Which input dumps every row?
- id=1'--
+ id=1 OR 1=1
- id=%27
> The value isn't quoted, so the attacker doesn't need a quote: plain SQL keywords are enough.

? Why can't you use a parameter for ORDER BY ${column}?
+ Parameters bind values, not identifiers; use an allowlist that maps user choices to fixed column names
- You can, it works the same way
- ORDER BY isn't injectable
> The database must know the query's structure, including which column to sort by, before values are bound.

? What does UNION let an attacker do?
- Delete tables
+ Append the results of their own SELECT to the results the page already shows
- Bypass the login only
> It's the classic way to read other tables when the page displays query results.
```
