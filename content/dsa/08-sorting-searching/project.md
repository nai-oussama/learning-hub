---
title: The Sorting Lab
difficulty: Intermediate
time: 6–10 hours
summary: Implement six sorting algorithms in your language, verify them with randomized tests (including stability), benchmark them on random, sorted, reversed and duplicate-heavy inputs, and build a terminal visualizer that animates them.
---

Reading about sorts is one thing; watching quicksort fall apart on sorted input with a bad pivot, or insertion sort fly on nearly sorted data, is another. You'll build a lab to see it all for yourself.

## What you'll build

1. **Six sorts:** insertion, selection, merge, quicksort (random pivot), heap sort (look it up, or come back after module 10), and counting sort.
2. **A test suite** that checks every sort against the built-in sort on thousands of random arrays, plus a stability test.
3. **A benchmark** across input sizes and input shapes.
4. **A visualizer** that animates a sort in the terminal.

## Input shapes to benchmark

| Shape | How to generate | Who suffers |
|---|---|---|
| Random | random integers | the $O(n^2)$ sorts |
| Already sorted | `0, 1, 2, …` | quicksort with a "last element" pivot |
| Reversed | `n, n-1, …` | insertion sort |
| Nearly sorted | sorted, then swap 1% of pairs | nobody: insertion sort shines |
| Many duplicates | random values in `0..9` | quicksort with two-way partitioning |

## The visualizer

Print the array as vertical bars after every swap or write, clear the screen and pause briefly:

```python
import time

def draw(a, highlight=()):
    print("\033[H\033[J", end="")          # move the cursor home and clear the screen
    top = max(a)
    for level in range(top, 0, -1):
        print("".join("█" if x >= level else " " for x in a))
    print("".join("^" if i in highlight else " " for i in range(len(a))))
    time.sleep(0.03)
```

## Requirements

- [ ] All six sorts, each in its own function, with time, space and stability in a comment
- [ ] Randomized tests: 1,000 random arrays of random lengths (including 0 and 1) per sort, compared with the built-in sort
- [ ] A stability test: sort `(key, original_index)` pairs by key and check that indexes stay increasing within equal keys, for the sorts that should be stable
- [ ] A benchmark table for $n$ = 1,000, 10,000 and 100,000 (skip the $O(n^2)$ sorts at the largest size) across all five input shapes
- [ ] A **broken** quicksort variant that always picks the last element as the pivot, shown degrading on sorted input
- [ ] The terminal visualizer for at least two sorts
- [ ] A README with the benchmark table and three observations you didn't expect

## Quality checklist

- [ ] Each sort works on an empty array and a single element
- [ ] Recursive sorts can't overflow the stack on 100,000 elements (for quicksort, recurse into the smaller side and loop on the larger)
- [ ] Compiled languages are benchmarked with optimizations on

## Stretch goals

- [ ] Add three-way partitioning to quicksort and show it fixing the duplicates case
- [ ] Implement a simplified **Timsort** (find runs, extend short ones with insertion sort, merge) and compare it with your merge sort on nearly sorted data
- [ ] Count comparisons and swaps for each sort and plot them against $n \log n$ and $n^2$
