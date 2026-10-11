---
title: Colors, Units & Typography
minutes: 20
---

## Colors

```css
color: tomato;                    /* named color (about 140 of them) */
color: #ff6347;                   /* hex: #RRGGBB */
color: #f63;                      /* short hex */
color: rgb(255 99 71);            /* red green blue, 0–255 */
color: rgb(255 99 71 / 50%);      /* with transparency */
color: hsl(9 100% 64%);           /* hue (0–360), saturation, lightness */
```

:::tip Why designers love HSL
With `hsl()` you can create color variations easily. Keep the hue and change the lightness: `hsl(240 70% 50%)` for a button, `hsl(240 70% 40%)` for its hover state, and `hsl(240 70% 95%)` for a light background.
:::

**Contrast matters:** text needs enough contrast against its background to be readable by everyone. Aim for a ratio of at least **4.5:1** for normal text. DevTools shows the contrast ratio when you click a color swatch.

### Backgrounds

```css
background-color: #f5f5f5;
background-image: url('hero.jpg');
background-size: cover;          /* fill the box, cropping if needed */
background-position: center;
background: linear-gradient(135deg, #667eea, #764ba2);
```

## Units

| Unit | Relative to | Use for |
| --- | --- | --- |
| `px` | Nothing, it's fixed | Borders, small details |
| `%` | The parent's size | Widths |
| `em` | The current element's font-size | Padding that scales with the text |
| `rem` | The **root** (`html`) font-size, 16px by default | Font sizes and spacing ✅ |
| `vw` / `vh` | 1% of the viewport width/height | Full-screen sections |
| `ch` | The width of the "0" character | Line length: `max-width: 65ch` |

:::note Prefer rem for font sizes
If someone sets a larger default font size in their browser for readability, `rem` respects it and `px` doesn't. `1rem = 16px` by default, so `1.5rem = 24px`.
:::

## Typography

```css
body {
  font-family: 'Inter', system-ui, sans-serif; /* fallbacks, in order */
  font-size: 1rem;
  line-height: 1.6;        /* unitless: 1.6 × the font size */
  color: #222;
}

h1 {
  font-size: 2.5rem;
  font-weight: 800;        /* 100–900, normal = 400, bold = 700 */
  letter-spacing: -0.02em;
  line-height: 1.1;
}

p {
  max-width: 65ch;         /* comfortable line length */
}

.label {
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.1em;
}
```

Other useful properties: `text-align`, `text-decoration`, `font-style`, `text-shadow`, `word-spacing`.

### Web fonts

[Google Fonts](https://fonts.google.com) is the easiest way to use custom fonts. Pick a font, copy the `<link>` tag into your `<head>`, then use the font in `font-family`:

```html
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;700&display=swap" rel="stylesheet">
```

```css
body { font-family: 'Poppins', sans-serif; }
```

```playground Typography lab
--- html
<p class="eyebrow">Case study</p>
<h1>Designing a calm reading experience</h1>
<p class="lead">Good typography is invisible. Readers don't notice it; they just keep reading.</p>
<p>Line height, line length and contrast matter more than the font you pick. Try changing the values in the CSS tab and see how the feel changes.</p>
<button>Read more</button>
--- css
body {
  font-family: Georgia, serif;
  color: hsl(220 15% 20%);
  background: hsl(40 30% 97%);
  line-height: 1.7;
  padding: 2rem;
}
.eyebrow {
  text-transform: uppercase;
  letter-spacing: 0.15em;
  font-size: 0.75rem;
  color: hsl(12 80% 50%);
  font-family: system-ui, sans-serif;
  font-weight: 700;
}
h1 {
  font-size: 2.25rem;
  line-height: 1.15;
  margin: 0.25em 0;
}
.lead {
  font-size: 1.25rem;
  color: hsl(220 10% 40%);
}
p { max-width: 60ch; }
button {
  font: inherit;
  background: hsl(12 80% 50%);
  color: white;
  border: none;
  padding: 0.6em 1.2em;
  border-radius: 999px;
  cursor: pointer;
}
button:hover { background: hsl(12 80% 42%); }
```

:::exercise Pick a palette
Use [coolors.co](https://coolors.co) or [realtimecolors.com](https://realtimecolors.com) to choose a palette of 4–5 colors and one Google Font pairing. Apply them to your recipe site. Check your text's contrast in DevTools.
:::

```quiz
? Which unit is relative to the root (html) font size?
- em
+ rem
- px
> rem = "root em". em is relative to the current element's font size.

? What does `line-height: 1.6` (no unit) mean?
+ 1.6 times the element's font size
- 1.6 pixels
- 1.6 rem
> Unitless line-height scales with the font size, which is the recommended approach.

? What is a comfortable maximum line length for reading?
- 200 characters
+ Roughly 60–75 characters
- Always the full screen width
> `max-width: 65ch` is a popular choice.
```
