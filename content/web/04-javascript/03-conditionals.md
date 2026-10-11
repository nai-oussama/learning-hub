---
title: Conditionals
minutes: 20
---

Programs need to make decisions: *if* the password is wrong, show an error; *otherwise*, log the user in.

## if / else if / else

```js
const hour = 14;

if (hour < 12) {
  console.log('Good morning');
} else if (hour < 18) {
  console.log('Good afternoon');
} else {
  console.log('Good evening');
}
```

- The condition in `( )` is evaluated as truthy or falsy.
- JavaScript checks the conditions from top to bottom and runs **only the first** block that matches.
- `else if` and `else` are optional.

## Combining conditions

```js
const age = 20;
const hasTicket = true;

if (age >= 18 && hasTicket) {
  console.log('Enjoy the show');
}

if (day === 'Saturday' || day === 'Sunday') {
  console.log('Weekend!');
}

if (!isLoggedIn) {
  console.log('Please log in');
}
```

## The ternary operator

This is a compact `if/else` that *produces a value*:

```js
const status = age >= 18 ? 'adult' : 'minor';
//             condition ?  if true : if false
```

Use it for simple choices between two values. If it starts to get long, write a regular `if`.

## switch

`switch` is handy when you compare one value against many exact options:

```js
switch (command) {
  case 'start':
    console.log('Starting…');
    break;
  case 'stop':
  case 'quit':                // several cases can share a block
    console.log('Stopping…');
    break;
  default:
    console.log('Unknown command');
}
```

:::warning Don't forget break
Without `break`, execution "falls through" into the next case and keeps running.
:::

## Guard clauses

Instead of deep nesting, handle the special cases first and exit early. Your code reads top to bottom:

```js
// ❌ nested
function checkout(cart, user) {
  if (user) {
    if (cart.length > 0) {
      // … real logic buried here
    }
  }
}

// ✅ guard clauses
function checkout(cart, user) {
  if (!user) return 'Please log in';
  if (cart.length === 0) return 'Cart is empty';
  // … real logic, not nested
}
```

```playground Decisions
--- js
const score = 83;
let grade;

if (score >= 90) {
  grade = 'A';
} else if (score >= 80) {
  grade = 'B';
} else if (score >= 70) {
  grade = 'C';
} else {
  grade = 'F';
}

console.log(`Score ${score} → grade ${grade}`);
console.log(score >= 70 ? 'Passed ✅' : 'Try again ❌');

// Try changing the score. Then add an 'A+' for 97 and above.
```

:::exercise FizzBuzz (part 1)
Given `const n = 15`, log `"FizzBuzz"` if `n` is divisible by both 3 and 5, `"Fizz"` if only by 3, `"Buzz"` if only by 5, and otherwise the number itself. (Hint: `n % 3 === 0` means "divisible by 3". And think about which condition to check *first*.)
:::

:::exercise Ticket price
Children (under 12) pay $5, seniors (65+) pay $7, and everyone else pays $12. On Tuesdays everyone gets $2 off. Write code that takes `age` and `day` variables and logs the price.
:::

```quiz
? If several `else if` conditions are true, which blocks run?
+ Only the first matching one
- All matching ones
- The last matching one
> Once a branch runs, the rest of the chain is skipped.

? What does `const x = 10 > 5 ? 'yes' : 'no'` set x to?
+ 'yes'
- 'no'
- true
> condition ? valueIfTrue : valueIfFalse.

? What happens if you leave out `break` in a switch case?
- Syntax error
+ Execution falls through into the next case
- Nothing; break is optional and does nothing
> Fall-through is occasionally intentional but usually a bug.
```
