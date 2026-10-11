---
title: Git Basics
minutes: 25
---

**Git** is a version control system: a time machine for your code. It records snapshots of your project, called **commits**, so you can see what changed, undo mistakes and work with other people without overwriting each other's work. Every software company uses it.

## One-time setup

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
```

## The three areas

```text
 Working directory  ──git add──▶  Staging area  ──git commit──▶  Repository (history)
 (your files)                     (next snapshot)                  (saved snapshots)
```

1. **Working directory:** the files you're editing.
2. **Staging area:** the changes you've chosen to put in the next commit.
3. **Repository:** the permanent history of commits, stored in a hidden `.git` folder.

## The everyday workflow

```bash
cd my-project
git init                      # start tracking this folder (once per project)

git status                    # what changed? (run this ALL the time)
git add index.html            # stage one file
git add .                     # stage every change
git commit -m "Add hero section"   # save the snapshot with a message

git log --oneline             # view the history
```

A typical day: **edit → `git status` → `git add` → `git commit`**. Repeat.

## Writing good commit messages

- Use the imperative mood, as if giving an order: "Add login form", not "Added" or "Adding".
- Keep it short (about 50 characters) and say **what** changed and, if it's useful, **why**.
- One logical change per commit. "Fix typo in footer" and "Add pricing section" are two separate commits.

```text
✅ Add form validation to signup page
✅ Fix navbar overlapping hero on mobile
❌ stuff
❌ asdfgh
❌ final version 2 REAL
```

## Seeing changes

```bash
git diff                  # unstaged changes, line by line
git diff --staged         # what's about to be committed
git show <commit-id>      # the details of one commit
```

## Undoing things

```bash
git restore index.html            # discard unstaged changes to a file ⚠️
git restore --staged index.html   # unstage (keep the changes in the file)
git commit --amend -m "Better message"  # fix the LAST commit (before pushing)
git revert <commit-id>            # make a NEW commit that undoes an old one (safe)
```

## .gitignore

Some files should never be committed: dependencies, secrets and system junk. List them in a file called `.gitignore`:

```text .gitignore
node_modules/
.env
.DS_Store
dist/
*.log
```

:::warning Never commit secrets
Passwords, API keys and `.env` files must **never** be committed. Bots scan GitHub for leaked keys within minutes. If you commit a secret by accident, assume it's compromised and rotate it (generate a new one).
:::

:::exercise Your first repository
1. Go to your recipe website folder and run `git init`.
2. Create a `.gitignore` containing `.DS_Store`.
3. Make your first commit: `git add .` then `git commit -m "Initial commit: recipe site"`.
4. Change some CSS, check `git status` and `git diff`, then commit it.
5. Make 3 more small commits, then view them with `git log --oneline`.
:::

```quiz
? What does `git add` do?
- Saves a snapshot to history
+ Moves changes to the staging area for the next commit
- Uploads code to GitHub
> add stages changes, and commit saves the snapshot.

? Which file tells Git which files to ignore?
+ .gitignore
- .gitconfig
- ignore.txt
> List node_modules, .env and similar files there.

? Which is the best commit message?
- updates
- Fixed it finally!!!
+ Add email validation to contact form
> Imperative, specific and short.
```
