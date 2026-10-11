---
title: Objects
minutes: 25
---

Arrays are ordered lists. **Objects** are collections of named values, stored as **key: value** pairs. They describe *things*: a user, a product, a todo.

## Creating and reading objects

```js
const user = {
  name: 'Ada',
  age: 36,
  isAdmin: false,
  skills: ['math', 'programming'],
  address: { city: 'London', country: 'UK' },
};

user.name;              // 'Ada'          dot notation ✅
user['age'];            // 36             bracket notation
user.address.city;      // 'London'       nested
user.skills[0];         // 'math'
user.email;             // undefined      (a missing key isn't an error)

const key = 'isAdmin';
user[key];              // false          use brackets when the key is in a variable
```

## Changing objects

```js
user.age = 37;           // update
user.email = 'ada@x.io'; // add a new key
delete user.isAdmin;     // remove a key
'email' in user;         // true  (check whether a key exists)
```

## Methods

A function stored on an object is called a **method**:

```js
const counter = {
  count: 0,
  increment() {
    this.count++;        // `this` refers to the object the method was called on
  },
};
counter.increment();
counter.count; // 1
```

## Looping over objects

```js
const scores = { ada: 90, alan: 85, grace: 95 };

Object.keys(scores);     // ['ada', 'alan', 'grace']
Object.values(scores);   // [90, 85, 95]
Object.entries(scores);  // [['ada', 90], ['alan', 85], ['grace', 95]]

for (const [name, score] of Object.entries(scores)) {
  console.log(`${name}: ${score}`);
}
```

## Arrays of objects: the shape of real data

Almost all the data you'll work with, from APIs and databases, looks like this:

```js
const products = [
  { id: 1, name: 'Laptop', price: 999, inStock: true },
  { id: 2, name: 'Mouse', price: 25, inStock: false },
  { id: 3, name: 'Monitor', price: 279, inStock: true },
];

for (const p of products) {
  if (p.inStock) console.log(`${p.name}: $${p.price}`);
}
```

## Copying and references

Objects and arrays are stored **by reference**. Assigning one to a new variable doesn't copy it:

```js
const a = { score: 1 };
const b = a;       // b points to the SAME object
b.score = 99;
a.score;           // 99 😮

const c = { ...a };             // shallow copy with spread ✅
const d = structuredClone(a);   // deep copy (copies nested objects too)
```

## JSON

**JSON** (JavaScript Object Notation) is the text format used to send data between servers and browsers. It looks almost exactly like JavaScript objects, except that the keys must be in double quotes:

```js
const json = JSON.stringify({ name: 'Ada', age: 36 });
// '{"name":"Ada","age":36}'   ← a string, ready to send or store

const obj = JSON.parse(json);  // back to an object
```

```playground Objects lab
--- js
const book = {
  title: 'Eloquent JavaScript',
  author: 'Marijn Haverbeke',
  year: 2018,
  read: false,
  summary() {
    return `${this.title} by ${this.author} (${this.year})`;
  },
};

console.log(book.summary());
book.read = true;
book.rating = 5;
console.log(book);

const library = [
  book,
  { title: 'You Don\'t Know JS', author: 'Kyle Simpson', year: 2015, read: false },
];

for (const b of library) {
  console.log(`${b.read ? '✅' : '📖'} ${b.title}`);
}

console.log(JSON.stringify(library[1]));
```

:::exercise Shopping cart
Create an array of cart items, each with `name`, `price` and `quantity`. Write:
1. `cartTotal(cart)`: the sum of `price × quantity`.
2. `addItem(cart, item)`: if an item with the same name already exists, increase its quantity instead of adding a duplicate.
3. `printReceipt(cart)`: log each line and then the total.
:::

```quiz
? How do you read a property when the key is stored in a variable `k`?
- obj.k
+ obj[k]
- obj->k
> obj.k looks for a key literally named "k".

? After `const b = a; b.x = 5;` (where a is an object), what is a.x?
+ 5, because a and b are the same object
- Whatever it was before
- undefined
> Objects are assigned by reference. Use { ...a } to copy.

? What does JSON.stringify do?
- Parses a JSON string into an object
+ Converts a value into a JSON string
- Validates JSON
> stringify: object → string. parse: string → object.
```
