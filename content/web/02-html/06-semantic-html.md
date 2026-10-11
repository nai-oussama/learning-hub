---
title: Semantic HTML & Accessibility
minutes: 20
---

You could build a whole page out of `<div>`s, and it would *look* fine. But browsers, screen readers and search engines would have no idea what anything **is**. **Semantic HTML** means picking the element that describes the content's meaning.

## Layout elements

```html
<body>
  <header>
    <nav>…site links…</nav>
  </header>

  <main>
    <article>
      <h1>Post title</h1>
      <section>…</section>
    </article>
    <aside>Related posts</aside>
  </main>

  <footer>© 2025</footer>
</body>
```

| Element | Use it for |
| --- | --- |
| `<header>` | Intro content: logo, site title, sometimes navigation |
| `<nav>` | Major navigation link groups |
| `<main>` | The page's main content. **Only one per page** |
| `<article>` | Self-contained content that makes sense on its own (a blog post, a product card, a comment) |
| `<section>` | A thematic group of content, usually with a heading |
| `<aside>` | Content related to, but separate from, the main content (sidebars, callouts) |
| `<footer>` | Footer for the page or for a section |
| `<div>` | No meaning. Use it only as a styling hook when nothing else fits |
| `<span>` | The inline version of `<div>` |

## Why bother?

1. **Accessibility:** screen-reader users can jump straight to `<main>` or `<nav>`. About 1 in 6 people live with some form of disability, and good semantics help many of them.
2. **SEO:** search engines understand the structure of your content better.
3. **Maintainability:** `<nav>` tells the next developer far more than `<div class="n1">`.
4. **Free behavior:** a `<button>` is focusable with the keyboard and responds to Enter and Space. A `<div>` you've styled to look like a button does neither.

:::warning The div-button trap
❌ `<div class="btn" onclick="save()">Save</div>`. Keyboard users can't reach it, and screen readers don't announce it as a button.
✅ `<button type="button">Save</button>`. All of that comes free.
:::

## Accessibility checklist

- Every image has meaningful `alt` text (or `alt=""` if it's decorative).
- Every form control has a `<label>`.
- Headings form a logical outline.
- Links describe where they go. ❌ "click here", ✅ "read the pricing guide".
- Use `<button>` for actions and `<a>` for navigation.
- Set `lang` on `<html>`.
- You can reach and use everything with only the **Tab** and **Enter** keys.
- There's enough color contrast between text and background (you'll see this in CSS).

:::note ARIA
**ARIA** attributes (`aria-label`, `role`, `aria-expanded`…) add accessibility information where HTML can't. The first rule of ARIA, though, is: *don't use ARIA if a native HTML element can do the job*.
:::

## See it in action

```playground A semantic blog layout
--- html
<header>
  <h1>Sam's Dev Blog</h1>
  <nav aria-label="Main">
    <ul>
      <li><a href="#">Home</a></li>
      <li><a href="#">Articles</a></li>
      <li><a href="#">About</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <h2>What I learned this week</h2>
    <p><time datetime="2025-03-14">March 14, 2025</time></p>
    <section>
      <h3>Semantic HTML</h3>
      <p>Using the right element makes my site accessible.</p>
    </section>
  </article>
  <aside>
    <h2>Popular posts</h2>
    <ul><li><a href="#">CSS Grid in 5 minutes</a></li></ul>
  </aside>
</main>

<footer>
  <p>&copy; 2025 Sam</p>
</footer>
--- css
body { font-family: sans-serif; max-width: 700px; margin: auto; }
header, main, footer, article, aside, nav { outline: 1px dashed #aaa; padding: 8px; margin: 6px 0; }
```

The dashed outlines show each semantic region. Notice how readable the code is, even without classes.

:::exercise Test with your keyboard
Open any site you use often and try to use it with **only Tab, Shift + Tab and Enter**. Can you see where the focus is? Can you reach everything? Then try the same on your own pages.
:::

```quiz
? How many <main> elements should a page have?
+ One
- One per article
- None; it's optional and old-fashioned
> <main> marks the unique main content of the page.

? Which element fits a self-contained blog post best?
- <section>
+ <article>
- <div>
> An <article> makes sense on its own and could be shared or syndicated.

? Why use <button> instead of a clickable <div>?
- Buttons look nicer
+ Buttons are keyboard-accessible and announced to screen readers automatically
- Divs can't have click handlers
> Native elements come with accessibility built in.
```
