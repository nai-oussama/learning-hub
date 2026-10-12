---
title: Your Practice Workbench
difficulty: Beginner
time: 3–5 hours
summary: Set up a practice repository in your chosen language with a reusable test harness, solve this module's problems locally, and build the habit of testing every solution against edge cases and a brute-force reference.
---

Every serious problem solver has a workbench: a place where writing, running and testing a solution takes seconds. You'll build yours now and use it for the rest of the course.

## What you'll build

A Git repository called `dsa-practice` in your chosen language, with:

1. A tiny **test harness**: a function that compares your answer with the expected one and prints ✅ or ❌.
2. A **random tester** (often called a stress test): it generates random inputs, runs your fast solution and a simple brute-force one, and stops at the first input where they disagree.
3. Your solutions to this module's five problems, each with tests.

## Setup

```text
dsa-practice/
├── README.md
├── harness/            ← check() and the random tester
├── 01-getting-started/
│   ├── running_sum.*   ← one file per problem, in your language
│   └── ...
└── notes.md            ← patterns and mistakes you want to remember
```

Here's the idea of the stress tester in Python; build the same thing in your language:

```python
import random

def stress(fast, slow, make_input, rounds=1000):
    for _ in range(rounds):
        args = make_input()
        if fast(*[list(a) if isinstance(a, list) else a for a in args]) != slow(*args):
            print("Mismatch on input:", args)
            return
    print(f"All {rounds} random tests agree ✅")

# Example: check an O(n) solution against an obviously correct O(n^2) one
def most_frequent_slow(nums):
    return min(nums, key=lambda x: (-nums.count(x), x))

def most_frequent_fast(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    return min(counts, key=lambda x: (-counts[x], x))

stress(most_frequent_fast, most_frequent_slow,
       lambda: ([random.randint(-5, 5) for _ in range(random.randint(1, 10))],))
```

## Requirements

- [ ] Your language is installed and you can compile/run a file with one command
- [ ] A `check(name, got, expected)` helper that prints ✅ or ❌ with the values
- [ ] A random stress tester comparing a fast solution against a brute-force one
- [ ] All five problems from this module solved in your language, each with at least four test cases including edge cases
- [ ] The stress tester used on at least two of them (for example, Product of Array Except Self against a simple $O(n^2)$ version)
- [ ] `notes.md` lists one mistake you made and how you'll avoid it next time
- [ ] Everything committed to a Git repository

## Quality checklist

- [ ] Each solution has a comment stating its time and space complexity
- [ ] Function and variable names describe what they hold (`left_product`, not `x2`)
- [ ] In C, every `malloc` has a matching `free`
- [ ] Running all tests takes one command

## Stretch goals

- [ ] Solve the problems in a **second** language and compare the code
- [ ] Make the stress tester print the smallest failing input it finds (try shrinking the input size first)
- [ ] Time your solutions on an input of size $10^6$ and record the results in the README
