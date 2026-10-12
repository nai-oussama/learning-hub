---
title: A Text Diff Tool
difficulty: Advanced
time: 8–12 hours
summary: Build a command-line diff that compares two text files line by line using the longest common subsequence, prints a unified-style diff, and adds word-level highlighting and a spelling suggester powered by edit distance.
---

`git diff` and every code-review tool answer one question: what is the smallest set of changes that turns one file into another? The core is the longest common subsequence you learned in this module, applied to **lines** instead of characters.

## What you'll build

```text
$ mydiff old.txt new.txt
--- old.txt
+++ new.txt
  The quick brown fox
- jumps over the lazy dog.
+ leaps over the lazy cat.
  The end.
3 lines unchanged, 1 removed, 1 added
```

1. **Line diff:** treat each line as one "character" and compute the LCS of the two files' lines. Lines in the LCS are unchanged; the others are removals (`-`) and additions (`+`).
2. **Backtracking:** walk the DP table back from the bottom-right corner to produce the edit script in order.
3. **Word-level highlighting:** for a removed line followed by an added line, diff their **words** and mark the changed ones, like `leaps` instead of `jumps`.
4. **"Did you mean?":** a separate command that, given a misspelled word and a dictionary, suggests the closest words by edit distance.

## Requirements

- [ ] A line diff based on an LCS table, printing unchanged, removed and added lines in order
- [ ] A summary count of unchanged, removed and added lines
- [ ] Context mode: show only changed lines with 2 lines of unchanged context around them, and `...` between distant hunks
- [ ] Word-level highlighting for changed line pairs (use colours in the terminal, or brackets like `[-jumps-]{+leaps+}`)
- [ ] `suggest WORD` prints the 5 dictionary words with the smallest edit distance
- [ ] Tests: identical files, completely different files, one file empty, insertions only, deletions only, and a change in the middle
- [ ] Handles files of 5,000 lines in a few seconds

## Quality checklist

- [ ] The LCS table is built once and reused for backtracking
- [ ] Lines are compared by **hash** first (or interned) so the table doesn't do expensive string comparisons
- [ ] Clear separation between computing the diff and printing it

## Stretch goals

- [ ] Use only $O(n)$ memory for the LCS **length** (two rows), and explain why reconstructing the actual diff needs more (or look up Hirschberg's algorithm)
- [ ] Implement **Myers' diff algorithm**, which `git` uses, and compare its speed with your LCS version on large, similar files
- [ ] Add a `patch` command that applies your diff output to the old file and checks the result equals the new file
