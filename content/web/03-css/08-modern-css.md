---
title: Custom Properties, Transitions & Animations
minutes: 25
---

Let's finish CSS with the tools that make sites feel polished: **variables** for consistent design, **positioning** for overlays, and **motion** that gives feedback.

## CSS custom properties (variables)

```css
:root {
  --color-primary: #4f46e5;
  --color-text: #1f2937;
  --radius: 10px;
  --space: 1rem;
}

.button {
  background: var(--color-primary);
  border-radius: var(--radius);
  padding: calc(var(--space) / 2) var(--space);
}
```

Change a value once and it updates everywhere. Variables can also change at runtime, which is how dark mode works:

```css
@media (prefers-color-scheme: dark) {
  :root {
    --color-text: #f3f4f6;
  }
}
```

## Positioning

| Value | Behavior |
| --- | --- |
| `static` | Default: normal document flow |
| `relative` | Normal flow, but can be nudged with `top`/`left`. Also becomes the anchor for absolute children |
| `absolute` | Taken out of the flow and positioned relative to the nearest *positioned* ancestor |
| `fixed` | Positioned relative to the viewport, so it stays put when you scroll |
| `sticky` | Normal flow until you scroll past a threshold, then it sticks |

```css
.card { position: relative; }
.badge {
  position: absolute;
  top: 8px;
  right: 8px;      /* corner of the card, not the page */
}
.site-header {
  position: sticky;
  top: 0;
  z-index: 10;     /* stacking order: higher appears on top */
}
```

## Transitions

A transition animates the change between two states:

```css
.button {
  background: var(--color-primary);
  transition: background 0.2s ease, transform 0.2s ease;
}
.button:hover {
  background: #4338ca;
  transform: translateY(-2px);
}
```

`transform` (`translate`, `scale`, `rotate`) and `opacity` are the smoothest properties to animate, because the browser can hand them to the GPU.

## Keyframe animations

```css
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.1); }
}

.heart {
  animation: pulse 1s ease-in-out infinite;
}
```

:::warning Respect reduced motion
Some people get dizzy or nauseous from motion. Turn big animations off for them:

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```
:::

## Try it

```playground Polish & motion
--- html
<div class="card">
  <span class="badge">NEW</span>
  <h3>Pro Plan</h3>
  <p>Everything you need to ship.</p>
  <button class="btn">Get started</button>
</div>
<div class="loader"></div>
--- css
:root {
  --primary: hsl(245 75% 60%);
  --radius: 14px;
}
body { font-family: system-ui, sans-serif; display: flex; gap: 40px; align-items: center; padding: 30px; }

.card {
  position: relative;
  width: 220px;
  padding: 24px;
  border-radius: var(--radius);
  background: white;
  box-shadow: 0 4px 20px rgb(0 0 0 / 0.08);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 30px rgb(0 0 0 / 0.15);
}
.badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: gold;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;
}
.btn {
  background: var(--primary);
  color: white;
  border: 0;
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.15s;
}
.btn:active { transform: scale(0.95); }

@keyframes spin { to { transform: rotate(360deg); } }
.loader {
  width: 40px;
  height: 40px;
  border: 4px solid #e5e7eb;
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
```

## Where to go from here

You now know the CSS that powers most of the web. Some things to explore later:

- **CSS frameworks** like [Tailwind CSS](https://tailwindcss.com) (utility classes) or Bootstrap. Learn plain CSS first, which you just did!
- **Sass** (variables, nesting and mixins, many of which are now built into CSS).
- **Native CSS nesting** and **container queries**: both work in modern browsers.

```quiz
? How do you read the custom property `--brand`?
- $brand
- @brand
+ var(--brand)
> Custom properties are declared with -- and read with var().

? An `absolute` element is positioned relative to…
- The page body, always
+ Its nearest positioned ancestor (position other than static)
- The previous sibling
> That's why you'll often see `position: relative` on the parent.

? Which properties are the cheapest to animate smoothly?
- width and height
+ transform and opacity
- margin and padding
> Changing transform and opacity doesn't trigger a new layout.
```
