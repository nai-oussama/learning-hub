---
title: Changing the Page
minutes: 25
---

Once you've selected an element, you can change its text, attributes, classes and styles, or create brand-new elements.

## Text and HTML

```js
const title = document.querySelector('h1');

title.textContent = 'New title';            // ✅ safe: treated as plain text
title.innerHTML = 'New <em>title</em>';     // parses HTML
```

:::warning innerHTML and user input = danger
Never put **user-provided** text into `innerHTML`. If someone types `<img src=x onerror="stealCookies()">` as their username, that code runs. This attack is called **XSS** (cross-site scripting). Use `textContent` for anything that came from users.
:::

## Attributes

```js
const link = document.querySelector('a');
link.href = 'https://example.com';
link.getAttribute('href');
link.setAttribute('target', '_blank');
link.removeAttribute('target');

const img = document.querySelector('img');
img.src = 'cat.jpg';
img.alt = 'A cat';

const input = document.querySelector('input');
input.value;          // what the user typed
input.disabled = true;

// data-* attributes, for storing your own data on elements
// <li data-id="42" data-priority="high">
li.dataset.id;        // '42'
li.dataset.priority;  // 'high'
```

## Classes ✅ (the best way to change styles)

```js
el.classList.add('active');
el.classList.remove('hidden');
el.classList.toggle('dark');           // add it if missing, remove it if present
el.classList.contains('active');       // true / false
```

Keep the **styling in CSS** and let JavaScript **toggle classes**. That's much easier to maintain than setting styles one by one.

## Inline styles

```js
el.style.color = 'red';
el.style.backgroundColor = '#eee';  // camelCase versions of the CSS property names
el.style.display = 'none';
```

Use inline styles for values that are truly dynamic (like the width of a progress bar set from a percentage). Use classes for everything else.

## Creating and removing elements

```js
const li = document.createElement('li');
li.textContent = 'Buy milk';
li.classList.add('todo');

const list = document.querySelector('ul');
list.append(li);          // add as the last child
list.prepend(li);         // add as the first child
someEl.before(li);        // insert before someEl
someEl.after(li);

li.remove();              // delete it
list.replaceChildren();   // remove all children
```

## Rendering a list from data

This pattern, **data → DOM**, is the heart of every app (and exactly what React automates later):

```js
const todos = ['Learn DOM', 'Build app', 'Celebrate'];
const ul = document.querySelector('#list');

function render() {
  ul.replaceChildren();               // clear the list
  for (const text of todos) {
    const li = document.createElement('li');
    li.textContent = text;
    ul.append(li);
  }
}
render();
```

```playground DOM manipulation
--- html
<div class="card" id="card">
  <h2 id="name">Product</h2>
  <p id="price">$0</p>
  <ul id="tags"></ul>
</div>
--- css
.card { padding: 16px; border: 2px solid #ddd; border-radius: 10px; width: 240px; font-family: sans-serif; }
.card.featured { border-color: gold; background: #fffbea; }
#tags li { display: inline-block; background: #e0e7ff; padding: 2px 8px; margin: 2px; border-radius: 99px; font-size: 13px; }
--- js
const product = { name: 'Mechanical Keyboard', price: 89, tags: ['tech', 'office', 'new'], featured: true };

document.querySelector('#name').textContent = product.name;
document.querySelector('#price').textContent = `$${product.price}`;

const tagList = document.querySelector('#tags');
for (const tag of product.tags) {
  const li = document.createElement('li');
  li.textContent = '#' + tag;
  tagList.append(li);
}

if (product.featured) {
  document.querySelector('#card').classList.add('featured');
}

// Try: change the product data and watch the card update.
```

:::exercise Render a contact list
Given an array of contact objects (`name`, `email`, `favorite`), render each contact as a card in a container: the name in an `h3`, the email as a `mailto:` link, and a `favorite` class on the card when `favorite` is true (style it with CSS). Use `textContent`, not `innerHTML`.
:::

```quiz
? Which is safe to use with text the user typed?
+ textContent
- innerHTML
- outerHTML
> textContent never parses HTML, so it can't run injected code.

? What does classList.toggle('open') do?
- Always adds 'open'
+ Adds 'open' if it's missing and removes it if it's present
- Checks whether 'open' exists
> It's perfect for menus, modals and dark mode.

? How do you read `<div data-user-id="7">` in JavaScript?
- el.data.userId
+ el.dataset.userId
- el.getData('user-id')
> data-* attributes are available on el.dataset, with names converted to camelCase.
```
