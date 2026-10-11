---
title: Branches & Merging
minutes: 20
---

A **branch** is a separate line of development. You create a branch to build a feature or fix a bug without touching the working code on `main`. When it's ready, you **merge** it back in.

```text
main:      A───B───────────E  (merge commit)
                \         /
feature:         C───D───┘
```

## Working with branches

```bash
git branch                    # list branches (* marks the current one)
git switch -c feature/navbar  # create a branch and switch to it
# …edit, add, commit…
git switch main               # go back to main
git merge feature/navbar      # bring the feature's commits into main
git branch -d feature/navbar  # delete the branch once it's merged
```

:::tip Branch naming
Use prefixes that describe the work: `feature/login-form`, `fix/mobile-menu`, `docs/readme`. Keep `main` working at all times.
:::

## Merge conflicts

If two branches change **the same lines** of a file, Git can't decide which version to keep, so it asks you:

```text
<<<<<<< HEAD
<h1>Welcome to my site</h1>
=======
<h1>Hello and welcome!</h1>
>>>>>>> feature/new-heading
```

To resolve it:

1. Open the file. (VS Code highlights conflicts and has "Accept Current / Incoming / Both" buttons.)
2. Edit it to the version you want, and **delete the markers** (`<<<<<<<`, `=======`, `>>>>>>>`).
3. `git add` the file, then `git commit`.

Conflicts are normal. They aren't errors. Git is just asking a human to decide.

## Stash: put work aside

```bash
git stash          # save uncommitted changes and clean the working directory
git switch main    # do something else…
git switch -       # come back
git stash pop      # bring your changes back
```

## Viewing history as a graph

```bash
git log --oneline --graph --all
```

:::exercise Practice a conflict on purpose
1. On `main`, commit a file containing `<h1>Hello</h1>`.
2. `git switch -c feature/a` and change it to `<h1>Hi from A</h1>`, then commit.
3. `git switch main` and change it to `<h1>Hi from main</h1>`, then commit.
4. `git merge feature/a`. You get a conflict! Resolve it, add the file and commit.
5. Look at `git log --oneline --graph`.
:::

```quiz
? Which command creates a new branch AND switches to it?
- git branch new-thing
+ git switch -c new-thing
- git merge new-thing
> `git checkout -b` does the same thing in older tutorials.

? When does a merge conflict happen?
- Every time you merge
+ When both branches changed the same lines differently
- When a branch has more than 10 commits
> Git merges automatically whenever the changes don't overlap.

? What does git stash do?
+ Temporarily saves uncommitted changes and gives you a clean working directory
- Deletes uncommitted changes forever
- Pushes changes to GitHub
> `git stash pop` brings the changes back.
```
