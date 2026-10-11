---
title: Responsive Design
minutes: 25
---

More than half of all web traffic comes from phones. **Responsive design** means one website that adapts to any screen size, from a 320px phone to a 2560px monitor.

## Step 1: the viewport meta tag

Without this line, phones pretend to be about 980px wide and shrink your page down. Always include it:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
```

## Step 2: fluid by default

Many layouts are responsive before you write a single media query:

```css
img, video {
  max-width: 100%;   /* never wider than their container */
  height: auto;
}

.container {
  width: min(1100px, 100% - 2rem);  /* max 1100px, with 1rem of space on each side */
  margin-inline: auto;
}
```

Flexbox with `flex-wrap`, and Grid with `auto-fill` + `minmax`, adapt on their own as well.

## Step 3: media queries

A media query applies CSS only when a condition is true:

```css
/* Base styles: mobile first */
.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

/* Tablets and up */
@media (min-width: 640px) {
  .cards { grid-template-columns: repeat(2, 1fr); }
}

/* Desktops and up */
@media (min-width: 1024px) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
```

### Mobile-first

Write the **mobile** styles first, with no media query, then *add* complexity for bigger screens with `min-width` queries. Mobile layouts are usually simpler (one column), so this approach means less code and fewer overrides.

Common breakpoints: `640px`, `768px`, `1024px`, `1280px`. Better still, add a breakpoint wherever *your* design starts to look broken.

## Fluid typography with clamp()

```css
h1 {
  /* never smaller than 2rem, never larger than 4rem, scales with the viewport between */
  font-size: clamp(2rem, 5vw + 1rem, 4rem);
}
```

## Other useful media features

```css
@media (prefers-color-scheme: dark) { /* user's OS is in dark mode */ }
@media (prefers-reduced-motion: reduce) { /* turn off big animations */ }
@media (hover: hover) { /* the device has a mouse */ }
@media print { /* styles for printing */ }
```

## Try it

Drag the playground narrower, or open DevTools' **device toolbar** (`Ctrl + Shift + M` / `Cmd + Shift + M`), to see the layout change.

```playground Responsive cards
--- html
<header>
  <h1>Responsive layout</h1>
  <nav><a href="#">Home</a><a href="#">Shop</a><a href="#">Contact</a></nav>
</header>
<section class="cards">
  <article>Card 1</article>
  <article>Card 2</article>
  <article>Card 3</article>
  <article>Card 4</article>
</section>
--- css
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; }

header {
  display: flex;
  flex-direction: column;   /* mobile: stacked */
  gap: 8px;
  padding: 16px;
  background: #0f172a;
  color: white;
}
header h1 { margin: 0; font-size: clamp(1.25rem, 4vw, 2rem); }
nav { display: flex; gap: 12px; }
nav a { color: #a5b4fc; }

.cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  padding: 16px;
}
.cards article {
  background: #e0e7ff;
  padding: 32px;
  border-radius: 10px;
}

@media (min-width: 500px) {
  header { flex-direction: row; justify-content: space-between; align-items: center; }
  .cards { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 800px) {
  .cards { grid-template-columns: repeat(4, 1fr); }
}
```

:::exercise Make your recipe site responsive
Make your recipe pages mobile-first. On phones, the image goes full width above the ingredients. On wider screens, show the ingredients and steps side by side using Grid. Test at 375px, 768px and 1280px in DevTools' device toolbar.
:::

```quiz
? What does "mobile-first" mean in CSS?
+ Write base styles for small screens, then add min-width media queries for larger screens
- Only support mobile devices
- Use max-width media queries for everything
> Start simple, then enhance.

? What does `img { max-width: 100%; }` do?
- Stretches every image to fill the screen
+ Stops images from ever being wider than their container
- Makes images load faster
> Images shrink to fit, but never grow past their natural size.

? What does `clamp(1rem, 4vw, 2rem)` return?
- Always 4vw
+ 4vw, but never less than 1rem and never more than 2rem
- The average of the three values
> clamp(MIN, PREFERRED, MAX).
```
