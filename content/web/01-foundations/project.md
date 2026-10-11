---
title: Your Developer Workspace & Learning Log
difficulty: Beginner
time: 1 hour
summary: Set up your tools and folder structure, and create a learning-log web page that you'll update throughout the course.
---

Your first project is small but important. You'll set up the workspace you'll use for every project in this course, and start a **learning log**: one HTML page where you record what you learn each week. You'll keep adding to it and improving its design as you learn more.

## Requirements

- [ ] VS Code is installed with Live Server and Prettier, and format-on-save is turned on
- [ ] `node --version` and `git --version` both print a version in your terminal
- [ ] Using **only the terminal**, create a `web-dev` folder containing `projects` and `notes`
- [ ] Inside `web-dev/notes`, create `learning-log.html`
- [ ] The page has a main heading with your name and "Learning Log"
- [ ] It has one entry for today: a date, plus 3 things you learned about how the web works
- [ ] You can open it with Live Server, and it reloads when you save

## Starter code

You don't know HTML yet, so here's a template to type out. **Type it rather than pasting it.** Typing builds muscle memory.

```html learning-log.html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>My Learning Log</title>
  </head>
  <body>
    <h1>Alex's Learning Log</h1>

    <h2>Day 1</h2>
    <ul>
      <li>A browser is a client that requests files from servers.</li>
      <li>DNS turns domain names into IP addresses.</li>
      <li>HTML = structure, CSS = style, JS = behavior.</li>
    </ul>
  </body>
</html>
```

## Stretch goals

- [ ] Use DevTools' **Network** tab on your own page. How many requests does it make?
- [ ] Explain in your own words, in the log, what happens between typing a URL and seeing a page
- [ ] Set up a VS Code theme and font you enjoy. You'll be staring at it a lot!

:::tip Why a learning log?
Explaining something in your own words is one of the best ways to learn it ("the Feynman technique"). Your log also becomes proof of your progress, which helps on rough days.
:::
