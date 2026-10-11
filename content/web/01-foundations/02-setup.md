---
title: Setting Up Your Developer Environment
minutes: 20
---

Professional developers use a few core tools every day. Let's install them now so you can build real projects on your own computer.

## What you need

| Tool | What it's for |
| --- | --- |
| **A modern browser** | Chrome, Firefox or Edge, with built-in DevTools for debugging |
| **A code editor** | We recommend **Visual Studio Code** (free) |
| **Node.js** | Runs JavaScript outside the browser. You'll need it from Module 8, but install it now |
| **Git** | Tracks changes to your code. Covered in Module 7 |

## 1. Install VS Code

Download it from [code.visualstudio.com](https://code.visualstudio.com) and install it. Then add these extensions (click the Extensions icon in the left sidebar and search for each):

- **Live Server**: opens your HTML in the browser and reloads it every time you save.
- **Prettier**: formats your code neatly every time you save.
- **ESLint** (later): warns you about likely bugs in JavaScript.

:::tip Turn on format-on-save
Open Settings (`Ctrl + ,` or `Cmd + ,`), search **"format on save"** and tick it. Then set **Default Formatter** to Prettier. Your code will tidy itself every time you save.
:::

### Shortcuts worth learning on day one

| Action | Windows / Linux | Mac |
| --- | --- | --- |
| Command palette | `Ctrl + Shift + P` | `Cmd + Shift + P` |
| Quick-open a file | `Ctrl + P` | `Cmd + P` |
| Toggle terminal | `` Ctrl + ` `` | `` Cmd + ` `` |
| Comment a line | `Ctrl + /` | `Cmd + /` |
| Multi-cursor | `Alt + Click` | `Option + Click` |
| Move line up/down | `Alt + ↑/↓` | `Option + ↑/↓` |

## 2. Install Node.js

Go to [nodejs.org](https://nodejs.org) and install the **LTS** (Long Term Support) version. Then open a terminal and check that it worked:

```bash
node --version
npm --version
```

Both commands should print a version number, like `v22.11.0`. `npm` is the Node Package Manager. It came with Node.

## 3. Install Git

- **Mac:** run `git --version` in the Terminal. If Git isn't installed yet, macOS will offer to install it.
- **Windows:** download it from [git-scm.com](https://git-scm.com). It includes **Git Bash**, a terminal you can use for this course.
- **Linux:** `sudo apt install git` (or your distro's package manager).

## 4. Organize your workspace

Create one folder to hold everything you build in this course:

```text
web-dev/
├── 01-html-practice/
├── 02-css-practice/
├── projects/
│   ├── recipe-page/
│   └── landing-page/
└── notes/
```

## 5. Your first file

1. Open VS Code, then choose **File → Open Folder** and open `web-dev/01-html-practice`.
2. Create a new file called `index.html`.
3. Type `!` and press `Tab`. VS Code generates an HTML skeleton (this is called **Emmet**).
4. Inside `<body>`, write `<h1>I'm becoming a web developer</h1>`.
5. Right-click the file and choose **Open with Live Server**.

You've just made a web page. 🎉

:::note About the playgrounds on this site
The in-lesson editors are great for quick experiments. For projects, always work in VS Code on your own machine. That's how real development works, and it's a skill in itself.
:::

```quiz
? Which version of Node.js should you install?
+ LTS (Long Term Support)
- Current (the newest features)
- Any version from before 2015
> LTS releases are stable and supported for years. That's what companies use.

? What does the Live Server extension do?
- Uploads your site to the internet
+ Serves your files locally and auto-reloads the browser when you save
- Checks your code for errors
> It's a local development server. Nobody else can see the site.

? In VS Code, typing `!` then Tab in an HTML file…
- Deletes the file
+ Generates a basic HTML document skeleton
- Opens the terminal
> That shortcut is Emmet, which is built into VS Code.
```
