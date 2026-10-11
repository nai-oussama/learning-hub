---
title: Array Methods: map, filter, reduce
minutes: 30
---

These methods are everywhere in modern JavaScript: in React, in Node, and in every codebase you'll read. Each one takes a **callback** that runs once for every item in the array.

## forEach: do something with each item

```js
const names = ['Ada', 'Alan', 'Grace'];
names.forEach((name, index) => {
  console.log(`${index + 1}. ${name}`);
});
```

`forEach` returns nothing. It's like `for...of` with a callback.

## map: transform every item → new array of the same length

```js
const prices = [10, 20, 30];
const withTax = prices.map((p) => p * 1.2);    // [12, 24, 36]

const users = [{ name: 'Ada', age: 36 }, { name: 'Alan', age: 41 }];
const userNames = users.map((u) => u.name);    // ['Ada', 'Alan']
```

## filter: keep the items that pass a test → new, shorter array

```js
const nums = [1, 2, 3, 4, 5, 6];
const evens = nums.filter((n) => n % 2 === 0); // [2, 4, 6]

const adults = users.filter((u) => u.age >= 18);
const inStock = products.filter((p) => p.inStock);
```

## reduce: boil an array down to a single value

```js
const total = [10, 20, 30].reduce((sum, n) => sum + n, 0); // 60
//                                  │     │              └ starting value
//                                  │     └ current item
//                                  └ the running result ("accumulator")
```

`reduce` can build any kind of result: a number, a string, an object, even another array.

```js
// Count occurrences
const votes = ['yes', 'no', 'yes', 'yes'];
const tally = votes.reduce((acc, v) => {
  acc[v] = (acc[v] || 0) + 1;
  return acc;
}, {});
// { yes: 3, no: 1 }
```

## Chaining

Because `map` and `filter` return new arrays, you can chain them:

```js
const orders = [
  { item: 'Book', price: 12, paid: true },
  { item: 'Pen', price: 2, paid: false },
  { item: 'Bag', price: 40, paid: true },
];

const revenue = orders
  .filter((o) => o.paid)       // only paid orders
  .map((o) => o.price)         // just the prices
  .reduce((a, b) => a + b, 0); // add them up → 52
```

## Which method do I need?

| I want to… | Use |
| --- | --- |
| Transform each item | `map` |
| Keep some items | `filter` |
| Get one value from many | `reduce` |
| Find the first match | `find` |
| Check whether any / all match | `some` / `every` |
| Just do something per item | `forEach` or `for...of` |

:::tip They don't mutate
`map`, `filter` and `reduce` return **new** values and leave the original array alone. That predictability is exactly why React code relies on them so heavily.
:::

```playground Data crunching
--- js
const students = [
  { name: 'Ada', grade: 92, track: 'backend' },
  { name: 'Linus', grade: 67, track: 'frontend' },
  { name: 'Grace', grade: 88, track: 'backend' },
  { name: 'Tim', grade: 74, track: 'frontend' },
  { name: 'Margaret', grade: 95, track: 'fullstack' },
];

const passed = students.filter((s) => s.grade >= 70);
console.log('Passed:', passed.map((s) => s.name));

const average = students.reduce((sum, s) => sum + s.grade, 0) / students.length;
console.log('Average:', average.toFixed(1));

const top = students.find((s) => s.grade > 90);
console.log('First with 90+:', top.name);

const byTrack = students.reduce((acc, s) => {
  acc[s.track] = acc[s.track] || [];
  acc[s.track].push(s.name);
  return acc;
}, {});
console.log(byTrack);

// Your turn: make an array of strings like "Ada: A" using map,
// where 90+ = A, 80+ = B, 70+ = C, otherwise F.
```

:::exercise Data challenges
Using the `students` array above:
1. Get the names of all backend students, in uppercase.
2. Find the highest grade, using `reduce`.
3. Check whether every student scored above 60.
4. Sort the students by grade, descending, without mutating the original. (Hint: `[...students].sort(...)`.)
:::

```quiz
? What does `[1, 2, 3].map(n => n * 10)` return?
+ [10, 20, 30]
- 60
- [1, 2, 3]
> map returns a new array with each item transformed.

? Which method returns a SHORTER array containing only the matching items?
- map
+ filter
- reduce
> filter keeps the items for which the callback returns truthy.

? In `arr.reduce((acc, x) => acc + x, 0)`, what is the 0?
- The index to start from
+ The initial value of the accumulator
- The value to return if the array is empty, and nothing else
> It's the starting value for acc. (And yes, that's also what you get back for an empty array.)
```
