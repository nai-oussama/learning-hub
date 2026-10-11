---
title: NoSQL & MongoDB (Overview)
minutes: 15
---

You'll come across **MongoDB** often, especially in "MERN stack" tutorials (Mongo, Express, React, Node). Here's what it is, how it differs from SQL, and when to choose it.

## Documents instead of rows

MongoDB stores **documents** (JSON-like objects) in **collections**, rather than rows in tables:

```json
{
  "_id": "65f1c2…",
  "title": "Learn MongoDB",
  "tags": ["database", "nosql"],
  "author": { "name": "Ada", "email": "ada@example.com" },
  "comments": [
    { "text": "Great!", "by": "Alan" }
  ]
}
```

- There's no fixed schema by default: documents in the same collection can have different fields.
- Related data is often **embedded** (like the `comments` above) rather than JOINed.

## Quick comparison

| SQL | MongoDB |
| --- | --- |
| Database → Table → Row | Database → Collection → Document |
| Strict schema | Flexible schema |
| JOINs | Embedding, or `$lookup` |
| `SELECT * FROM notes WHERE pinned = 1` | `db.notes.find({ pinned: true })` |

## Using it from Node with Mongoose

**Mongoose** adds schemas and validation on top of MongoDB:

```js
import mongoose from 'mongoose';

await mongoose.connect(process.env.MONGODB_URI);

const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    tags: [String],
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true },   // adds createdAt / updatedAt
);

const Note = mongoose.model('Note', noteSchema);

const note = await Note.create({ title: 'Hello', tags: ['intro'] });
const pinned = await Note.find({ pinned: true }).sort({ createdAt: -1 }).limit(10);
await Note.findByIdAndUpdate(id, { title: 'Updated' }, { new: true });
await Note.findByIdAndDelete(id);
```

You can get a free hosted cluster from [MongoDB Atlas](https://www.mongodb.com/atlas).

## Which should you choose?

- Pick **SQL (PostgreSQL)** when your data has clear relationships (users, orders, products), when integrity matters (money!), or when you're unsure. It's the safe default, and modern Postgres also handles JSON columns well.
- Pick a **document database** when the data really is document-shaped and varies a lot (content management, event logs, product catalogs with very different attributes), or when your team already knows it.

:::tip The skill that transfers
Whichever database you use, the core skills are the same: modeling data, validating input, avoiding injection, indexing what you query, and keeping data access in a service layer. You've learned all of these.
:::

```quiz
? In MongoDB, what's the equivalent of a SQL table?
- Document
+ Collection
- Schema
> Collections hold documents, the way tables hold rows.

? What's a common way to model related data in MongoDB?
+ Embedding related data inside the document
- Foreign-key constraints with CASCADE
- It can't model related data
> Embedding is idiomatic when the data is usually read together.

? For an e-commerce app with users, orders and payments, which is the safer default?
+ A relational database like PostgreSQL
- Plain JSON files
- localStorage
> Strong relationships and transactions favor SQL.
```
