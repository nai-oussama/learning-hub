---
title: Asynchronous JavaScript & Promises
minutes: 30
---

Some things take time: downloading data, reading a file, querying a database. JavaScript doesn't freeze while it waits. It starts the task, carries on with other work, and handles the result when it arrives. This is **asynchronous** programming, and it's essential for both front-end and back-end work.

## Synchronous vs asynchronous

```js
console.log('1. Start');

setTimeout(() => {
  console.log('3. Timer done');   // runs later
}, 1000);

console.log('2. End');
// Output: 1. Start → 2. End → 3. Timer done
```

JavaScript runs on a **single thread**. Slow tasks like timers and network requests are handed to the browser (or to Node), and their callbacks are put in a queue. The **event loop** runs those callbacks once the current code has finished.

## The problem with callbacks

The old style passed a callback for "when you're done". Nesting several of them leads to **callback hell**:

```js
getUser(id, (user) => {
  getPosts(user.id, (posts) => {
    getComments(posts[0].id, (comments) => {
      // 😵 the pyramid of doom, with error handling everywhere
    });
  });
});
```

## Promises

A **Promise** is an object that represents a value that *will be available later*. It's always in one of three states:

```text
pending ──▶ fulfilled (resolved with a value)
        └─▶ rejected  (failed with an error)
```

### Consuming promises

```js
fetchUser(1)
  .then((user) => fetchPosts(user.id))    // return a promise to chain it
  .then((posts) => console.log(posts))
  .catch((err) => console.error(err))     // catches an error from ANY step above
  .finally(() => hideSpinner());          // runs either way
```

The chain is flat, with one place to handle errors.

### Creating promises

You'll mostly *consume* promises (`fetch` and database libraries return them), but here's how they're made:

```js
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function rollDice() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const n = Math.ceil(Math.random() * 6);
      if (n === 1) reject(new Error('Rolled a 1. You lose!'));
      else resolve(n);
    }, 500);
  });
}
```

## Running promises in parallel

```js
// Wait for ALL of them (fails fast if any rejects)
const [user, settings] = await Promise.all([fetchUser(), fetchSettings()]);

// Wait for all of them and get every outcome, even failures
const results = await Promise.allSettled([a(), b(), c()]);

// The first one to finish wins
const fastest = await Promise.race([fetchFromA(), fetchFromB()]);
```

```playground Promises lab
--- js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function rollDice() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const n = Math.ceil(Math.random() * 6);
      n === 1 ? reject(new Error('Rolled a 1!')) : resolve(n);
    }, 400);
  });
}

console.log('Rolling…');

rollDice()
  .then((n) => {
    console.log('First roll:', n);
    return rollDice();             // chain another async step
  })
  .then((n) => console.log('Second roll:', n))
  .catch((err) => console.error('Failed:', err.message))
  .finally(() => console.log('Done rolling.'));

// Several in parallel
Promise.all([wait(300).then(() => 'A'), wait(100).then(() => 'B')])
  .then((results) => console.log('All done:', results));

console.log('This logs before any roll. That is async!');
```

Run it several times. You'll sometimes see the error path.

:::exercise Event loop prediction
Predict the order of the output, then run it to check:
```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```
(Hint: promise callbacks, called "microtasks", run before timer callbacks.)
:::

```quiz
? What are the three states of a Promise?
+ pending, fulfilled, rejected
- start, middle, end
- waiting, success, retry
> A promise settles once, either fulfilled or rejected.

? Where should you handle errors in a .then() chain?
- In every .then
+ In a .catch() at the end of the chain
- Errors in promises can't be handled
> One .catch handles a rejection from any earlier step.

? What does Promise.all do if one of the promises rejects?
- Ignores it
+ Rejects immediately with that error
- Retries it
> Use Promise.allSettled when you want every result regardless.
```
