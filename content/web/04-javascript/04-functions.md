---
title: Functions
minutes: 30
---

A **function** is a reusable block of code with a name. You define it once and call it as many times as you like. Functions are the most important building block in JavaScript.

## Declaring and calling

```js
function greet(name) {        // name is a *parameter*
  return `Hello, ${name}!`;
}

const message = greet('Ada'); // 'Ada' is an *argument*
console.log(message);         // Hello, Ada!
```

- **Parameters** are the placeholders in the definition.
- **Arguments** are the actual values you pass in when you call it.
- `return` sends a value back and **immediately exits** the function. A function without `return` gives back `undefined`.

## Three ways to write a function

```js
// 1. Function declaration
function add(a, b) {
  return a + b;
}

// 2. Function expression
const subtract = function (a, b) {
  return a - b;
};

// 3. Arrow function ✅ (very common in modern code)
const multiply = (a, b) => {
  return a * b;
};

// Arrow function with an implicit return (single expression, no braces)
const divide = (a, b) => a / b;
const square = (x) => x * x;
const sayHi = () => console.log('hi');
```

Function declarations are **hoisted**, which means you can call them before the line where they're written. Function expressions and arrow functions can't be called before they're defined.

## Default parameters

```js
function createUser(name, role = 'student') {
  return `${name} (${role})`;
}
createUser('Sam');           // 'Sam (student)'
createUser('Kim', 'admin');  // 'Kim (admin)'
```

## Scope

Variables declared inside a function (or inside any `{ }` block, with `let`/`const`) only exist **inside it**:

```js
const appName = 'Todo';        // global scope: visible everywhere

function show() {
  const count = 3;             // function scope: only inside show()
  console.log(appName, count); // ✅ inner code can see outer variables
}

show();
console.log(count);            // ❌ ReferenceError: count is not defined
```

Inner code can see outward, but outer code can't see inward.

## Functions are values

In JavaScript you can store functions in variables, pass them to other functions, and return them from functions. A function that's passed to another function is called a **callback**:

```js
function doTwice(action) {
  action();
  action();
}

doTwice(() => console.log('Hip hip, hooray!'));

setTimeout(() => console.log('1 second later…'), 1000);
```

You'll use callbacks everywhere: with event listeners, array methods and server routes.

## Writing good functions

- **Do one thing.** `calculateTotal`, `formatDate`, `isValidEmail`.
- **Name them with verbs.** `getUser`, `renderList`, `hasPermission` (for booleans).
- **Prefer pure functions:** same inputs give the same output, with no side effects. They're easy to test.
- Keep them short. If you need to scroll, split the function up.

```playground Functions lab
--- js
const toFahrenheit = (celsius) => celsius * 9 / 5 + 32;

function describeWeather(celsius) {
  const f = toFahrenheit(celsius);
  if (celsius < 5) return `Cold: ${celsius}°C / ${f}°F 🥶`;
  if (celsius < 25) return `Nice: ${celsius}°C / ${f}°F 🙂`;
  return `Hot: ${celsius}°C / ${f}°F 🥵`;
}

console.log(describeWeather(0));
console.log(describeWeather(18));
console.log(describeWeather(31));

// Your turn: write isEven(n) that returns true/false,
// and calcTip(bill, percent = 15) that returns the tip amount.
```

:::exercise Function practice
Write and test these functions:
1. `max(a, b)` returns the larger number (without using `Math.max`).
2. `capitalize(str)` turns `'hello'` into `'Hello'`.
3. `calcBMI(weightKg, heightM)` returns the BMI rounded to 1 decimal place.
4. `fizzBuzz(n)` returns `'Fizz'`, `'Buzz'`, `'FizzBuzz'` or the number, using your logic from the last lesson.
:::

```quiz
? What does a function return if it has no `return` statement?
- null
- 0
+ undefined
> Without return, the result of calling a function is undefined.

? What does `const double = (n) => n * 2;` return for double(4)?
+ 8
- undefined, because there's no return keyword
- An error
> An arrow function without braces returns its expression implicitly.

? Can code outside a function read a `const` declared inside it?
- Yes, always
+ No, it's scoped to the function
- Only if the function has run
> Scope flows outward, not inward.

? What is a callback?
- A function that calls itself
+ A function passed to another function, to be called later
- A function that returns another function
> setTimeout, addEventListener and array methods all take callbacks.
```
