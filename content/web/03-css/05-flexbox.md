---
title: Flexbox
minutes: 30
---

**Flexbox** lays out items in **one dimension**, either a row or a column. It's perfect for navigation bars, centering, card rows, and placing things side by side.

## Turn it on

```css
.container {
  display: flex;
}
```

The container's direct children become **flex items** and line up in a row. That's all it takes.

## The two axes

```text
flex-direction: row (default)
 main axis  ─────────────────────▶
┌──────────────────────────────────┐  │
│ [item] [item] [item]             │  │ cross axis
└──────────────────────────────────┘  ▼
```

- `justify-content` aligns items along the **main** axis.
- `align-items` aligns items along the **cross** axis.
- With `flex-direction: column`, the axes swap.

## Container properties

```css
.container {
  display: flex;
  flex-direction: row;          /* row | column | row-reverse | column-reverse */
  justify-content: flex-start;  /* flex-start | center | flex-end | space-between | space-around | space-evenly */
  align-items: stretch;         /* stretch | center | flex-start | flex-end | baseline */
  flex-wrap: nowrap;            /* wrap lets items flow onto new lines */
  gap: 16px;                    /* space between items ✅ */
}
```

### The famous "center anything" snippet

```css
.center {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}
```

## Item properties

```css
.item {
  flex-grow: 1;     /* take a share of the extra space */
  flex-shrink: 1;   /* allowed to shrink when space is tight */
  flex-basis: 200px;/* starting size before growing or shrinking */
  flex: 1;          /* shorthand: grow 1, shrink 1, basis 0 → equal widths */
  align-self: center; /* override align-items for just this item */
  order: 2;         /* change the visual order (use carefully) */
}
```

`margin-left: auto` on one item pushes it, and everything after it, to the far end. It's a classic trick for navbars.

## Try it

Experiment with each property. Change `justify-content` to `space-between`, change `flex-direction` to `column`, and give the second item `flex: 1`.

```playground Flexbox playground
--- html
<nav class="navbar">
  <div class="logo">🍕 PizzaCo</div>
  <a href="#">Menu</a>
  <a href="#">Locations</a>
  <a href="#" class="cta">Order now</a>
</nav>

<div class="row">
  <div class="item">1</div>
  <div class="item">2</div>
  <div class="item">3</div>
</div>
--- css
body { font-family: system-ui, sans-serif; margin: 0; }

.navbar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 12px 20px;
  background: #1f2937;
}
.navbar a { color: white; text-decoration: none; }
.logo { color: white; font-weight: bold; margin-right: auto; } /* pushes the rest right */
.cta { background: tomato; padding: 6px 14px; border-radius: 6px; }

.row {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 12px;
  height: 200px;
  margin: 20px;
  background: #f3f4f6;
}
.item {
  background: #6366f1;
  color: white;
  padding: 20px;
  border-radius: 8px;
  font-size: 24px;
}
```

:::tip Practice with games
[Flexbox Froggy](https://flexboxfroggy.com) teaches every Flexbox property through 24 short levels. Do it now. It takes about 20 minutes and really helps.
:::

:::exercise Build three layouts with Flexbox
1. A navbar: logo on the left, links on the right.
2. A row of three equal-width cards that **wraps** onto new lines on narrow screens (`flex-wrap: wrap` with `flex: 1 1 250px`).
3. A footer whose content is centered both vertically and horizontally.
:::

```quiz
? With the default flex-direction: row, which property centers items horizontally?
+ justify-content: center
- align-items: center
- text-align: center
> justify-content works along the main axis, which is horizontal for row.

? What does `flex: 1` on every item do?
- Makes each item 1px wide
+ Makes the items share the available space equally
- Puts each item on its own line
> flex: 1 sets grow 1, shrink 1, basis 0, so the free space is split evenly.

? Which property adds space between flex items without adding margins?
- padding
- spacing
+ gap
> `gap` works in both Flexbox and Grid.
```
