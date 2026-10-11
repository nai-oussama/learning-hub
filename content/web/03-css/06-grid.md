---
title: CSS Grid
minutes: 30
---

Flexbox works in one dimension. **CSS Grid** works in **two**: rows *and* columns at the same time. Use it for page layouts, galleries, dashboards and card grids.

## Define a grid

```css
.grid {
  display: grid;
  grid-template-columns: 200px 1fr 1fr;
  grid-template-rows: auto 300px;
  gap: 20px;
}
```

The `fr` unit means "a fraction of the remaining space". `1fr 2fr` gives the second column twice as much space as the first.

```css
grid-template-columns: repeat(3, 1fr);      /* 3 equal columns */
grid-template-columns: 250px 1fr;           /* sidebar + content */
grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); /* responsive! */
```

:::tip The magic responsive grid
`repeat(auto-fill, minmax(200px, 1fr))` means: "fit as many columns as you can, each at least 200px wide, and share any leftover space." You get a responsive card grid **with no media queries**.
:::

## Placing items

By default, items fill the cells one after another. You can also place them yourself using **line numbers**:

```text
   1        2        3        4    ← column lines
   ┌────────┬────────┬────────┐
   │        │        │        │
   └────────┴────────┴────────┘
```

```css
.featured {
  grid-column: 1 / 3;     /* from line 1 to line 3 = two columns wide */
  grid-row: span 2;       /* two rows tall */
}
.full-width {
  grid-column: 1 / -1;    /* -1 means the last line */
}
```

## Named areas

This is the most readable way to build a page layout:

```css
.page {
  display: grid;
  grid-template-columns: 220px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header  header"
    "sidebar main"
    "footer  footer";
  min-height: 100vh;
}
header { grid-area: header; }
aside  { grid-area: sidebar; }
main   { grid-area: main; }
footer { grid-area: footer; }
```

## Alignment

Grid has the same alignment ideas as Flexbox:

- `justify-items` / `align-items`: align items inside their cells.
- `justify-content` / `align-content`: align the whole grid inside its container.
- `place-items: center`: shorthand for both. `display: grid; place-items: center;` is the shortest way to center anything.

## Try it

```playground Grid layouts
--- html
<div class="page">
  <header>Header</header>
  <aside>Sidebar</aside>
  <main>
    <div class="gallery">
      <div class="card big">Featured</div>
      <div class="card">2</div>
      <div class="card">3</div>
      <div class="card">4</div>
      <div class="card">5</div>
      <div class="card">6</div>
    </div>
  </main>
  <footer>Footer</footer>
</div>
--- css
body { margin: 0; font-family: system-ui, sans-serif; }
.page {
  display: grid;
  grid-template-columns: 160px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
  min-height: 100vh;
  gap: 8px;
}
header { grid-area: header; background: #fde68a; padding: 12px; }
aside  { grid-area: sidebar; background: #bfdbfe; padding: 12px; }
main   { grid-area: main; padding: 12px; }
footer { grid-area: footer; background: #ddd6fe; padding: 12px; }

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 10px;
}
.card {
  background: #6366f1;
  color: white;
  min-height: 90px;
  border-radius: 8px;
  display: grid;
  place-items: center;
}
.big {
  grid-column: span 2;
  grid-row: span 2;
  background: #db2777;
}
```

## Flexbox or Grid?

| Use **Flexbox** when… | Use **Grid** when… |
| --- | --- |
| Content decides the size | The layout decides the size |
| One row *or* one column | Rows *and* columns |
| Navbars, button groups, centering one item | Page layouts, galleries, dashboards |

They work well together: a Grid page layout can hold Flexbox navbars and cards.

:::tip Practice with a game
[Grid Garden](https://cssgridgarden.com) does for Grid what Flexbox Froggy does for Flexbox.
:::

:::exercise Photo gallery
Build a responsive photo gallery of 9 images with `auto-fill` and `minmax`. Make the first image span 2 columns and 2 rows. Add `object-fit: cover` and `aspect-ratio: 1` to the images so they crop nicely.
:::

```quiz
? What does `1fr` mean?
- 1 frame
+ One fraction of the remaining free space
- 1 font-relative unit
> fr units share out the leftover space in a grid.

? Which declaration makes an item span the full width of the grid?
- grid-column: full
+ grid-column: 1 / -1
- width: 100%
> -1 refers to the last grid line.

? Which is better suited to a two-dimensional page layout?
- Flexbox
+ Grid
- Tables
> Grid controls rows and columns together.
```
