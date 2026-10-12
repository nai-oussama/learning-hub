---
title: Your Path Forward
minutes: 20
---

You've covered the core of data structures and algorithms: what university courses spend a year on and what interviews test. Here's what lies beyond, and how to keep the skills sharp.

## What you've learned

- **Foundations:** a method for solving problems, Big O, recursion.
- **Linear structures:** arrays and strings with two pointers, sliding windows and prefix sums; hash tables; linked lists; stacks, queues and monotonic structures.
- **Sorting and searching:** the classic sorts and binary search, including on the answer.
- **Trees and graphs:** traversals, BSTs, balance, heaps, tries, BFS/DFS, topological sort, Dijkstra, union-find, MSTs.
- **Techniques:** dynamic programming, greedy algorithms, backtracking, bit manipulation.
- **And all of it in five languages.**

## Topics to explore next

| Topic | What it gives you | Where it's used |
|---|---|---|
| **Segment trees** | Range queries with updates (min, max, sum, and more) | Contests, databases, games |
| **String algorithms:** KMP, Z-function, rolling hashes, suffix arrays | Pattern matching in $O(n + m)$ | Search engines, bioinformatics, plagiarism detection |
| **Advanced graphs:** strongly connected components, bridges, network flow, bipartite matching | Dependencies, reliability, assignment problems | Compilers, logistics, scheduling |
| **Computational geometry:** convex hull, line intersection | Shapes and spatial reasoning | Maps, graphics, robotics |
| **Number theory:** sieve of Eratosthenes, GCD, modular inverses | Primes and modular counting | Cryptography, contests |
| **Probabilistic structures:** Bloom filters, HyperLogLog, skip lists | Huge data in tiny memory | Databases, caches, analytics |
| **Concurrency-aware structures** | Thread-safe queues and maps | Servers, operating systems |

## Books and resources

- *Introduction to Algorithms* (Cormen, Leiserson, Rivest, Stein): the comprehensive reference.
- *The Algorithm Design Manual* (Skiena): practical, with a catalogue of problems and how to recognize them.
- *Competitive Programmer's Handbook* (Laaksonen): free, concise, and paired with the CSES problem set.
- *Algorithms* (Sedgewick and Wayne): clear, with Java code and free online lectures.
- **visualgo.net**: animations of most structures and algorithms in this course.

## Keeping it sharp

- **A few problems a week** beats occasional marathons. Use spaced repetition: re-solve problems after a day, a week and a month.
- **Teach it.** Explaining an algorithm, in a blog post, to a friend or in a study group, exposes every gap.
- **Use it in real code.** The next time you write a nested loop over a big list, ask whether a hash map would remove it. The next time something needs ordering by priority, reach for a heap.

:::recap You made it
From your first array to Dijkstra, dynamic programming and backtracking, in the language of your choice. The final problem set below mixes everything together, just like a real interview or contest: you won't be told which module each problem belongs to. Good luck.
:::

```quiz
? Which structure answers "sum of a range" with updates in O(log n)?
- A plain prefix sum array
+ A Fenwick tree or a segment tree
- A hash map
> Prefix sums break when values change; these trees handle both.

? What's the most effective way to retain DSA skills over time?
- Reading solutions without solving
+ Regular practice with spaced re-solving of problems
- Memorizing code
> Recognition and fluency come from repeated, spaced practice.

? KMP and the Z-function are used for…
+ Finding patterns in strings in linear time
- Shortest paths
- Sorting integers
> They avoid the O(n·m) cost of naive matching.
```
