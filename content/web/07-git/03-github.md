---
title: GitHub & Collaboration
minutes: 25
---

Git runs on your computer. **GitHub** is a website that hosts Git repositories online. It's a backup, a portfolio, a place to collaborate, and even free hosting for static sites.

## Connect a local repo to GitHub

1. Create an account at [github.com](https://github.com).
2. Click **New repository**, give it a name, and **don't** add a README (you already have files).
3. Link your local repository and push:

```bash
git remote add origin https://github.com/YOUR-USERNAME/recipe-site.git
git push -u origin main      # -u remembers the link, so next time it's just `git push`
```

:::tip Authentication
GitHub no longer accepts your password on the command line. The easiest fix is the **GitHub CLI**: install it, run `gh auth login`, and follow the prompts. Alternatively, set up an **SSH key** (GitHub's docs walk you through it).
:::

## The remote workflow

```bash
git clone https://github.com/someone/project.git   # download a repo (with its full history)
git pull          # fetch and merge the latest changes from GitHub
git push          # upload your new commits
```

**Pull before you start working, and push when you're done.**

## Pull requests (PRs)

This is how teams work, and how you'll work at a job:

1. Create a branch: `git switch -c feature/dark-mode`.
2. Commit your work and push the branch: `git push -u origin feature/dark-mode`.
3. On GitHub, open a **Pull Request** from your branch into `main`. Describe what you changed and why.
4. Teammates **review** the code and leave comments, and you push fixes to the same branch.
5. Once it's approved, **merge** the PR. Then pull `main` locally and delete the branch.

Even when you're working alone, PRs are good practice. They make a clean history and show employers you know the workflow.

## Forks and open source

To contribute to a project you don't have write access to:

1. **Fork** it, which makes your own copy on GitHub.
2. Clone your fork, branch, commit and push.
3. Open a PR from your fork to the original project.

Look for issues labeled `good first issue` to find beginner-friendly contributions.

## README files

Every project should have a `README.md` explaining what it is, how to run it, and (for your portfolio) screenshots and a live demo link. READMEs are written in **Markdown**:

```text README.md
# Recipe Site

A responsive recipe website built with semantic HTML and CSS.

**Live demo:** https://you.github.io/recipe-site

## Features
- Mobile-first responsive layout
- Accessible forms and navigation

## Built with
HTML, CSS (Flexbox, Grid)
```

## Free hosting with GitHub Pages

For static sites (HTML/CSS/JS):

1. In the repository on GitHub, go to **Settings → Pages**.
2. Under "Source", choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
3. After a minute, your site is live at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

🎉 You've deployed a website to the internet.

```quiz
? What's the difference between Git and GitHub?
+ Git is version-control software; GitHub is a website that hosts Git repositories
- They're the same thing
- GitHub is the command-line version of Git
> You can use Git without GitHub, for example with GitLab or Bitbucket, or with no remote at all.

? What does `git pull` do?
- Uploads your commits
+ Downloads the latest commits from the remote and merges them
- Creates a pull request
> pull = fetch + merge. push uploads.

? What is a Pull Request?
- A command to download code
+ A request to merge a branch, with discussion and code review on GitHub
- A Git error message
> PRs are central to how teams collaborate.
```
