---
title: The Box Model
minutes: 25
---

Here's the most important idea in CSS layout: **every element is a rectangular box**. Once you see the boxes, layout starts to make sense.

## The four layers

```text
┌──────────────── margin ─────────────────┐
│  ┌───────────── border ──────────────┐  │
│  │  ┌────────── padding ──────────┐  │  │
│  │  │                             │  │  │
│  │  │          content            │  │  │
│  │  │                             │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

| Layer | What it is |
| --- | --- |
| **Content** | The text or image itself. Sized by `width` and `height` |
| **Padding** | Space *inside* the border. It takes the element's background color |
| **Border** | A line around the padding |
| **Margin** | Space *outside* the border, which pushes other elements away. Always transparent |

```css
.card {
  width: 300px;
  padding: 20px;
  border: 2px solid #ddd;
  margin: 16px;
}
```

### Shorthand

```css
margin: 10px;                 /* all four sides */
margin: 10px 20px;            /* top/bottom | left/right */
margin: 10px 20px 30px;       /* top | left/right | bottom */
margin: 10px 20px 30px 40px;  /* top | right | bottom | left (clockwise) */
margin: 0 auto;               /* center a block horizontally (it needs a width) */
```

## box-sizing: the fix everyone uses

By default, `width` only sets the **content** box. Padding and border are added on top. So a `width: 300px` box with `20px` padding and a `2px` border is actually **344px** wide! 😱

```css
/* Put this at the top of every stylesheet you write */
*, *::before, *::after {
  box-sizing: border-box;
}
```

With `border-box`, `width` includes the padding and border. 300px means 300px.

## Block vs inline

| `display: block` | `display: inline` |
| --- | --- |
| Starts on a new line | Flows within text |
| Takes the full available width | Only as wide as its content |
| Respects `width`, `height`, and vertical margin/padding | Ignores `width`/`height`, and vertical margins don't push other lines |
| `div`, `p`, `h1`, `section`, `ul`… | `span`, `a`, `strong`, `em`, `img`… |

`display: inline-block` is a hybrid: it flows inline but respects width and height. `display: none` removes the element completely.

## Margin collapse

When two vertical margins touch, they **collapse** into one, the larger of the two. A `p` with `margin-bottom: 20px` followed by one with `margin-top: 30px` ends up 30px apart, not 50px. (This doesn't happen inside Flexbox or Grid.)

## Overflow

When content is bigger than its box:

```css
.box { overflow: visible; } /* default: content spills out */
.box { overflow: hidden; }  /* clip it */
.box { overflow: auto; }    /* add scrollbars only when needed */
```

```playground Play with the box model
--- html
<div class="box">I'm a box</div>
<div class="box border-box">I'm a border-box</div>
<p>Inline elements: <span class="tag">span</span> <span class="tag">another</span></p>
--- css
* { box-sizing: content-box; } /* try changing to border-box */

.box {
  width: 200px;
  padding: 20px;
  border: 5px solid #4f46e5;
  margin: 16px 0;
  background: #e0e7ff;
}

.border-box {
  box-sizing: border-box;
}

.tag {
  background: gold;
  padding: 4px 8px;
  margin: 20px; /* vertical margin does nothing on inline elements! */
  border-radius: 4px;
}
```

:::tip See the boxes
In DevTools, select an element and open the **Computed** tab. The box-model diagram shows the exact content, padding, border and margin. Hover over elements to see them highlighted on the page.
:::

:::exercise Card component
Build a "profile card": a 320px-wide box with 24px of padding, a 1px light-gray border, rounded corners (`border-radius: 12px`), centered on the page with `margin: 40px auto`. Inside, add an image, a name and a short bio. Use `box-sizing: border-box`.
:::

```quiz
? Which layer is *inside* the border and takes the background color?
+ Padding
- Margin
- Outline
> Padding sits between the content and the border. Margin is outside and transparent.

? With the default content-box, how wide is `width: 100px; padding: 10px; border: 1px solid`?
- 100px
- 110px
+ 122px
> 100 + 10×2 + 1×2 = 122. With border-box it would be 100px.

? How do you center a block element with a set width horizontally?
- text-align: center
+ margin: 0 auto
- padding: auto
> Auto left and right margins split the free space equally.
```
