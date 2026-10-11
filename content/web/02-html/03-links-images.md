---
title: Links & Images
minutes: 20
---

Links are what make the web a *web*. Images make it something people want to look at.

## Links with the anchor tag

```html
<a href="https://developer.mozilla.org">MDN Web Docs</a>
```

The `href` ("hypertext reference") attribute says where the link goes. It can be:

| Type | Example | Use |
| --- | --- | --- |
| Absolute URL | `https://example.com/page` | Other websites |
| Relative path | `about.html`, `blog/post.html` | Pages in your own site |
| Fragment | `#contact` | Jump to the element with `id="contact"` |
| Email | `mailto:hi@example.com` | Opens the user's email app |
| Phone | `tel:+15551234567` | Calls the number on a phone |

### Opening in a new tab

```html
<a href="https://github.com" target="_blank" rel="noopener noreferrer">GitHub</a>
```

Add `rel="noopener noreferrer"` with `target="_blank"` for security and privacy. Use new tabs sparingly. Users can choose to open a new tab themselves.

## Relative paths

Imagine this folder:

```text
my-site/
├── index.html
├── about.html
├── blog/
│   └── first-post.html
└── images/
    └── logo.png
```

| From | To | Path |
| --- | --- | --- |
| `index.html` | `about.html` | `about.html` |
| `index.html` | `logo.png` | `images/logo.png` |
| `blog/first-post.html` | `index.html` | `../index.html` |
| `blog/first-post.html` | `logo.png` | `../images/logo.png` |

`..` means "go up one folder", just like in the terminal.

## Images

```html
<img src="images/cat.jpg" alt="An orange cat sleeping on a keyboard" width="400" height="300">
```

- `src`: the path or URL of the image.
- `alt`: **alternative text**, which screen readers read aloud and browsers show if the image fails to load. **Always include it.** If an image is purely decorative, use an empty `alt=""`.
- `width` / `height`: let the browser reserve space before the image loads, so the page doesn't jump around.

:::tip Writing good alt text
Describe what matters in context. ❌ `alt="image"` or `alt="photo.jpg"`. ✅ `alt="Bar chart: sales doubled from 2023 to 2024"`.
:::

### Image formats

| Format | Best for |
| --- | --- |
| **JPG** | Photos |
| **PNG** | Graphics that need transparency or sharp edges |
| **SVG** | Logos and icons. Vectors scale to any size |
| **WebP / AVIF** | Modern, smaller files for photos and graphics |
| **GIF** | Simple animations (often better as video now) |

### Figures with captions

```html
<figure>
  <img src="chart.png" alt="Line chart of visitors per month">
  <figcaption>Fig. 1: Visitors grew steadily in 2024.</figcaption>
</figure>
```

## Try it

```playground Links and images
--- html
<h1 id="top">My Favorite Things</h1>

<nav>
  <a href="#animals">Animals</a> |
  <a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">MDN (new tab)</a> |
  <a href="mailto:me@example.com">Email me</a>
</nav>

<h2 id="animals">Animals</h2>
<figure>
  <img src="https://placedog.net/400/250?id=12" alt="A happy dog looking at the camera" width="400" height="250">
  <figcaption>Dogs are great.</figcaption>
</figure>

<!-- Make an image a link by wrapping it: -->
<a href="#top">
  <img src="https://placehold.co/120x40?text=Back+to+top" alt="Back to top" width="120" height="40">
</a>
```

:::exercise Multi-page site
Create a mini site with `index.html`, `about.html` and `projects/project1.html`. Each page should link to the other two (watch those relative paths, especially from inside `projects/`). Add at least one image with good alt text.
:::

```quiz
? Why is the alt attribute important?
- It makes images load faster
+ Screen readers read it aloud, and it's shown if the image fails to load
- It sets the image's file name
> alt text is essential for accessibility and helps SEO too.

? You're in `blog/post.html`. Which path reaches `index.html` in the parent folder?
- /blog/index.html
- index.html
+ ../index.html
> `..` goes up one folder.

? What does `href="#contact"` link to?
- A file called contact.html
+ The element with id="contact" on the same page
- An email address
> Links starting with # are fragment links to an id on the page.
```
