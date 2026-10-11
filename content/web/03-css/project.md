---
title: Responsive Landing Page
difficulty: Beginner
time: 6–10 hours
summary: Recreate a polished, responsive product landing page with Flexbox, Grid, custom properties and hover effects.
---

Build a landing page for a made-up product or service: a coffee subscription, a fitness app, a design agency, anything you like. This project brings together everything from the HTML and CSS modules and makes a great first portfolio piece.

## Page sections

```text
┌──────────────────────────────────────────┐
│ LOGO                 Features  Pricing  ▢ │  ← sticky navbar
├──────────────────────────────────────────┤
│   Big headline                  [image]   │  ← hero
│   Subtitle text                           │
│   [Get started]                           │
├──────────────────────────────────────────┤
│  [feature]   [feature]   [feature]        │  ← features grid
├──────────────────────────────────────────┤
│  "Testimonial quote…" — Name              │
├──────────────────────────────────────────┤
│  [Basic]   [Pro ★]   [Team]               │  ← pricing cards
├──────────────────────────────────────────┤
│  Newsletter: [email     ] [Subscribe]     │
├──────────────────────────────────────────┤
│ footer links                     © 2025   │
└──────────────────────────────────────────┘
```

## Requirements

### Structure
- [ ] Semantic HTML: `header`, `nav`, `main`, `section`s with headings, `footer`
- [ ] All images have alt text, and the newsletter input has a label (it can be visually hidden)

### Styling
- [ ] A `:root` block with custom properties for colors, fonts, spacing and radius, used throughout
- [ ] `box-sizing: border-box` reset and a Google Font
- [ ] A sticky navbar built with Flexbox
- [ ] A hero section with a two-column layout on desktop that stacks on mobile
- [ ] A features section using Grid with `repeat(auto-fit, minmax(…))`
- [ ] 3 pricing cards with the middle one highlighted (bigger, a badge, or a different color)
- [ ] Hover and focus states on every button and link, with smooth transitions

### Responsive
- [ ] Mobile-first CSS with at least two `min-width` media queries
- [ ] Looks good at 375px, 768px and 1280px wide, with no horizontal scrolling at any size
- [ ] Fluid headline size using `clamp()`

## Hints

:::tip Start with content, not colors
Write all the HTML first, unstyled. Then do the layout (Flexbox/Grid), then spacing, then typography, and colors and details last.
:::

:::tip Visually hidden labels
```css
.sr-only {
  position: absolute; width: 1px; height: 1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
```
Screen readers still read it, but it isn't visible on screen.
:::

:::tip Need design inspiration?
Browse [Dribbble](https://dribbble.com/search/landing-page) or [Land-book](https://land-book.com), or try recreating a real product's landing page as faithfully as you can. That's excellent practice.
:::

## Stretch goals

- [ ] Add a dark-mode version using `prefers-color-scheme` and your custom properties
- [ ] Fade sections in with keyframe animations, and respect `prefers-reduced-motion`
- [ ] Get a score of 90+ for Accessibility in Chrome DevTools' **Lighthouse** tab
- [ ] Go back and fully style your Recipe Website from the HTML module
