---
title: Recipe Website
difficulty: Beginner
time: 2–4 hours
summary: Build a small multi-page recipe site using only semantic HTML: lists, images, tables, links and a contact form.
---

Build a recipe website with **HTML only**, no CSS yet. The goal is clean, semantic, accessible structure. (You'll come back and style it after the CSS module!)

## What you're building

```text
recipe-site/
├── index.html            ← home page listing all recipes
├── recipes/
│   ├── pancakes.html
│   ├── pasta.html
│   └── smoothie.html
├── contact.html          ← "send us your recipe" form
└── images/
```

## Requirements

### Home page
- [ ] A complete HTML skeleton with `lang`, `charset`, `viewport` and a descriptive `<title>`
- [ ] `<header>` with the site name as the `<h1>` and a `<nav>` linking to Home and Contact
- [ ] A `<main>` that lists your 3 recipes as links, each with a short description

### Each recipe page
- [ ] An `<article>` with the recipe name as its heading
- [ ] An image with a descriptive `alt`, inside a `<figure>` with a `<figcaption>`
- [ ] A short description paragraph
- [ ] A **table** of prep time, cook time and servings
- [ ] An **unordered list** of ingredients
- [ ] An **ordered list** of steps
- [ ] A link back to the home page (mind the `../` relative path)

### Contact page
- [ ] A form with labeled inputs: name, email, recipe name, a difficulty `select`, and a `textarea` for the recipe
- [ ] `required` fields and appropriate input `type`s
- [ ] A submit `<button>`

### Quality
- [ ] Only one `<h1>` per page, and headings don't skip levels
- [ ] Every page is navigable with the keyboard alone
- [ ] Code is indented consistently. Run it through the [W3C validator](https://validator.w3.org/#validate_by_input) and fix any errors

## Hints

:::tip Getting started
Build `pancakes.html` completely first. Then copy it for the other recipes and change the content. Real developers reuse structure all the time.
:::

:::tip Finding images
Use free images from [Unsplash](https://unsplash.com) or [Pexels](https://www.pexels.com). Download them into `images/` and use relative paths. Name the files in lowercase with no spaces: `blueberry-pancakes.jpg`.
:::

## Stretch goals

- [ ] Add a "Jump to steps" link at the top of each recipe that uses a fragment (`#steps`)
- [ ] Use `<time>` for cooking durations, for example `<time datetime="PT20M">20 minutes</time>`
- [ ] Add a `<dl>` with nutrition facts
- [ ] Put the project on GitHub (you'll learn how in Module 7. Come back to this!)
