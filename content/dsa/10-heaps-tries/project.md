---
title: An Autocomplete Engine
difficulty: Advanced
time: 8–12 hours
summary: Build a search-box autocomplete that loads tens of thousands of weighted phrases into a trie, returns the top suggestions for any prefix using a heap, learns from what users pick, and answers each keystroke in well under a millisecond.
---

Every search box suggests completions as you type, ranked by popularity. That's a trie (to find everything with the prefix) plus a heap (to pick the best few). You'll build one that's fast enough to run on every keystroke.

## What you'll build

```text
> load phrases.txt                    ← "phrase<TAB>weight" per line
loaded 50,000 phrases into 312,450 trie nodes
> suggest "how to"
  1. how to tie a tie          (9,812)
  2. how to make pancakes      (7,330)
  3. how to screenshot         (6,941)
> pick "how to make pancakes"         ← boosts its weight
> suggest "how to m"
```

## Design

1. **Trie** of phrases (characters, including spaces), with each end node storing the phrase's weight.
2. **Suggest, version 1:** walk to the prefix node, DFS its subtree, and keep the top `k` with a **size-`k` min-heap** (lesson 2's pattern). Cost: proportional to the size of the subtree.
3. **Suggest, version 2 (fast):** store at **every** node the top `k` phrases of its subtree, computed once when loading. Each suggestion is then just a walk of the prefix's length. Updating a weight must refresh the cached lists along that phrase's path.

## Requirements

- [ ] Load at least 10,000 weighted phrases (generate a dataset, or use a public word-frequency list)
- [ ] `suggest(prefix, k)` with both versions, returning the top `k` by weight with ties broken alphabetically
- [ ] `pick(phrase)` increases a phrase's weight, and later suggestions reflect it
- [ ] Case-insensitive matching, while showing the phrase's original capitalization
- [ ] Tests comparing both versions against a brute-force "filter and sort everything" on random prefixes
- [ ] A benchmark: average microseconds per `suggest` for both versions, and the memory each uses
- [ ] An interactive mode with `load`, `suggest`, `pick` and `quit`

## Quality checklist

- [ ] The top-`k` logic is one reusable function used by both versions
- [ ] No suggestion ever scans phrases outside the prefix's subtree
- [ ] In C/C++, the whole trie is freed on exit

## Stretch goals

- [ ] **Typo tolerance:** also suggest phrases within edit distance 1 of the prefix (you'll learn edit distance in module 12)
- [ ] **Compress** chains of single-child nodes into one edge labelled with a string (a radix tree) and measure the memory saved
- [ ] Serve suggestions over HTTP and hook them up to a small web page with a search box
