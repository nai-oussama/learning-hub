---
title: Events
minutes: 30
---

**Events** are things that happen: a click, a key press, a form submission, the page finishing loading. You can *listen* for an event and run a function when it happens.

## addEventListener

```js
const button = document.querySelector('#like');

button.addEventListener('click', () => {
  console.log('Liked!');
});
```

The function you pass in is called the **event handler** (or listener). It's a callback: the browser calls it for you, every time the event happens.

## Common events

| Event | Fires when… |
| --- | --- |
| `click` | An element is clicked (or activated with Enter/Space on buttons) |
| `input` | The value of an input changes, on every keystroke |
| `change` | An input's value is committed (selects, checkboxes, or blur) |
| `submit` | A form is submitted |
| `keydown` / `keyup` | A key is pressed / released |
| `mouseenter` / `mouseleave` | The pointer enters / leaves an element |
| `focus` / `blur` | An element gains / loses focus |
| `DOMContentLoaded` | The HTML has been fully parsed |
| `scroll`, `resize` | The page scrolls or the window resizes |

## The event object

Your handler receives an **event object** full of useful information:

```js
document.addEventListener('keydown', (event) => {
  console.log(event.key);        // 'a', 'Enter', 'ArrowUp'…
  if (event.key === 'Escape') closeModal();
});

button.addEventListener('click', (e) => {
  console.log(e.target);         // the element that was actually clicked
  console.log(e.currentTarget);  // the element the listener is attached to
});

input.addEventListener('input', (e) => {
  console.log(e.target.value);   // the current text
});
```

## preventDefault

Some events have a **default behavior**: links navigate, and forms reload the page. Stop it with `preventDefault()`:

```js
form.addEventListener('submit', (e) => {
  e.preventDefault();  // don't reload the page; we'll handle it with JS
  // …
});
```

## Event bubbling and delegation

When you click an element, the event **bubbles up** through all of its ancestors: `li` → `ul` → `body` → `document`. That lets you use **one** listener on a parent to handle clicks on many children, even children that get added later:

```js
// ✅ Event delegation: one listener for the whole list
list.addEventListener('click', (e) => {
  const deleteBtn = e.target.closest('.delete');
  if (!deleteBtn) return;               // the click wasn't on a delete button
  deleteBtn.closest('li').remove();
});
```

This is the standard way to handle lists that change, like todo apps and comment threads.

## Removing listeners

```js
function onScroll() { /* … */ }
window.addEventListener('scroll', onScroll);
window.removeEventListener('scroll', onScroll); // must be the same function reference
```

```playground Event playground
--- html
<button id="counter">Clicked 0 times</button>

<p><input id="name" placeholder="Type your name"> <span id="greeting"></span></p>

<ul id="list">
  <li>Apples <button class="delete">✕</button></li>
  <li>Bread <button class="delete">✕</button></li>
  <li>Cheese <button class="delete">✕</button></li>
</ul>
<button id="add">Add item</button>

<p>Press any key… <kbd id="key">-</kbd></p>
--- css
body { font-family: sans-serif; }
.delete { border: 0; background: none; color: crimson; cursor: pointer; }
kbd { border: 1px solid #ccc; padding: 2px 6px; border-radius: 4px; }
--- js
// 1. Counter
let count = 0;
const counterBtn = document.querySelector('#counter');
counterBtn.addEventListener('click', () => {
  count++;
  counterBtn.textContent = `Clicked ${count} time${count === 1 ? '' : 's'}`;
});

// 2. Live input
document.querySelector('#name').addEventListener('input', (e) => {
  const name = e.target.value.trim();
  document.querySelector('#greeting').textContent = name ? `Hi, ${name}! 👋` : '';
});

// 3. Event delegation: works for new items too
const list = document.querySelector('#list');
list.addEventListener('click', (e) => {
  if (e.target.matches('.delete')) e.target.closest('li').remove();
});
document.querySelector('#add').addEventListener('click', () => {
  const li = document.createElement('li');
  li.innerHTML = `Item ${list.children.length + 1} <button class="delete">✕</button>`;
  list.append(li);
});

// 4. Keyboard
document.addEventListener('keydown', (e) => {
  document.querySelector('#key').textContent = e.key;
});
```

:::exercise Interactive widgets
Build each of these with HTML, CSS and JavaScript:
1. A **dark-mode toggle** button that toggles a `dark` class on `<body>`.
2. A **character counter** under a textarea ("42 / 280") that turns red when you go over the limit.
3. An **accordion**: clicking a question shows or hides its answer (toggle a class).
4. A **modal** that opens on a button click and closes on ✕, on a click outside it, or on the Escape key.
:::

```quiz
? What does e.preventDefault() do on a form submit event?
+ Stops the browser's default behavior of reloading or navigating
- Stops the event from bubbling to parents
- Removes the event listener
> Bubbling is stopped with e.stopPropagation(), which is a different thing.

? What is event delegation?
- Attaching a listener to every child element
+ Attaching one listener to a parent and checking e.target to handle child events
- Passing events between files
> It works because events bubble up, and it also handles elements added later.

? Which event fires on every keystroke in a text input?
- change
+ input
- submit
> change fires when the value is committed (usually on blur). input fires on every change.
```
