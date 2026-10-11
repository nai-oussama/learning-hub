---
title: Command Line Basics
minutes: 20
---

The **command line** (also called the terminal or shell) lets you control your computer by typing commands. It looks intimidating, but you only need about a dozen commands to be productive. Node.js, npm and Git all live here.

## Opening a terminal

- **Mac:** open the **Terminal** app. Or use VS Code's built-in terminal with `` Cmd + ` ``.
- **Windows:** use **Git Bash** (installed with Git) or VS Code's terminal. The commands below are written for Bash, which works in Git Bash, macOS and Linux.
- **Linux:** you probably already know where it is 😉

## Where am I?

Your terminal is always "inside" a folder, called the **working directory**.

```bash
pwd          # print working directory: where am I?
ls           # list files in this folder
ls -la       # list ALL files (including hidden ones) with details
```

## Moving around

```bash
cd projects          # go into the "projects" folder
cd ..                # go up one level
cd ~                 # go to your home folder
cd ~/web-dev/projects   # go straight to a path
cd -                 # go back to the previous folder
```

:::tip Use Tab completion
Type the first few letters of a file or folder name and press `Tab`. The terminal completes the rest. Press `↑` to bring back previous commands. These two habits save hours.
:::

## Creating, moving and deleting

```bash
mkdir my-site                 # make a directory
mkdir -p a/b/c                # make nested directories in one go
touch index.html              # create an empty file
cp index.html backup.html     # copy
mv backup.html old.html       # move or rename
rm old.html                   # delete a file
rm -r my-old-folder           # delete a folder and everything in it
```

:::warning There is no trash can
`rm` deletes **permanently**. Files don't go to the Recycle Bin. Double-check before you press Enter, especially with `rm -r`.
:::

## Reading files

```bash
cat index.html        # print a whole file
head -n 5 notes.txt   # first 5 lines
code .                # open the current folder in VS Code
open .                # (Mac) open this folder in Finder; on Windows: explorer .
```

## Anatomy of a command

```text
ls   -la    ~/projects
│     │        │
│     │        └── argument: what to act on
│     └── options/flags: change the behavior
└── command: the program to run
```

Most commands accept `--help` (for example, `ls --help`). On Mac and Linux, `man ls` opens the full manual. Press `q` to quit it.

## Stopping things

- `Ctrl + C` stops the running program. You'll use this constantly to stop development servers.
- `clear` (or `Ctrl + L`) clears the screen.

:::exercise Build a project skeleton using only the terminal
Without touching your mouse:
1. Go to your home folder.
2. Create `web-dev/projects/terminal-test` in one command.
3. Go into it and create `index.html`, `style.css` and `script.js`.
4. Create a folder called `images`.
5. List everything to check your work, then open the folder in VS Code with `code .`.

```bash
cd ~
mkdir -p web-dev/projects/terminal-test
cd web-dev/projects/terminal-test
touch index.html style.css script.js
mkdir images
ls -la
code .
```
:::

```quiz
? Which command shows the folder you're currently in?
- ls
+ pwd
- cd
> pwd = "print working directory".

? What does `cd ..` do?
- Deletes the current folder
+ Moves up to the parent folder
- Lists hidden files
> `..` always means "the parent directory".

? How do you stop a program running in the terminal (like a dev server)?
- Ctrl + S
- Close the editor
+ Ctrl + C
> Ctrl + C sends an interrupt signal that stops the running process.

? What does the `-p` flag do in `mkdir -p a/b/c`?
+ Creates any missing parent folders along the way
- Makes the folder private
- Prints the folder path
> Without -p, mkdir fails if `a` or `a/b` doesn't exist yet.
```
