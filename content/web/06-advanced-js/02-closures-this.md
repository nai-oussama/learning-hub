---
title: Scope, Closures & this
minutes: 25
---

These ideas show up constantly in interviews and in tricky bugs. Once they click, a lot of JavaScript stops feeling like magic.

## Lexical scope

A function can see the variables from the place where it was **written** (its "lexical" environment), all the way out to the global scope:

```js
const app = 'Notes';

function outer() {
  const user = 'Ada';
  function inner() {
    console.log(app, user);  // ✅ can see both
  }
  inner();
}
```

`let` and `const` are **block scoped**: they only exist inside the nearest `{ }`, including the blocks of `if` statements and loops.

## Closures

A **closure** is a function that *remembers* the variables from where it was created, even after the outer function has finished running.

```js
function makeCounter() {
  let count = 0;              // private! nothing outside can touch it directly
  return function () {
    count++;
    return count;
  };
}

const counter = makeCounter();
counter(); // 1
counter(); // 2
counter(); // 3  ← count lives on inside the closure

const another = makeCounter();
another(); // 1  ← each call to makeCounter creates a separate count
```

### Where closures show up

```js
// Private state
function createBankAccount(initial) {
  let balance = initial;
  return {
    deposit: (amt) => (balance += amt),
    getBalance: () => balance,
  };
}

// Function factories
const multiplier = (factor) => (n) => n * factor;
const double = multiplier(2);
double(5); // 10

// Event handlers remember their surrounding variables
buttons.forEach((btn, index) => {
  btn.addEventListener('click', () => console.log(`Button ${index}`));
});
```

## `this`

`this` refers to the object that is **calling** the function. For regular functions, its value depends on *how* the function is called, not where it's written:

```js
const user = {
  name: 'Ada',
  greet() {
    return `Hi, I'm ${this.name}`;
  },
};

user.greet();              // "Hi, I'm Ada"   this = user

const greet = user.greet;
greet();                   // "Hi, I'm undefined" 😱 called on its own, with no object
```

### Arrow functions don't have their own `this`

Arrow functions take `this` from the surrounding scope. That makes them perfect for callbacks *inside* methods:

```js
const timer = {
  seconds: 0,
  start() {
    setInterval(() => {
      this.seconds++;      // ✅ arrow function: this = timer
    }, 1000);
  },
};
```

:::warning Don't use arrow functions as object methods
```js
const obj = {
  name: 'X',
  hi: () => this.name,  // ❌ `this` is NOT obj here
};
```
Use the method shorthand `hi() { … }` for object methods. Use arrow functions for callbacks.
:::

```playground Closures lab
--- js
function makeCounter(start = 0) {
  let count = start;
  return {
    increment: () => ++count,
    decrement: () => --count,
    value: () => count,
  };
}

const likes = makeCounter();
likes.increment();
likes.increment();
console.log('likes:', likes.value());

const stock = makeCounter(10);
stock.decrement();
console.log('stock:', stock.value(), '| likes still:', likes.value());

// A function factory
const greeter = (greeting) => (name) => `${greeting}, ${name}!`;
const hello = greeter('Hello');
const hola = greeter('Hola');
console.log(hello('Ada'), hola('Linus'));

// `this` in action
const user = {
  name: 'Ada',
  hobbies: ['math', 'poetry'],
  list() {
    // the arrow callback uses list()'s `this`
    return this.hobbies.map((h) => `${this.name} likes ${h}`);
  },
};
console.log(user.list());
```

:::exercise once()
Write a function `once(fn)` that returns a new function, which calls `fn` only the **first** time it's called. Every later call returns the first result. (This is a real utility in libraries like Lodash, and it's built with a closure.)
:::

```quiz
? What is a closure?
- A function with no parameters
+ A function that remembers the variables from the scope where it was created
- A way to close a browser tab
> Closures let functions hold private state.

? In a regular method called as obj.method(), what is `this`?
+ obj
- The global object
- The method itself
> For regular functions, `this` is whatever is to the left of the dot at call time.

? Why are arrow functions handy for callbacks inside methods?
- They're faster
+ They take `this` from the surrounding method
- They can't have parameters
> Arrow functions don't create their own `this` binding.
```
