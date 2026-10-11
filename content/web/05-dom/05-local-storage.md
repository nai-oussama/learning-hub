---
title: Saving Data with localStorage
minutes: 20
---

Refresh a page and every variable is gone. **localStorage** lets you save data in the browser so it survives reloads and restarts. It's perfect for todo lists, settings and drafts.

## The API

```js
localStorage.setItem('theme', 'dark');   // save
localStorage.getItem('theme');           // 'dark' (or null if the key doesn't exist)
localStorage.removeItem('theme');        // delete one key
localStorage.clear();                    // delete everything for this site
```

## Storing objects and arrays: JSON

localStorage can only store **strings**. Convert with JSON:

```js
const todos = [{ id: 1, text: 'Learn localStorage', done: false }];

// Save
localStorage.setItem('todos', JSON.stringify(todos));

// Load (with a fallback for the first visit)
const saved = JSON.parse(localStorage.getItem('todos')) || [];
```

## The state → render → save pattern

Here's a clean way to structure small apps:

1. Keep your data in **one variable** (the *state*).
2. Write one `render()` function that draws the UI from the state.
3. Whenever something changes: **update the state → save → render**.

```js
let todos = JSON.parse(localStorage.getItem('todos')) || [];

function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function addTodo(text) {
  todos.push({ id: Date.now(), text, done: false });
  save();
  render();
}
```

You never update the DOM "by hand" in several places, so the UI always matches the data. This is exactly how React thinks, and you're learning it now with vanilla JS.

## Limits and cautions

- There's about **5 MB** per site.
- The data is per browser and per device. It doesn't sync anywhere.
- **Never store secrets** (passwords, tokens for sensitive systems) in localStorage. Any JavaScript on the page can read it.
- `sessionStorage` has the same API but is cleared when the tab closes.

:::tip Inspect it
DevTools → **Application** tab → **Local Storage** shows every saved key, and you can edit or delete them by hand.
:::

```playground Persistent notes
--- html
<h2>Quick notes</h2>
<form id="form"><input id="input" placeholder="Write a note…" autocomplete="off"> <button>Add</button></form>
<ul id="list"></ul>
<p><small>Note: this preview runs in a sandbox, so storage is simulated here. Try the same code in your own project!</small></p>
--- css
body { font-family: system-ui, sans-serif; }
li { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
li button { border: 0; background: none; color: crimson; cursor: pointer; }
--- js
// In the sandbox, localStorage is blocked, so we fall back to an in-memory store.
const store = (() => {
  try { localStorage.setItem('_t', '1'); return localStorage; }
  catch { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => (m[k] = String(v)) }; }
})();

let notes = JSON.parse(store.getItem('notes')) || ['Remember to drink water'];

function save() {
  store.setItem('notes', JSON.stringify(notes));
}

function render() {
  const list = document.querySelector('#list');
  list.replaceChildren();
  notes.forEach((note, i) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = note;
    const del = document.createElement('button');
    del.textContent = '✕';
    del.dataset.index = i;
    li.append(span, del);
    list.append(li);
  });
}

document.querySelector('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.querySelector('#input');
  if (!input.value.trim()) return;
  notes.push(input.value.trim());
  input.value = '';
  save();
  render();
});

document.querySelector('#list').addEventListener('click', (e) => {
  if (e.target.dataset.index === undefined) return;
  notes.splice(Number(e.target.dataset.index), 1);
  save();
  render();
});

render();
console.log('Saved notes:', store.getItem('notes'));
```

:::exercise Remember preferences
Add a dark-mode toggle to one of your earlier projects that **remembers** the user's choice using localStorage. Then make it default to the OS setting on the first visit: `matchMedia('(prefers-color-scheme: dark)').matches`.
:::

```quiz
? What type of data can localStorage store directly?
- Any JavaScript value
+ Only strings
- Only numbers and strings
> Use JSON.stringify to save objects and arrays, and JSON.parse to load them.

? What does localStorage.getItem('missing') return?
+ null
- undefined
- An empty string
> That's why `JSON.parse(...) || []` is a common fallback.

? Which should you NEVER keep in localStorage?
- A theme preference
- A draft blog post
+ A password
> Any script running on the page can read localStorage.
```
