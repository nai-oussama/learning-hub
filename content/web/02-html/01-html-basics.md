---
title: HTML Basics & Document Structure
minutes: 20
---

**HTML** (HyperText Markup Language) describes the *structure* of a web page: this is a heading, this is a paragraph, this is an image. It isn't a programming language. It's a **markup** language. You wrap content in **tags** that say what that content *is*.

## Elements, tags and attributes

```html
<p class="intro">Hello, I'm a paragraph.</p>
```

```text
<p class="intro">Hello, I'm a paragraph.</p>
│  └─────┬────┘ └──────────┬──────────┘ │
│   attribute            content        closing tag
opening tag
└──────────────────── element ─────────────────────┘
```

- An **element** is the whole thing: opening tag, content and closing tag.
- **Attributes** add extra information. They always go in the opening tag, as `name="value"`.
- Some elements are **void** (self-closing) and have no content or closing tag: `<img>`, `<br>`, `<hr>`, `<input>`, `<meta>`, `<link>`.

## Nesting

Elements go inside other elements, like boxes inside boxes. Always close them in the reverse order you opened them:

```html
<!-- ✅ Correct -->
<p>This is <strong>very</strong> important.</p>

<!-- ❌ Wrong: tags overlap -->
<p>This is <strong>very</p> important.</strong>
```

The text between `<!--` and `-->` is a **comment**. The browser ignores it. Use comments to leave notes for yourself.

## The document skeleton

Every HTML page starts with the same basic structure:

```html index.html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My First Page</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
    <p>This is my first web page.</p>
  </body>
</html>
```

| Part | Purpose |
| --- | --- |
| `<!DOCTYPE html>` | Tells the browser "this is modern HTML5" |
| `<html lang="en">` | The root element. `lang` helps screen readers and search engines |
| `<head>` | Information *about* the page, which isn't displayed: title, character set, links to CSS |
| `<meta charset="UTF-8">` | Lets the page show any character: é, 中, 🚀 |
| `<meta name="viewport">` | Makes the page behave properly on phones |
| `<title>` | The text in the browser tab and in search results |
| `<body>` | Everything that's visible on the page |

## Whitespace collapses

HTML ignores extra spaces and line breaks. These two paragraphs look identical in the browser:

```playground Whitespace experiment
--- html
<p>Hello world</p>

<p>Hello
        world
</p>

<p>Use a line<br>break with br when you really need one.</p>
```

That's why we use **indentation** freely to make code readable. The browser doesn't care, but humans do.

## Your first page

Edit the code below. Change the heading, add a second paragraph, and try making some words bold with `<strong>` or italic with `<em>`.

```playground Build a mini page
--- html
<h1>About Me</h1>
<p>Hi! My name is <strong>Sam</strong> and I'm learning web development.</p>
<p>My favorite food is <em>pizza</em>.</p>
<hr>
<p>Made with HTML 🧡</p>
```

:::exercise Practice on your machine
In your `01-html-practice` folder, create `about.html` with the full document skeleton (type `!` + Tab), a title, an `h1` with your name, and two paragraphs about yourself. Open it with Live Server.
:::

```quiz
? Which part of the page holds content that is *visible* to the user?
- <head>
+ <body>
- <meta>
> The <head> holds information about the page. The <body> holds what is shown.

? Which of these is a void (self-closing) element?
- <p>
- <h1>
+ <img>
> Void elements like <img>, <br>, <input> and <meta> cannot contain content.

? Where do attributes go?
+ In the opening tag
- In the closing tag
- Between the tags, before the content
> Example: <a href="...">. The attribute sits in the opening tag.
```
