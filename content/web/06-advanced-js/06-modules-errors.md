---
title: ES Modules, Error Handling & Debugging
minutes: 25
---

As your projects grow, one giant `script.js` turns into a nightmare. **Modules** let you split code into focused files. And knowing how to **handle errors** and **debug** will save you hours every week.

## ES Modules

Each file is a module, with its own scope. You choose what to share with `export` and what to bring in with `import`:

```js utils.js
export function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

export const TAX_RATE = 0.2;

export default function slugify(text) {   // one "default" export per file
  return text.toLowerCase().replace(/\s+/g, '-');
}
```

```js main.js
import slugify, { formatPrice, TAX_RATE } from './utils.js';
import * as utils from './utils.js';      // everything, as a namespace object

console.log(formatPrice(1999));           // $19.99
```

To use modules in the browser, add `type="module"` to the script tag:

```html
<script type="module" src="main.js"></script>
```

:::note Modules need a server
Browsers block module imports from `file://` URLs. Use **Live Server** (or any local server) when you work with modules. Module scripts are also deferred automatically.
:::

### Named vs default exports

| | Named | Default |
| --- | --- | --- |
| Export | `export function x() {}` | `export default function x() {}` |
| Import | `import { x } from './f.js'` (exact name) | `import anything from './f.js'` |
| How many | Many per file | One per file |

Node.js and React both use this exact syntax.

## Error handling

```js
try {
  const data = JSON.parse(userInput);   // might throw
  process(data);
} catch (err) {
  console.error('Invalid JSON:', err.message);
} finally {
  cleanup();                            // always runs
}
```

### Throwing your own errors

```js
function withdraw(account, amount) {
  if (amount <= 0) throw new Error('Amount must be positive');
  if (amount > account.balance) throw new RangeError('Insufficient funds');
  account.balance -= amount;
}
```

Throw `Error` objects, not strings: they come with a **stack trace** that shows where the error came from.

### Common error types

| Error | Typical cause |
| --- | --- |
| `ReferenceError` | Using a variable that doesn't exist (often a typo) |
| `TypeError` | Calling something that isn't a function, or reading a property of `undefined` or `null` |
| `SyntaxError` | Invalid code, or invalid JSON passed to `JSON.parse` |
| `RangeError` | A value outside the allowed range |

:::tip Read the error message!
It sounds obvious, but beginners often skip it. `TypeError: Cannot read properties of undefined (reading 'name') at app.js:42` tells you **exactly** what went wrong and where. Click the file link in the console to jump to that line.
:::

## Debugging techniques

1. **console methods:** `console.log`, `console.table(arrayOfObjects)`, `console.error`, and `console.log({ user, cart })` (wrapping variables in braces labels them).
2. **The `debugger` statement:** put `debugger;` in your code and, with DevTools open, execution pauses there. You can inspect every variable.
3. **Breakpoints:** in DevTools → **Sources**, click a line number to pause there. Then use *Step over*, *Step into*, the **Scope** panel and **Watch** expressions.
4. **Rubber-duck debugging:** explain your code out loud, line by line, to someone (or a rubber duck). You'll often spot the bug halfway through.
5. **Isolate it:** comment out code until the bug disappears, and the last thing you removed is the culprit. Then reproduce the bug in the smallest example you can.

```playground Error handling lab
--- js
function parseConfig(text) {
  try {
    const config = JSON.parse(text);
    if (!config.port) throw new Error('Missing "port" in config');
    return config;
  } catch (err) {
    console.error(`${err.name}: ${err.message}`);
    return { port: 3000 }; // sensible default
  }
}

console.log(parseConfig('{"port": 8080}'));
console.log(parseConfig('{"host": "localhost"}'));
console.log(parseConfig('{not valid json'));

// Common bugs to recognise:
const user = undefined;
try {
  console.log(user.name);
} catch (err) {
  console.error(err.message);
}

console.table([
  { name: 'Ada', score: 92 },
  { name: 'Alan', score: 85 },
]);
```

:::exercise Debug with breakpoints
Take your Todo app. Put a breakpoint inside your `toggleTodo` function in DevTools → Sources, then click a checkbox. Step through the code line by line and watch the `todos` state change in the Scope panel. Then split the app into modules: `storage.js`, `render.js` and `main.js`.
:::

```quiz
? How do you import a default export?
+ import myThing from './file.js'
- import { default } from './file.js'
- require('./file.js').default only
> Default imports don't use braces, and you can name them whatever you like.

? What attribute do browser scripts need in order to use import/export?
- defer
+ type="module"
- async
> <script type="module" src="main.js"></script>

? "TypeError: Cannot read properties of undefined (reading 'x')" means…
- x is misspelled
+ You tried to read .x on something that is undefined
- The file wasn't found
> Find which object is undefined on that line, then work out why.
```
