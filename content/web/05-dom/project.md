---
title: Todo App
difficulty: Intermediate
time: 6–10 hours
summary: A complete todo app with add, edit, delete, filters and persistence. It's the classic project for mastering the DOM and app state.
---

The todo app is a rite of passage, and for good reason. It covers **C**reate, **R**ead, **U**pdate and **D**elete (CRUD), events, state, rendering and persistence. That's the same set of operations you'll later build on the server.

## Features

### Core
- [ ] Add a todo with a form (Enter key or button). Empty or whitespace-only todos are rejected
- [ ] Each todo shows its text, a checkbox to mark it done, and a delete button
- [ ] Completed todos look different (struck through or faded)
- [ ] A counter shows "3 items left"
- [ ] Todos are saved to localStorage and survive a page reload

### Filters & bulk actions
- [ ] Filter buttons: **All / Active / Completed**, with the current filter highlighted
- [ ] A "Clear completed" button
- [ ] A "Mark all as done" toggle

### Editing
- [ ] Double-click a todo's text to edit it in place (swap it for an `<input>`)
- [ ] Enter saves, Escape cancels, and saving an empty value deletes the todo

### Code quality
- [ ] All data lives in a single `todos` array of objects: `{ id, text, done, createdAt }`
- [ ] One `render()` function rebuilds the list from state, and nothing else touches the list DOM
- [ ] Event delegation on the list (one listener, not one per todo)
- [ ] User text is inserted with `textContent` (no XSS!)
- [ ] It works with the keyboard alone and every control has an accessible label

## Suggested structure

```js app.js
// ----- state -----
let todos = load();
let filter = 'all';

// ----- persistence -----
function load() { /* JSON.parse from localStorage, or [] */ }
function save() { /* JSON.stringify to localStorage */ }

// ----- actions (change state, then save + render) -----
function addTodo(text) {}
function toggleTodo(id) {}
function deleteTodo(id) {}
function editTodo(id, newText) {}
function clearCompleted() {}

// ----- rendering -----
function getVisibleTodos() { /* apply the filter */ }
function render() {}

// ----- events -----
// form submit, list click (delegation), list dblclick, filter buttons…

render();
```

:::tip Use ids, not array indexes
Give each todo `id: crypto.randomUUID()` (or `Date.now()`), and store it on the element with `li.dataset.id = todo.id`. Indexes change when you filter or delete, and ids don't.
:::

:::tip Debugging state
Add `window.todos = todos` temporarily so you can inspect the state from the console. Or use `console.table(todos)`.
:::

## Stretch goals

- [ ] Drag and drop to reorder (the HTML Drag and Drop API)
- [ ] Due dates, with overdue todos highlighted
- [ ] Multiple lists (Work, Personal), with tabs
- [ ] Animate items being added and removed
- [ ] Deploy it to GitHub Pages after the Git module
