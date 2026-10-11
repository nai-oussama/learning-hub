---
title: Data Types & Operators
minutes: 25
---

Every value in JavaScript has a **type**. The type decides what you can do with the value.

## The primitive types

| Type | Examples |
| --- | --- |
| `string` | `'hello'`, `"world"`, `` `template` `` |
| `number` | `42`, `3.14`, `-7`, `NaN`, `Infinity` |
| `boolean` | `true`, `false` |
| `undefined` | A variable that was declared but never given a value |
| `null` | "Intentionally empty" |
| `bigint` | `9007199254740993n` (huge integers, rarely needed) |
| `symbol` | Unique identifiers (advanced) |

Everything else (arrays, functions, dates) is an **object**. Check a value's type with `typeof`:

```js
typeof 'hi'      // 'string'
typeof 42        // 'number'
typeof true      // 'boolean'
typeof undefined // 'undefined'
typeof null      // 'object'  ← a famous bug from 1995, kept for compatibility
```

## Strings

```js
const first = 'Ada';
const greeting = 'Hello, ' + first + '!';      // concatenation
const nicer = `Hello, ${first}!`;              // template literal ✅
const multi = `Line one
Line two`;

'JavaScript'.length          // 10
'JavaScript'.toUpperCase()   // 'JAVASCRIPT'
'JavaScript'.includes('Script') // true
'  hi  '.trim()              // 'hi'
'a,b,c'.split(',')           // ['a', 'b', 'c']
'JavaScript'.slice(0, 4)     // 'Java'
'JavaScript'[0]              // 'J'
```

Template literals use backticks, and anything inside `${ }` is evaluated, so `` `2 + 2 = ${2 + 2}` `` gives `'2 + 2 = 4'`.

## Numbers and math

```js
10 + 3   // 13
10 - 3   // 7
10 * 3   // 30
10 / 3   // 3.3333…
10 % 3   // 1   (remainder, a.k.a. modulo)
2 ** 3   // 8   (exponent)

Math.round(4.6)   // 5
Math.floor(4.6)   // 4
Math.ceil(4.1)    // 5
Math.max(1, 9, 3) // 9
Math.random()     // a random number from 0 up to (not including) 1

0.1 + 0.2         // 0.30000000000000004 😅 floating point. Store money in cents!
(19.999).toFixed(2) // '20.00' (a string)
```

Shortcut assignment operators: `x += 5`, `x -= 1`, `x *= 2`, `x++`, `x--`.

## Type conversion

```js
Number('42')     // 42
Number('abc')    // NaN ("Not a Number")
parseInt('42px') // 42
String(42)       // '42'
'5' + 3          // '53'  ← + with a string means concatenation!
'5' - 3          // 2     ← - converts to a number
```

:::warning Input is always a string
Values from form inputs and from `prompt()` are **strings**. Convert them with `Number()` before doing math, or `'2' + '2'` will give you `'22'`.
:::

## Comparison

```js
5 === 5       // true   strict equality: same value AND same type ✅
5 === '5'     // false
5 == '5'      // true   loose equality converts types first ❌ avoid
5 !== 3       // true
10 > 5, 10 >= 10, 3 < 1, 3 <= 3
```

**Always use `===` and `!==`.**

## Logical operators

```js
true && false   // false  AND: both must be true
true || false   // true   OR: at least one must be true
!true           // false  NOT
```

### Truthy and falsy

In a true/false context, these values count as **falsy**: `false`, `0`, `''` (an empty string), `null`, `undefined` and `NaN`. **Everything else is truthy**, including `'0'`, `[]` and `{}`.

```js
const username = '' || 'Guest';   // 'Guest'  (|| returns the first truthy value)
const count = 0 ?? 10;            // 0        (?? only falls back on null/undefined)
```

```playground Types lab
--- js
const price = 19.99;
const qty = '3'; // pretend this came from a form input

console.log(typeof price, typeof qty);
console.log('Wrong total:', price + qty);
console.log('Right total:', price * Number(qty));

const name = 'ada lovelace';
console.log(`Welcome, ${name.toUpperCase()}! Your name has ${name.length} characters.`);

console.log(5 === '5', 5 == '5');
console.log('' || 'default', 0 ?? 'default');

// Try: generate a random whole number from 1 to 6, like a dice roll
console.log(Math.floor(Math.random() * 6) + 1);
```

:::exercise Temperature converter
Store a temperature in Celsius in a variable. Convert it to Fahrenheit (`F = C × 9/5 + 32`), round it to one decimal place, and log a sentence like `` `25°C is 77.0°F` `` with a template literal.
:::

```quiz
? What is `'5' + 3`?
+ '53'
- 8
- NaN
> When either side of + is a string, JavaScript concatenates.

? Which comparison operator should you use?
- ==
+ ===
- =
> === checks the value and the type, without surprising conversions. = is assignment!

? Which of these is truthy?
- 0
- ''
+ '0'
> Any non-empty string is truthy, even '0'.

? What does `10 % 3` return?
- 3
+ 1
- 3.33
> % gives the remainder of the division.
```
