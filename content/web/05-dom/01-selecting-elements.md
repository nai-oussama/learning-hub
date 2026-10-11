---
title: The DOM & Selecting Elements
minutes: 20
---

When the browser loads your HTML, it builds a tree of objects in memory called the **DOM** (Document Object Model). JavaScript can read and change that tree, and the page updates instantly. This is how every interactive website works.

## The DOM tree

```html
<body>
  <h1>Title</h1>
  <ul>
    <li>One</li>
    <li>Two</li>
  </ul>
</body>
```

```text
document
└── html
    └── body
        ├── h1  ── "Title"
        └── ul
            ├── li ── "One"
            └── li ── "Two"
```

Each box is a **node**. Elements have parents, children and siblings, just like a family tree.

## Selecting elements

```js
// ✅ Modern: use CSS selectors (you already know them!)
const title = document.querySelector('h1');           // the FIRST match (or null)
const button = document.querySelector('#save-btn');   // by id
const firstCard = document.querySelector('.card');    // by class
const items = document.querySelectorAll('.todo li');  // ALL matches (a NodeList)

// Older but still common
document.getElementById('save-btn');
document.getElementsByClassName('card');
```

A `NodeList` from `querySelectorAll` works with `forEach` and `for...of`. If you need `map` or `filter`, convert it to an array first with `[...items]` or `Array.from(items)`.

```js
document.querySelectorAll('.card').forEach((card) => {
  console.log(card.textContent);
});
```

## Searching within an element

You can call `querySelector` on **any element**, not just `document`. Then it only searches inside that element:

```js
const nav = document.querySelector('nav');
const navLinks = nav.querySelectorAll('a');
```

## Walking the tree

```js
el.parentElement        // the parent
el.children             // child elements
el.firstElementChild
el.nextElementSibling
el.closest('.card')     // the nearest ancestor (or itself) matching a selector ✅ very useful
```

:::warning Scripts that run too early
If your `<script>` is in the `<head>` without `defer`, it runs **before** the body exists, so `querySelector` returns `null`. Use `<script src="app.js" defer>`, or put the script at the end of `<body>`.
:::

```playground Select & inspect
--- html
<h1 id="title">My Todo List</h1>
<ul class="todos">
  <li class="todo">Learn the DOM</li>
  <li class="todo done">Learn arrays</li>
  <li class="todo">Build a project</li>
</ul>
--- css
.done { text-decoration: line-through; color: gray; }
--- js
const title = document.querySelector('#title');
console.log('Title text:', title.textContent);

const todos = document.querySelectorAll('.todo');
console.log('How many todos?', todos.length);

todos.forEach((li, i) => console.log(i, li.textContent));

const done = document.querySelector('.todo.done');
console.log('Done item:', done.textContent);
console.log('Its parent:', done.parentElement);
console.log('Next sibling:', done.nextElementSibling.textContent);

console.log('Missing element:', document.querySelector('.nope')); // null
```

:::exercise Explore a real page
Open any website, open the Console, and try `document.querySelectorAll('a').length` (how many links are there?), `document.querySelector('h1').textContent`, and `$0`, which is whatever element you last selected in the Elements panel.
:::

```quiz
? What does document.querySelector('.item') return when there are 5 matching elements?
+ The first matching element
- All 5 elements
- An array of 5 elements
> querySelector returns the first match. Use querySelectorAll for all of them.

? What does querySelector return if nothing matches?
- undefined
+ null
- An empty NodeList
> Always check for null if an element might not exist.

? Which method finds the nearest ANCESTOR that matches a selector?
- parentElement
+ closest()
- querySelector()
> closest() walks up the tree. It's very useful with event delegation.
```
