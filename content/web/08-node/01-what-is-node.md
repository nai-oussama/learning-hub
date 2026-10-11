---
title: What is Node.js?
minutes: 20
---

Until 2009, JavaScript could only run inside browsers. **Node.js** took Chrome's JavaScript engine (V8) and made it run anywhere: on your computer and on servers. You can now use **one language for the whole stack**.

## Browser JS vs Node.js

| | Browser | Node.js |
| --- | --- | --- |
| Runs | In a web page | On a computer or server |
| Has `document`, `window` | ✅ | ❌ (there's no page!) |
| Can read and write files | ❌ | ✅ `fs` module |
| Can start a web server | ❌ | ✅ `http` module |
| Can access a database | ❌ (not directly) | ✅ |
| Global object | `window` | `globalThis` / `global` |
| Same JavaScript language | ✅ | ✅ (variables, functions, arrays, async… all the same) |

Everything you learned in the JavaScript modules still applies. Only the **environment** changes.

## Running JavaScript with Node

Check that Node is installed:

```bash
node --version
```

### The REPL

Type `node` with no file to get an interactive prompt (a **R**ead-**E**val-**P**rint **L**oop):

```bash
$ node
> 2 + 2
4
> [1, 2, 3].map(n => n * 2)
[ 2, 4, 6 ]
> .exit
```

### Running a file

```js hello.js
const name = 'Node';
console.log(`Hello from ${name}!`);
console.log('Platform:', process.platform);
console.log('Node version:', process.version);
```

```bash
node hello.js
```

`console.log` output goes to your **terminal**, not to a browser console.

## The process object

`process` holds information about the running program:

```js args.js
// node args.js Ada 36
console.log(process.argv);
// [ '/usr/local/bin/node', '/path/to/args.js', 'Ada', '36' ]

const [, , name, age] = process.argv;
console.log(`${name} is ${age}`);

console.log(process.cwd());   // the current working directory
console.log(process.env.HOME); // environment variables
process.exit(0);               // quit (0 = success, anything else = error)
```

## Auto-restart while you develop

Node has a built-in watch mode that re-runs your file every time you save:

```bash
node --watch hello.js
```

## Why Node for the back end?

- **One language** for front end and back end, so you can share knowledge and even code.
- **Fast for I/O:** Node's non-blocking, async model handles thousands of connections (APIs, chat, streaming) efficiently.
- **npm:** the largest package ecosystem in the world.
- Used by Netflix, PayPal, LinkedIn, Uber, NASA…

:::note Not ideal for everything
Heavy CPU work (like video encoding or big number crunching) blocks Node's single thread. For typical web apps, which mostly wait on databases and networks, Node is excellent.
:::

:::exercise Command-line calculator
Create `calc.js` that takes an operation and two numbers from `process.argv`:

```bash
node calc.js add 5 3        # 8
node calc.js multiply 4 2.5 # 10
node calc.js divide 1 0     # Error: cannot divide by zero
```

Remember that arguments arrive as **strings**. Print a usage message if any arguments are missing, and exit with code 1.
:::

```quiz
? Which of these is NOT available in Node.js?
- console.log
- setTimeout
+ document.querySelector
> There's no web page in Node, so there's no DOM.

? What does process.argv contain?
+ The command-line arguments the program was started with
- Environment variables
- The program's output
> The first two entries are the node path and the script path.

? What does `node --watch app.js` do?
- Runs the file once, silently
+ Re-runs the file automatically whenever you save changes
- Watches network traffic
> It's built into modern Node, so you no longer need nodemon.
```
