---
title: How Coding Interviews Work
minutes: 30
---

A coding interview isn't only a test of whether you can solve the problem. It's a simulation of working with you: how you clarify, how you reason, how you communicate, and how you handle being stuck. Strong candidates often succeed on a problem they didn't fully finish, because the interviewer saw excellent engineering along the way.

## The typical format

- **45 to 60 minutes**, usually one or two problems, often with follow-ups ("what if the input doesn't fit in memory?").
- Coding in a shared editor or on a whiteboard, usually **without running the code**.
- An interviewer who expects you to **talk through your thinking**, and who will give hints. Taking hints well is a positive signal.

## A 45-minute game plan

| Minutes | What you do |
|---|---|
| 0–5 | **Clarify.** Restate the problem. Ask about input sizes, edge cases (empty input? duplicates? negatives?), and the expected output format. Work through an example out loud. |
| 5–12 | **Approach.** Say the brute force and its complexity. Then improve it and explain why the better version works. Get the interviewer's agreement before coding. |
| 12–32 | **Code.** Clean, well-named, in small functions. Keep narrating: "now I'll handle the case where…". |
| 32–40 | **Test.** Trace your code by hand on the example and on an edge case. Find and fix your own bugs. |
| 40–45 | **Complexity and follow-ups.** State time and space. Discuss trade-offs and what you'd do with more time. |

## What to say, and what not to

| Do | Don't |
|---|---|
| "Let me make sure I understand: …" | Start coding in silence |
| "The brute force is $O(n^2)$; I think a hash map gets this to $O(n)$" | Jump straight to an optimization you can't explain |
| "I'm not sure yet; let me try a small example" | Freeze, or pretend to be sure |
| "I'll assume the input fits in memory; is that okay?" | Make silent assumptions |
| "Let me trace through with `[2, 7, 11]`" | Declare "done" without testing |

:::tip When you're stuck
Say so, and say what you're thinking: "A sliding window doesn't work here because of negative numbers. Maybe prefix sums?" Interviewers can only help if they can see where you are. Working through a smaller example by hand is the most reliable way to get unstuck.
:::

## Language-specific advice

**Python:** the most concise choice. Know `collections` (`Counter`, `defaultdict`, `deque`), `heapq` (a min-heap; push negatives for a max-heap), `bisect`, `functools.cache`, `itertools`, slicing, and that recursion depth is limited to about 1,000 by default.

**C++:** know the STL cold: `vector`, `unordered_map`/`unordered_set`, `map`/`set` (with `lower_bound`), `priority_queue` (a **max**-heap by default), `deque`, `sort` with a lambda, `pair`/`tuple`. Watch for `int` overflow (use `long long`), and that `map[key]` inserts.

**Java:** `ArrayList`, `HashMap` (`getOrDefault`, `merge`, `computeIfAbsent`), `TreeMap` (`floorKey`, `ceilingKey`), `ArrayDeque` for both stacks and queues, `PriorityQueue` with a comparator. Compare `Integer`s with `.equals`, strings with `.equals`, and use `long` for big sums.

**JavaScript:** `Map` and `Set` (not plain objects), always sort numbers with a comparator, avoid `shift()` in loops (use a head index), write your own heap, and remember that numbers lose precision above $2^{53}$ (use `BigInt` if needed).

**C:** rarely chosen for interviews because of the boilerplate, but if you do: allocate carefully, free what you allocate, use `qsort` with a safe comparator, and explain any data structure you'd normally get from a library.

## Practising effectively

- **Solve by pattern**, not randomly. Do 5–10 problems per pattern until the recognition is automatic.
- **Time yourself.** 20 minutes for an easy problem, 35–45 for a medium.
- **Re-solve** problems you struggled with a week later, from scratch.
- **Mock interviews:** practise with a friend, out loud. Talking while coding is a separate skill from coding.
- **Review solutions** even when you solved the problem; there's often a cleaner approach.

## Beyond the algorithm question

Most interview loops also include **behavioural** questions ("tell me about a time you disagreed with a teammate"; use situation, task, action, result) and, for more experienced roles, **system design** ("design a URL shortener"), where the data structures from this course reappear at the scale of whole systems: hash maps become distributed caches, heaps become job schedulers, and graphs become networks of services.

```quiz
? What should you do first when given an interview problem?
- Start coding immediately to save time
+ Restate it, ask clarifying questions, and work through an example
- Ask for the optimal solution
> Clarifying prevents solving the wrong problem.

? You've finished coding. What next?
+ Trace through your code by hand on an example and an edge case
- Say "done" and wait
- Rewrite it in another language
> Finding your own bugs is a strong positive signal.

? In Java, how should you compare two Integer values from a HashMap?
- With ==
+ With .equals() or after unboxing to int
- With compareTo() == 1
> == compares object references, which only works for small cached values.
```
