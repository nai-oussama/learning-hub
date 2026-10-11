---
title: Developer Portfolio on GitHub Pages
difficulty: Beginner
time: 6–10 hours
summary: Build and deploy your personal portfolio site, put all your previous projects on GitHub with READMEs, and practice the branch → PR → merge workflow.
---

Time to put your work online! You'll build a personal portfolio, publish **all** your projects so far on GitHub, and deploy them live. Every later project gets added to this portfolio.

## Part 1: Publish your existing projects

- [ ] Each previous project (Recipe Site, Landing Page, RPS, Todo App, Weather Dashboard) is in its own GitHub repository
- [ ] Each has a `README.md` with a description, features, the tech used, a screenshot and a live link
- [ ] Each one is deployed with GitHub Pages and the live link works
- [ ] Each repo has a sensible `.gitignore` and a meaningful commit history (not one giant commit)

## Part 2: Build your portfolio

- [ ] A hero section: your name, a one-line pitch ("Aspiring full-stack developer who loves…") and a photo or avatar
- [ ] An About section: your story, why you're learning to code, and your interests
- [ ] A Projects grid: a card for each project with a screenshot, a short description, tech tags, and **Live** and **Code** links
- [ ] A Skills section
- [ ] A contact section with links to GitHub, LinkedIn and email
- [ ] Responsive, accessible and fast (Lighthouse scores of 90+)
- [ ] A small JS touch: a dark-mode toggle (remembered in localStorage), a mobile menu, or scroll animations

## Part 3: Professional workflow

- [ ] Build each section on its **own branch** (`feature/hero`, `feature/projects`…)
- [ ] Open a **Pull Request** for each branch on GitHub, review your own diff, then merge
- [ ] Deploy to `https://YOUR-USERNAME.github.io` (name the repo exactly `YOUR-USERNAME.github.io` to get the root URL)

## Hints

:::tip Screenshots
Chrome DevTools can capture the whole page: press `Cmd/Ctrl + Shift + P`, then type "screenshot" and choose **Capture full size screenshot**. Store screenshots in an `images/` folder in each repo.
:::

:::tip Keep projects data-driven
Store your projects in a JS array of objects and render the cards from it, the way you did in the DOM module. Adding a new project later is then a one-line change.
:::

## Stretch goals

- [ ] Use a custom domain (about $10/year) with GitHub Pages
- [ ] Add a blog section that renders posts from a JSON file using `fetch`
- [ ] Add a special `YOUR-USERNAME/YOUR-USERNAME` repository with a README. It appears on your GitHub profile page
