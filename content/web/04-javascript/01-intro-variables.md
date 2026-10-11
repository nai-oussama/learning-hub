---
title: Intro to JavaScript & Variables
minutes: 20
---

HTML and CSS describe things. **JavaScript** *does* things. It's a real programming language: it can make decisions, repeat work, remember data and react to users. It runs in every browser, and with Node.js it runs on servers too. That's why it's the language of the full stack.

## Where JavaScript goes

```html
<!-- At the end of <body>, or in <head> with defer -->
<script src="script.js" defer></script>
```

`defer` tells the browser to load the script while the page parses and run it after the HTML is ready.

## Your first program

`console.log()` prints a value to the **console**. You'll use it constantly to check what your code is doing. Press **Run** (or edit the code) and look at the console output:

```playground Hello, console
--- js
console.log('Hello, world!');
console.log(2 + 3);
console.log('I am', 25, 'years old');
```

You can also open your browser's console with `F12` and type JavaScript directly into it. It's a great scratchpad.

## Variables

A **variable** is a labeled box that holds a value.

```js
let score = 0;          // a value that can change
const name = 'Ada';     // a value that won't be reassigned
score = 10;             // ✅ fine
// name = 'Grace';      // ❌ TypeError: Assignment to constant variable
```

| Keyword | Can reassign? | Use it… |
| --- | --- | --- |
| `const` | No | **By default**, for most variables |
| `let` | Yes | When the value needs to change (counters, totals) |
| `var` | Yes | Never. It's the old way, with confusing scoping rules |

:::tip Default to const
Start with `const`. Switch to `let` only when you actually need to reassign the variable. Your code becomes easier to reason about, because readers know a `const` never changes.
:::

### Naming rules

- Names can contain letters, digits, `_` and `$`, but can't start with a digit.
- They're case-sensitive: `age` and `Age` are different variables.
- Use **camelCase**: `firstName`, `totalPrice`, `isLoggedIn`.
- Choose descriptive names: `const d = 7` ❌, `const daysUntilDeadline = 7` ✅.

## Comments

```js
// A single-line comment

/*
  A multi-line comment
*/
```

Good comments explain **why**, not what. The code already says what.

## Statements and semicolons

Each instruction is a **statement**. Semicolons end statements. JavaScript can usually insert them automatically, but writing them yourself (or letting Prettier do it) avoids rare bugs.

```playground Variables practice
--- js
const firstName = 'Ada';
const lastName = 'Lovelace';
let age = 36;

console.log(firstName, lastName, 'is', age);

age = age + 1; // happy birthday!
console.log('Next year:', age);

// Try it: create a const called `city` and log a sentence using it.
// Then try reassigning firstName and read the error in the console.
```

:::exercise Profile variables
In the playground, create variables for your name, birth year, favorite language, and whether you've finished the CSS module (`true` or `false`). Compute your age from the current year (`2025 - birthYear`) and log a sentence that uses all of them.
:::

```quiz
? Which keyword should you use by default?
+ const
- let
- var
> Use const unless you need to reassign, then use let. Avoid var.

? What does console.log() do?
- Shows a popup to the user
+ Prints values to the developer console
- Saves data to a file
> It's your main tool for seeing what your code is doing.

? Which is a valid, well-styled variable name?
- 2ndPlace
- user name
+ isLoggedIn
> Names can't start with a digit or contain spaces. camelCase is the convention.
```
