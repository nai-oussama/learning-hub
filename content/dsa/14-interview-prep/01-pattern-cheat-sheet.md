---
title: The Pattern Cheat Sheet
minutes: 30
---

After thirteen modules you know dozens of techniques. The skill that ties them together is **recognition**: reading a new problem and knowing which tools to reach for. This lesson condenses the whole course into lookup tables you can review before any interview or contest.

## From the problem's wording to a technique

| If the problem mentions… | Think about |
|---|---|
| A **sorted** array, "find a target", "first or last position" | Binary search |
| "Minimum value that works", "maximum capacity that fits" | Binary search on the answer |
| Pairs or triples summing to a target | Hash map (complement), or sort + two pointers |
| Contiguous subarray or substring, "longest/shortest window" | Sliding window |
| Subarray sums, especially with negatives | Prefix sums + hash map |
| "Next greater/smaller", spans, histograms | Monotonic stack |
| Max/min of every window | Monotonic deque |
| "Top k", "k-th largest", streaming median, merge k sorted | Heap |
| Prefixes of words, autocomplete, word games | Trie |
| Matching brackets, undo, nested structures, evaluating expressions | Stack |
| Linked list cycle, middle, k-th from the end | Fast and slow pointers |
| Tree height, paths, subtree properties | DFS returning values (postorder) |
| Tree levels, nearest node | BFS |
| Grid of cells, islands, flood fill | BFS/DFS on an implicit graph |
| Fewest steps (unweighted) | BFS |
| Cheapest path, non-negative weights | Dijkstra |
| Prerequisites, ordering, dependencies | Topological sort |
| "Are these connected?" as edges arrive, cycle in an undirected graph | Union-find |
| "How many ways", "minimum cost", "is it possible", overlapping choices | Dynamic programming |
| Choose items under a budget or capacity | Knapsack DP |
| Two strings: common parts, edits, matching | 2D DP over prefixes |
| "Generate all", permutations, subsets, puzzles | Backtracking |
| Scheduling, intervals, "maximum number of non-overlapping" | Sort + greedy |
| Every element appears twice except one; subsets with $n \le 20$ | Bit manipulation |

## From the constraints to a target complexity

| $n$ up to | Aim for | Typical techniques |
|---|---|---|
| 10 | $O(n!)$ | Permutations |
| 20 | $O(2^n)$, $O(2^n \cdot n)$ | Subsets, bitmask DP |
| 500 | $O(n^3)$ | Triple loops, interval DP, Floyd–Warshall |
| 5,000 | $O(n^2)$ | 2D DP, all pairs |
| $10^5$ to $10^6$ | $O(n \log n)$ or $O(n)$ | Sorting, heaps, binary search, hashing, two pointers |
| $10^9$ and more | $O(\log n)$ or $O(1)$ | Binary search, math |

## Complexity reference

| Structure | Access | Search | Insert | Delete | Notes |
|---|---|---|---|---|---|
| Array / dynamic array | $O(1)$ | $O(n)$ | $O(1)$* at end, $O(n)$ middle | $O(1)$ at end, $O(n)$ middle | *amortized |
| Linked list | $O(n)$ | $O(n)$ | $O(1)$ at a known node | $O(1)$ at a known node (doubly) | |
| Hash map / set | n/a | $O(1)$ avg | $O(1)$ avg | $O(1)$ avg | $O(n)$ worst case |
| Balanced BST (TreeMap, std::map) | n/a | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | Ordered; floor/ceiling |
| Binary heap | min in $O(1)$ | $O(n)$ | $O(\log n)$ | pop min $O(\log n)$ | Build in $O(n)$ |
| Trie | n/a | $O(L)$ | $O(L)$ | $O(L)$ | $L$ = word length |
| Union-find | n/a | find $O(\alpha(n))$ | union $O(\alpha(n))$ | n/a | |

| Algorithm | Time | Space |
|---|---|---|
| Merge sort | $O(n \log n)$ | $O(n)$ |
| Quicksort | $O(n \log n)$ expected, $O(n^2)$ worst | $O(\log n)$ |
| Counting sort | $O(n + k)$ | $O(k)$ |
| Binary search | $O(\log n)$ | $O(1)$ |
| BFS / DFS | $O(V + E)$ | $O(V)$ |
| Topological sort | $O(V + E)$ | $O(V)$ |
| Dijkstra (binary heap) | $O((V + E) \log V)$ | $O(V)$ |
| Bellman–Ford | $O(V \cdot E)$ | $O(V)$ |
| Floyd–Warshall | $O(V^3)$ | $O(V^2)$ |
| Kruskal | $O(E \log E)$ | $O(V)$ |

## When you're stuck

Work down this list:

1. **Brute force first.** What's the obvious solution, and its complexity? Where's the repeated work?
2. **Would sorting help?** Many problems become two pointers or greedy after a sort.
3. **Would a hash map remove a loop?** "Have I seen X?" in $O(1)$.
4. **Can I binary search the answer?** Is "answer ≥ x works" monotonic?
5. **Is it secretly a graph?** What are the nodes and edges?
6. **Can I define a DP state?** "What do I need to know about the past to decide the next step?"
7. **Simplify.** Solve it for a smaller or special case (sorted input, $k = 1$, a single row), then generalize.

```quiz
? A problem asks for the longest substring with at most two distinct characters. Which technique?
+ Sliding window with a frequency map
- Binary search
- Topological sort
> A contiguous window with a monotonic validity rule.

? Constraints say n ≤ 18 and you must consider every subset. Which complexity is acceptable?
- O(n!)
+ O(2^n · n)
- Only O(n log n)
> 2^18 · 18 is under 5 million operations.

? "Course B requires course A" appears in a problem. What should you think of first?
- Dijkstra
+ Topological sort on a directed graph
- Union-find
> Prerequisites are directed edges; an order is a topological sort.
```
