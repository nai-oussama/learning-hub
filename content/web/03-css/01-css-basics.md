---
title: CSS Basics & Selectors
minutes: 25
---

**CSS** (Cascading Style Sheets) controls how HTML *looks*: colors, fonts, spacing, layout, even animation. HTML says *what* things are. CSS says *how they appear*.

## Anatomy of a rule

```css
h1 {
  color: navy;
  font-size: 32px;
}
```

```text
selector   h1 {
             color: navy;        ← declaration (property: value;)
             font-size: 32px;    ← declaration
           }
```

- The **selector** picks which elements to style.
- Each **declaration** is a `property: value;` pair. Don't forget the semicolon!

## Three ways to add CSS

```html
<!-- 1. External stylesheet (✅ use this) -->
<link rel="stylesheet" href="style.css">

<!-- 2. Internal <style> block (fine for quick experiments) -->
<style>
  p { color: gray; }
</style>

<!-- 3. Inline style attribute (avoid; hard to maintain) -->
<p style="color: red;">Hi</p>
```

Put the `<link>` in the `<head>`. One stylesheet can style every page of your site.

## Selectors

| Selector | Example | Matches |
| --- | --- | --- |
| Type | `p` | Every `<p>` |
| Class | `.card` | Elements with `class="card"` |
| ID | `#hero` | The element with `id="hero"` |
| Universal | `*` | Everything |
| Group | `h1, h2, h3` | Each selector in the list |
| Descendant | `nav a` | `<a>` anywhere inside `<nav>` |
| Child | `ul > li` | `<li>` *directly* inside a `<ul>` |
| Attribute | `input[type="email"]` | Email inputs |
| Pseudo-class | `a:hover`, `li:first-child` | Elements in a state or position |
| Pseudo-element | `p::first-line`, `.x::before` | A part of an element |

:::tip Classes are your main tool
Use **classes** for almost all styling. They're reusable, and an element can have several: `class="card featured"`. IDs are unique per page and are best kept for links and JavaScript.
:::

### Useful pseudo-classes

```css
a:hover { color: hotpink; }          /* mouse is over it */
button:focus-visible { outline: 3px solid orange; }  /* keyboard focus */
li:nth-child(odd) { background: #f4f4f4; }  /* zebra stripes */
input:invalid { border-color: red; }
p:not(.intro) { color: gray; }
```

## Try it

Change the selectors and values. Can you make only the *second* list item red? (Hint: `li:nth-child(2)`.)

```playground Selector practice
--- html
<nav>
  <a href="#">Home</a>
  <a href="#" class="active">Blog</a>
  <a href="#">About</a>
</nav>
<h1 id="title">Selectors are powerful</h1>
<p class="intro">This paragraph has the intro class.</p>
<p>This one doesn't.</p>
<ul>
  <li>One</li>
  <li>Two</li>
  <li>Three</li>
</ul>
--- css
body {
  font-family: system-ui, sans-serif;
}

nav a {
  margin-right: 12px;
  color: #555;
}

nav a.active {
  color: #4f46e5;
  font-weight: bold;
}

a:hover {
  text-decoration: none;
}

#title {
  color: darkslateblue;
}

.intro {
  font-size: 20px;
  background: lightyellow;
}

li:nth-child(odd) {
  background: #eee;
}
```

## Comments

```css
/* This is a CSS comment */
```

:::exercise Style your recipe site (part 1)
Create `style.css` for your recipe site and link it from every page. Set a font for `body`, give headings a color, style links on hover, and add zebra stripes to your ingredients table.
:::

```quiz
? Which selector targets elements with class="card"?
- #card
+ .card
- card
> A dot means class, a hash means id, and a bare word means an element type.

? What does `nav a` select?
+ Every <a> anywhere inside a <nav>
- Only <a> elements that are direct children of <nav>
- The <nav> and every <a>
> The space is the "descendant" combinator. `nav > a` would mean direct children only.

? What's the recommended way to add CSS to a multi-page site?
- Inline style attributes
- A <style> block in each page
+ One external stylesheet linked with <link>
> One file styles every page, and the browser can cache it.
```
