---
title: Modules & npm
minutes: 25
---

## Modules in Node

Node supports two module systems. You'll see both in tutorials and real codebases:

```js
// CommonJS (older, still very common)
const fs = require('fs');
module.exports = { add };

// ES Modules ✅ (modern, the same syntax as the browser)
import fs from 'node:fs';
export function add(a, b) { return a + b; }
```

We'll use **ES Modules** in this course. To enable them, set `"type": "module"` in `package.json` (more on that below), or name your files `.mjs`.

```js math.js
export const add = (a, b) => a + b;
export const multiply = (a, b) => a * b;
```

```js app.js
import { add, multiply } from './math.js';   // the .js extension is required in Node ESM
console.log(add(2, 3), multiply(2, 3));
```

### Built-in modules

Node ships with powerful modules. Import them with the `node:` prefix:

| Module | For |
| --- | --- |
| `node:fs` / `node:fs/promises` | Reading and writing files |
| `node:path` | Building file paths that work on every OS |
| `node:http` | Creating web servers |
| `node:os` | Information about the operating system |
| `node:crypto` | Hashing, random IDs (`crypto.randomUUID()`) |
| `node:events` | The EventEmitter |
| `node:test` | A built-in test runner |

## package.json

Every Node project has a `package.json`, its ID card. Create one with:

```bash
mkdir my-app && cd my-app
npm init -y
```

```json package.json
{
  "name": "my-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node index.js",
    "dev": "node --watch index.js"
  },
  "dependencies": {},
  "devDependencies": {}
}
```

Add `"type": "module"` yourself to use `import`/`export`.

## npm: the Node Package Manager

**npm** gives you access to more than 2 million open-source packages.

```bash
npm install express          # add a dependency (short form: npm i express)
npm install -D eslint        # a dev dependency (only needed while developing)
npm install                  # install everything listed in package.json
npm uninstall express        # remove a package
npm run dev                  # run a script from package.json
npm start                    # shortcut for "npm run start"
npx some-tool                # run a package's command without installing it globally
```

What happens when you install a package:

- The package is downloaded into the **`node_modules/`** folder (which can get huge).
- It's recorded in `package.json` under `dependencies`.
- The exact versions are locked in **`package-lock.json`**. Commit this file, so everyone gets identical versions.

:::warning Never commit node_modules
Add `node_modules/` to `.gitignore`. Anyone can recreate it by running `npm install`.
:::

### Version numbers (semver)

```text
"express": "^4.19.2"
            │ │  │ └ patch: bug fixes
            │ │  └── minor: new features, backwards compatible
            │ └───── major: breaking changes
            └─────── ^ means "allow minor and patch updates"
```

## Using a package

```bash
npm install picocolors
```

```js index.js
import pc from 'picocolors';

console.log(pc.green('✔ Success!'));
console.log(pc.red(pc.bold('✖ Something failed')));
```

:::tip Choosing packages
Before installing a package, check its weekly downloads, its last publish date and its open issues on [npmjs.com](https://www.npmjs.com). Fewer dependencies means fewer things that can break. Don't install a package for something you can write in five lines.
:::

:::exercise Set up a project properly
1. Create a `greeter` folder, run `npm init -y`, and add `"type": "module"`.
2. Create `lib/format.js` that exports a `greet(name)` function.
3. Install `picocolors` and use it in `index.js` to print a colored greeting.
4. Add `start` and `dev` scripts, and run them with npm.
5. `git init`, add a `.gitignore` containing `node_modules/`, and commit.
:::

```quiz
? What does `"type": "module"` in package.json do?
+ Lets you use import/export (ES Modules) in .js files
- Turns the project into an npm package
- Installs all modules
> Without it, Node treats .js files as CommonJS.

? Which file should NOT be committed to Git?
- package.json
- package-lock.json
+ node_modules/
> node_modules can be rebuilt from package.json + package-lock.json.

? What's a devDependency?
- A dependency that's still in development
+ A package needed only while developing, like a linter or test runner
- A dependency that's installed globally
> Install with npm install -D.
```
