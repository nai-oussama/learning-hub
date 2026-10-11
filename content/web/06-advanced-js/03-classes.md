---
title: Classes & Object-Oriented JavaScript
minutes: 20
---

A **class** is a blueprint for creating many similar objects. You'll see classes in Node.js libraries, in error handling, and in many codebases, so it's worth knowing them well.

## Defining a class

```js
class Product {
  constructor(name, price) {   // runs when you call `new`
    this.name = name;
    this.price = price;
  }

  // methods are shared by every instance
  priceWithTax(rate = 0.2) {
    return this.price * (1 + rate);
  }

  describe() {
    return `${this.name}: $${this.price}`;
  }
}

const laptop = new Product('Laptop', 1000);
const mouse = new Product('Mouse', 25);
laptop.describe();         // 'Laptop: $1000'
mouse.priceWithTax();      // 30
laptop instanceof Product; // true
```

## Getters, setters, static and private

```js
class Temperature {
  #celsius;                       // # = private field: can't be accessed from outside

  constructor(c) { this.#celsius = c; }

  get fahrenheit() {              // read like a property: t.fahrenheit
    return this.#celsius * 9 / 5 + 32;
  }

  set celsius(value) {            // assign like a property: t.celsius = 30
    if (value < -273.15) throw new Error('Below absolute zero!');
    this.#celsius = value;
  }

  static fromFahrenheit(f) {      // called on the class itself: Temperature.fromFahrenheit(212)
    return new Temperature((f - 32) * 5 / 9);
  }
}
```

## Inheritance

`extends` creates a specialized version of a class. Inside it, `super` calls the parent:

```js
class DigitalProduct extends Product {
  constructor(name, price, fileSizeMb) {
    super(name, price);          // must be called before using `this`
    this.fileSizeMb = fileSizeMb;
  }

  describe() {                    // override the parent's method
    return `${super.describe()} (${this.fileSizeMb} MB download)`;
  }
}
```

A very common real-world use is **custom errors**, which you'll use in your Express APIs:

```js
class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.status = 404;
  }
}
```

:::tip Classes vs plain objects and functions
JavaScript doesn't force you into OOP. Much modern code (including React) prefers plain objects and functions. Use classes when you have many objects that share behavior and internal state. Otherwise, plain objects and functions are often simpler.
:::

```playground Classes lab
--- js
class BankAccount {
  #balance = 0;
  #history = [];

  constructor(owner) {
    this.owner = owner;
  }

  deposit(amount) {
    if (amount <= 0) throw new Error('Deposit must be positive');
    this.#balance += amount;
    this.#history.push({ type: 'deposit', amount });
    return this;  // returning `this` allows chaining
  }

  withdraw(amount) {
    if (amount > this.#balance) throw new Error('Insufficient funds');
    this.#balance -= amount;
    this.#history.push({ type: 'withdraw', amount });
    return this;
  }

  get balance() {
    return this.#balance;
  }

  get statement() {
    return this.#history.map((t) => `${t.type.padEnd(8)} $${t.amount}`).join('\n');
  }
}

class SavingsAccount extends BankAccount {
  addInterest(rate) {
    return this.deposit(Math.round(this.balance * rate));
  }
}

const acct = new SavingsAccount('Ada');
acct.deposit(100).deposit(50).withdraw(30).addInterest(0.1);
console.log(acct.owner, 'has $' + acct.balance);
console.log(acct.statement);

try {
  acct.withdraw(10_000);
} catch (err) {
  console.error(err.message);
}
console.log(acct.balance_private); // undefined: private fields really are private
```

:::exercise Shapes
Create a `Shape` class with a `name` and an `area()` method that throws "not implemented". Then create `Circle` and `Rectangle` classes that extend it and implement `area()`. Make an array of mixed shapes and use `map` to log each shape's name and area.
:::

```quiz
? What keyword creates an instance of a class?
+ new
- create
- instance
> new Product('Laptop', 1000)

? In a subclass constructor, what must you call before using `this`?
- this.parent()
+ super()
- extends()
> super() runs the parent class's constructor.

? What does the # prefix on a class field mean?
- It's a static field
+ It's private and can't be accessed from outside the class
- It's a comment
> Private fields are enforced by the language itself.
```
