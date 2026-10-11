---
title: Loops
minutes: 20
---

Computers are great at doing the same thing many times without getting bored. **Loops** repeat a block of code.

## for loop

Use it when you know how many times to repeat, or when you need the index:

```js
for (let i = 0; i < 5; i++) {
  console.log(i); // 0 1 2 3 4
}
//   start     ; keep going while… ; after each loop
```

Looping over an array by index:

```js
const colors = ['red', 'green', 'blue'];
for (let i = 0; i < colors.length; i++) {
  console.log(`${i + 1}. ${colors[i]}`);
}
```

## for...of ✅

This is the cleanest way to visit every item in an array (or every character in a string):

```js
for (const color of colors) {
  console.log(color);
}

for (const char of 'hi!') {
  console.log(char);
}
```

## while

Use `while` when you don't know in advance how many times to loop:

```js
let balance = 1000;
let years = 0;
while (balance < 2000) {
  balance *= 1.07;   // 7% interest
  years++;
}
console.log(`Doubled after ${years} years`);
```

:::warning Infinite loops
If the condition never becomes false, the loop runs forever and freezes the tab. Make sure something inside the loop moves it toward the end. (If a playground freezes, reload the page.)
:::

## break and continue

```js
for (const n of [1, 2, 3, 4, 5, 6]) {
  if (n === 2) continue;  // skip this one, go to the next
  if (n === 5) break;     // stop the loop entirely
  console.log(n);         // 1 3 4
}
```

## Common loop patterns

```js
const prices = [20, 5, 13, 42];

// Accumulate a total
let total = 0;
for (const p of prices) total += p;

// Find the maximum
let max = prices[0];
for (const p of prices) if (p > max) max = p;

// Build a new array
const withTax = [];
for (const p of prices) withTax.push(p * 1.2);

// Count matches
let cheap = 0;
for (const p of prices) if (p < 15) cheap++;
```

In the next lessons you'll see array methods like `map`, `filter` and `reduce` that handle these patterns more elegantly. Learn loops first, though. They're the foundation.

```playground Loops lab
--- js
// FizzBuzz: the classic interview warm-up
for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) console.log('FizzBuzz');
  else if (i % 3 === 0) console.log('Fizz');
  else if (i % 5 === 0) console.log('Buzz');
  else console.log(i);
}

// Draw a triangle
let row = '';
for (let i = 1; i <= 4; i++) {
  row += '⭐';
  console.log(row);
}
```

:::exercise Loop challenges
1. Log the multiplication table for 7 (`7 x 1 = 7` … `7 x 10 = 70`).
2. Given an array of numbers, compute the **average**.
3. Count the vowels in a string, using `for...of` and `'aeiou'.includes(char)`.
4. Reverse a string without using `.reverse()`.
:::

```quiz
? How many times does `for (let i = 0; i < 3; i++)` run?
- 2
+ 3
- 4
> i = 0, 1, 2. It stops when i reaches 3.

? What's the cleanest way to visit every item of an array when you don't need the index?
- while loop
+ for...of
- for...in
> for...of gives you each value directly. (for...in is for object keys.)

? What does `continue` do inside a loop?
- Exits the loop
+ Skips the rest of this iteration and moves on to the next
- Restarts the loop from the beginning
> break exits, continue skips ahead.
```
