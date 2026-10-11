---
title: Text, Headings & Formatting
minutes: 15
---

Most of the web is text. HTML gives you elements to give that text **meaning**: this is a main heading, this is a quote, this is code.

## Headings: h1 to h6

```html
<h1>Main page title</h1>
<h2>Section</h2>
<h3>Sub-section</h3>
<h4>Rarely needed</h4>
```

Rules of thumb:

- Use **one `<h1>` per page**. It's the page's main topic.
- Don't skip levels (no jumping from `h2` straight to `h4`). Think of headings as an outline.
- Choose a heading for its **meaning**, not its size. You'll change sizes with CSS later.

:::tip Why meaning matters
Screen-reader users often jump between headings to scan a page, and search engines use headings to understand it. Good headings are good **accessibility** and good **SEO**.
:::

## Paragraphs and breaks

- `<p>`: a paragraph of text.
- `<br>`: a line break *inside* a block of text (addresses, poems). Don't use it to add spacing; that's CSS's job.
- `<hr>`: a thematic break between sections, drawn as a horizontal line.

## Inline text semantics

| Element | Meaning | Default look |
| --- | --- | --- |
| `<strong>` | Important | **bold** |
| `<em>` | Emphasis (stress when spoken) | *italic* |
| `<mark>` | Highlighted / relevant | yellow background |
| `<code>` | A piece of code | monospace |
| `<small>` | Side comments, fine print | smaller |
| `<abbr title="...">` | Abbreviation | dotted underline, tooltip |
| `<sup>` / `<sub>` | Superscript / subscript | x² / H₂O |
| `<del>` / `<ins>` | Removed / added text | strikethrough / underline |

:::note b vs strong, i vs em
`<b>` and `<i>` only change how text *looks*. `<strong>` and `<em>` carry *meaning*. Prefer the meaningful ones.
:::

## Quotes and preformatted text

```html
<blockquote cite="https://example.com">
  <p>The best way to learn to code is to write code.</p>
</blockquote>

<p>As they say, <q>practice makes progress</q>.</p>

<pre>
  pre keeps    spaces
     and line breaks
</pre>
```

## Special characters (entities)

Some characters mean something in HTML, so you write them as **entities**:

| You want | Write |
| --- | --- |
| `<` | `&lt;` |
| `>` | `&gt;` |
| `&` | `&amp;` |
| non-breaking space | `&nbsp;` |
| © | `&copy;` |

```playground Text playground
--- html
<h1>The Daily Coder</h1>
<h2>Tip of the day</h2>
<p>Use <code>&lt;strong&gt;</code> for <strong>important</strong> text and
<em>em</em> for emphasis. <mark>Highlight</mark> what matters.</p>

<blockquote>
  <p>First, solve the problem. Then, write the code.</p>
</blockquote>

<p>Water is H<sub>2</sub>O and E = mc<sup>2</sup>.</p>
<p><abbr title="HyperText Markup Language">HTML</abbr> is fun.</p>
<p><small>&copy; 2025 The Daily Coder</small></p>
```

:::exercise Recreate an article
Find a short news article or blog post and recreate its **structure** in HTML: one `h1`, a few `h2` sections, paragraphs, at least one quote, and some `strong`/`em`. Don't worry about how it looks yet.
:::

```quiz
? How many <h1> elements should a typical page have?
+ One
- One per section
- As many as you like; they're just big text
> One h1 for the page's main topic, then h2, h3… for the outline.

? How do you display a literal `<` character in HTML text?
- \<
+ &lt;
- <<
> &lt; is the "less than" entity.

? Which element marks text as *important* (not just bold-looking)?
- <b>
+ <strong>
- <big>
> <strong> carries meaning that screen readers and search engines understand.
```
