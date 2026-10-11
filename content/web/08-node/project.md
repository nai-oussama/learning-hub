---
title: Command-Line Notes App
difficulty: Intermediate
time: 5–8 hours
summary: A real CLI tool built with Node. Add, list, search, read and delete notes stored in a JSON file, with colorful output and proper error handling.
---

Build a notes app that runs entirely in the terminal. It's great practice with modules, the file system, `process.argv`, async/await and npm.

## How it should work

```bash
node notes.js add "Shopping" "Milk, eggs, coffee"
✔ Note "Shopping" added (id: 3)

node notes.js list
 1  Shopping      2025-03-14
 2  Ideas         2025-03-12
 3  Meeting       2025-03-10

node notes.js read 1
# Shopping
Milk, eggs, coffee

node notes.js search coffee
node notes.js remove 1
node notes.js help
```

## Requirements

### Commands
- [ ] `add <title> <body>` creates a note with an `id`, `title`, `body` and `createdAt`
- [ ] `list` shows all notes in a neat table (id, title, date), newest first
- [ ] `read <id>` shows one note in full
- [ ] `search <text>` lists notes whose title or body contains the text (case-insensitive)
- [ ] `remove <id>` deletes a note
- [ ] `help` (and any unknown command) prints usage instructions

### Behavior
- [ ] Notes persist in `notes.json`, located next to the script (use `import.meta.dirname`, so it works from any folder)
- [ ] The first run works even though `notes.json` doesn't exist yet
- [ ] Clear error messages for missing arguments, unknown ids and duplicate titles, and the process exits with code `1` on an error
- [ ] Colored output with `picocolors` (green for success, red for errors)

### Code structure
- [ ] `package.json` with `"type": "module"` and a `bin` entry
- [ ] Separate modules: `store.js` (load/save), `commands.js` (one function per command), `notes.js` (parses arguments and dispatches commands)
- [ ] The repo is on GitHub with a README showing example usage

## Hints

:::tip A command dispatch table
```js
const commands = { add, list, read, search, remove, help };
const [cmd, ...args] = process.argv.slice(2);
const run = commands[cmd] ?? help;
await run(...args);
```
:::

:::tip Make it a global command
Add `#!/usr/bin/env node` as the first line of `notes.js`, plus `"bin": { "notes": "./notes.js" }` in `package.json`, then run `npm link`. Now you can type `notes list` from anywhere!
:::

## Stretch goals

- [ ] `edit <id> --title "New title"` using Node's built-in `util.parseArgs`
- [ ] Tags: `add "Title" "Body" --tag work`, plus `list --tag work`
- [ ] Interactive mode with `node:readline/promises` (prompts for the title and body)
- [ ] `export` writes all notes to a Markdown file
- [ ] Tests for your command functions using `node:test` (you'll learn this in Module 13)
