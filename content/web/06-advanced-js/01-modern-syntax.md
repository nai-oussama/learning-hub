---
title: Modern JavaScript Syntax
minutes: 25
---

Modern JavaScript (ES2015 and later, often just called "ES6+") added syntax that makes code shorter and clearer. You'll see these features in **every** React component and Node server, so let's get fluent in them.

## Destructuring

Unpack values from objects and arrays into variables:

```js
const user = { name: 'Ada', age: 36, address: { city: 'London' } };

// Object destructuring
const { name, age } = user;
const { name: userName } = user;            // rename
const { role = 'student' } = user;          // default value
const { address: { city } } = user;         // nested

// Array destructuring
const [first, second] = ['gold', 'silver', 'bronze'];
const [, , third] = ['gold', 'silver', 'bronze'];  // skip items
let a = 1, b = 2;
[a, b] = [b, a];                            // swap!

// In function parameters ✅ (super common)
function greet({ name, age }) {
  return `${name} is ${age}`;
}
greet(user);
```

## Spread `...` and rest `...`

The same three dots do two opposite jobs:

```js
// SPREAD: expand into individual items
const nums = [1, 2, 3];
Math.max(...nums);                       // 3
const more = [...nums, 4, 5];            // [1, 2, 3, 4, 5]
const updated = { ...user, age: 37 };    // copy with one change ✅ (immutable update)

// REST: collect the remaining items
const [head, ...tail] = [1, 2, 3, 4];    // head = 1, tail = [2, 3, 4]
const { password, ...safeUser } = userFromDb;  // remove a key
function sum(...numbers) {               // any number of arguments
  return numbers.reduce((a, b) => a + b, 0);
}
```

## Optional chaining `?.` and nullish coalescing `??`

```js
const user = { profile: null };

user.profile.avatar;          // ❌ TypeError: Cannot read properties of null
user.profile?.avatar;         // ✅ undefined (stops safely)
user.getName?.();             // only calls the method if it exists
data?.items?.[0]?.title;      // safe deep access

const size = settings.size ?? 'medium';  // only falls back on null/undefined
const count = 0 ?? 10;        // 0  (|| would give 10!)
```

## Shorthand properties and computed keys

```js
const name = 'Ada', age = 36;
const user = { name, age };           // same as { name: name, age: age }

const field = 'email';
const update = { [field]: 'a@b.c' };  // { email: 'a@b.c' }
```

## Other gems

```js
// Template literals (you know these!)
const msg = `Total: ${(price * qty).toFixed(2)}`;

// Array helpers
Array.from({ length: 5 }, (_, i) => i * 2);  // [0, 2, 4, 6, 8]
[1, [2, [3, [4]]]].flat(Infinity);           // [1, 2, 3, 4]
Object.entries(obj).map(([k, v]) => …);

// Logical assignment
user.nickname ??= 'Anonymous';  // assign only if null/undefined
count ||= 1;

// Numeric separators
const million = 1_000_000;
```

```playground Modern syntax lab
--- js
const apiResponse = {
  status: 200,
  data: {
    user: { id: 7, name: 'Grace Hopper', email: 'grace@navy.mil', password: 'hunter2' },
    posts: [{ title: 'COBOL tips' }, { title: 'Finding bugs' }],
  },
};

// Destructure deeply
const { data: { user, posts } } = apiResponse;
const [firstPost] = posts;
console.log(user.name, '→', firstPost.title);

// Remove the password with rest
const { password, ...publicUser } = user;
console.log(publicUser);

// Immutable update with spread
const renamed = { ...publicUser, name: 'Rear Admiral Grace Hopper' };
console.log(renamed.name, '| original:', publicUser.name);

// Optional chaining + nullish
console.log(apiResponse.data.settings?.theme ?? 'light');

// Rest parameters
const average = (...nums) => nums.reduce((a, b) => a + b, 0) / nums.length;
console.log(average(90, 80, 100));
```

:::exercise Refactor
Take a function you wrote in the JavaScript Fundamentals module and modernize it: destructure parameters, use template literals, swap `||` for `??` where appropriate, and replace any mutations with spread-based copies.
:::

```quiz
? What does `const { a, ...rest } = { a: 1, b: 2, c: 3 }` give for rest?
+ { b: 2, c: 3 }
- [2, 3]
- { a: 1, b: 2, c: 3 }
> Rest collects the remaining properties into a new object.

? What is `0 ?? 5`?
+ 0
- 5
- null
> ?? only falls back when the left side is null or undefined. 0 is a valid value.

? What does `user.profile?.name` return if user.profile is undefined?
- It throws an error
+ undefined
- An empty string
> Optional chaining stops and returns undefined instead of crashing.
```
