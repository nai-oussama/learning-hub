---
title: Arrays
minutes: 25
---

An **array** is an ordered list of values. A list of todos, products in a cart, users, high scores: all arrays.

## Creating and reading

```js
const fruits = ['apple', 'banana', 'cherry'];

fruits[0];             // 'apple'  ← indexes start at 0!
fruits[2];             // 'cherry'
fruits.length;         // 3
fruits[fruits.length - 1]; // 'cherry' (the last item)
fruits.at(-1);         // 'cherry' (modern shortcut)
fruits[10];            // undefined
```

Arrays can hold any type of value, including mixed types and other arrays: `[1, 'two', true, [3, 4]]`.

## Changing arrays

```js
const list = ['a', 'b'];

list.push('c');        // add to the end      → ['a', 'b', 'c']
list.pop();            // remove from the end → returns 'c'
list.unshift('z');     // add to the start    → ['z', 'a', 'b']
list.shift();          // remove from the start → returns 'z'
list[1] = 'B';         // replace by index    → ['a', 'B']
list.splice(1, 1);     // remove 1 item at index 1 → ['a']
```

:::note const arrays can still change
`const` means the variable can't be **reassigned** to a different array. The array's *contents* can still change. `const list = []; list.push(1)` is perfectly fine.
:::

## Searching

```js
const nums = [5, 12, 8, 130, 44];

nums.includes(12);          // true
nums.indexOf(8);            // 2  (or -1 if not found)
nums.find((n) => n > 10);   // 12  (the first match)
nums.findIndex((n) => n > 10); // 1
nums.some((n) => n > 100);  // true  (at least one matches)
nums.every((n) => n > 0);   // true  (all of them match)
```

## Combining, copying and slicing

```js
const a = [1, 2];
const b = [3, 4];

a.concat(b);          // [1, 2, 3, 4]
[...a, ...b];         // [1, 2, 3, 4] spread syntax ✅
const copy = [...a];  // a shallow copy
[10, 20, 30, 40].slice(1, 3); // [20, 30]  (doesn't change the original)
['a', 'b', 'c'].join(' - ');  // 'a - b - c'
[3, 1, 2].reverse();  // [2, 1, 3]
```

## Sorting

```js
['banana', 'apple', 'cherry'].sort();  // alphabetical

const scores = [40, 100, 1, 5];
scores.sort();                  // [1, 100, 40, 5] 😱 sorts as strings by default!
scores.sort((a, b) => a - b);   // [1, 5, 40, 100] ascending ✅
scores.sort((a, b) => b - a);   // [100, 40, 5, 1] descending
```

`sort()` changes the original array. `toSorted()` returns a sorted copy instead.

```playground Array lab
--- js
const cart = ['laptop', 'mouse'];
cart.push('keyboard');
console.log(cart, 'items:', cart.length);

console.log('Has mouse?', cart.includes('mouse'));
console.log('First:', cart[0], '| Last:', cart.at(-1));

const removed = cart.pop();
console.log('Removed', removed, '→', cart);

const prices = [999, 25, 79, 5];
console.log('Sorted:', [...prices].sort((a, b) => a - b));
console.log('Any over 500?', prices.some((p) => p > 500));
console.log(cart.join(', '));

// Try: find the first price under 50 with .find()
```

:::exercise Playlist manager
Start with `const playlist = []`. Write functions `addSong(title)`, `removeSong(title)` (use `indexOf` and `splice`), `hasSong(title)`, and `showPlaylist()`, which logs the songs numbered as `"1. Song"`. Test them by adding, removing and showing songs.
:::

```quiz
? What is `['a', 'b', 'c'][1]`?
- 'a'
+ 'b'
- 'c'
> Indexes start at 0.

? Which method adds an item to the END of an array?
+ push
- unshift
- shift
> push/pop work at the end, unshift/shift at the start.

? Why does `[10, 9, 1].sort()` give `[1, 10, 9]`?
- It's a bug in your browser
+ sort() compares values as strings by default
- Arrays can't be sorted
> Pass a compare function, like (a, b) => a - b, for numbers.
```
