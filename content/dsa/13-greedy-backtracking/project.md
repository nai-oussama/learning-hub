---
title: A Puzzle Solver Suite
difficulty: Advanced
time: 8–12 hours
summary: Build a command-line suite that solves Sudoku, N-Queens and a word-search generator with backtracking, schedules meetings into the fewest rooms with a greedy algorithm, and reports how much pruning and bitmasks speed each one up.
---

Backtracking and greedy algorithms are at their most satisfying when they crack real puzzles. You'll build a small suite of solvers and measure exactly how much each optimization buys you.

## What you'll build

```text
$ puzzles sudoku hard.txt
solved in 4.2 ms, 312 guesses
$ puzzles queens 12
14,200 solutions in 61 ms
$ puzzles wordsearch 15 15 words.txt
placed 20/20 words (seed 42)
$ puzzles rooms meetings.csv
3 rooms needed
room 1: 09:00–10:00 Standup, 10:30–11:30 Design review
...
```

## The four tools

1. **Sudoku:** read a puzzle file, solve it, print the grid and the number of guesses (recursive calls that tried a digit). Implement it twice: naive (first empty cell, `in` checks over the whole row, column and box) and optimized (bitmasks plus the most constrained cell first).
2. **N-Queens:** count all solutions for `n` up to 14, then print one solution as a board. Use bitmasks for the columns and both diagonals.
3. **Word-search generator:** place a list of words in a grid (in any of 8 directions, allowing letters to be shared), using backtracking to undo placements that make later words impossible. Fill the rest with random letters. Then solve your own puzzle with a trie (module 10) to check it.
4. **Meeting rooms:** read meetings from a CSV and assign them to the minimum number of rooms with the greedy "sort by start, reuse the room that frees up earliest" algorithm and a min-heap.

## Requirements

- [ ] Each tool as a subcommand, with `--help`
- [ ] Sudoku: both versions, with a table in the README comparing guesses and time on at least 5 puzzles (easy to very hard)
- [ ] N-Queens: solution counts for `n` = 1 to 14 (they should be 1, 0, 0, 2, 10, 4, 40, 92, 352, 724, 2,680, 14,200, 73,712, 365,596)
- [ ] Word search: words in all 8 directions, a fixed random seed for reproducible puzzles, and a check that your solver finds every word
- [ ] Meeting rooms: an exchange-argument explanation in the README of why the greedy room count is optimal, and a brute-force check on small random inputs
- [ ] Tests for every tool

## Quality checklist

- [ ] Each backtracking function clearly shows choose, explore and un-choose
- [ ] State is restored exactly after every failed branch (test by solving twice in a row)
- [ ] Bit tricks have a comment explaining them

## Stretch goals

- [ ] Count the number of solutions of a Sudoku and report puzzles that have more than one
- [ ] Generate new Sudoku puzzles with a unique solution by removing clues from a solved grid
- [ ] Parallelize N-Queens across first-row positions and measure the speed-up
