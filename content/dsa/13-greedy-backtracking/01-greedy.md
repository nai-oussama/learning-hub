---
title: Greedy Algorithms
minutes: 30
---

A **greedy** algorithm builds a solution step by step, always making the choice that looks best **right now**, and never reconsidering. When it works, it's usually the simplest and fastest solution possible. The catch: it often **doesn't** work, so the real skill is knowing when it does.

## A greedy win: interval scheduling

You have meetings with start and end times and one room. What's the **maximum number** of non-overlapping meetings?

Tempting greedy choices that fail: the shortest meeting first, or the earliest **start** first. The one that works: **always pick the meeting that ends earliest**, then the next one that starts after it ends, and so on.

:::code
```python
def max_meetings(meetings):
    count, last_end = 0, float("-inf")
    for start, end in sorted(meetings, key=lambda m: m[1]):   # earliest end first
        if start >= last_end:
            count += 1
            last_end = end
    return count

print(max_meetings([(1, 4), (3, 5), (0, 6), (5, 7), (3, 9), (5, 9), (6, 10), (8, 11), (8, 12), (2, 14), (12, 16)]))   # 4
```
```c
#include <stdio.h>
#include <stdlib.h>

typedef struct { int start, end; } Meeting;

static int by_end(const void *a, const void *b) {
    const Meeting *x = a, *y = b;
    return (x->end > y->end) - (x->end < y->end);
}

int max_meetings(Meeting *m, int n) {
    qsort(m, n, sizeof(Meeting), by_end);
    int count = 0, last_end = -2147483647;
    for (int i = 0; i < n; i++)
        if (m[i].start >= last_end) { count++; last_end = m[i].end; }
    return count;
}

int main(void) {
    Meeting m[] = {{1, 4}, {3, 5}, {0, 6}, {5, 7}, {3, 9}, {5, 9}, {6, 10}, {8, 11}, {8, 12}, {2, 14}, {12, 16}};
    printf("%d\n", max_meetings(m, 11));   /* 4 */
    return 0;
}
```
```cpp
#include <algorithm>
#include <climits>
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int maxMeetings(vector<pair<int, int>> m) {
    sort(m.begin(), m.end(), [](auto& a, auto& b) { return a.second < b.second; });
    int count = 0, lastEnd = INT_MIN;
    for (auto [s, e] : m)
        if (s >= lastEnd) { count++; lastEnd = e; }
    return count;
}

int main() {
    cout << maxMeetings({{1, 4}, {3, 5}, {0, 6}, {5, 7}, {3, 9}, {5, 9}, {6, 10}, {8, 11}, {8, 12}, {2, 14}, {12, 16}}) << "\n";   // 4
}
```
```java
import java.util.*;

public class Main {
    static int maxMeetings(int[][] m) {
        Arrays.sort(m, Comparator.comparingInt(a -> a[1]));
        int count = 0;
        long lastEnd = Long.MIN_VALUE;
        for (int[] x : m)
            if (x[0] >= lastEnd) { count++; lastEnd = x[1]; }
        return count;
    }

    public static void main(String[] args) {
        int[][] m = {{1, 4}, {3, 5}, {0, 6}, {5, 7}, {3, 9}, {5, 9}, {6, 10}, {8, 11}, {8, 12}, {2, 14}, {12, 16}};
        System.out.println(maxMeetings(m));   // 4
    }
}
```
```javascript
function maxMeetings(meetings) {
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of [...meetings].sort((a, b) => a[1] - b[1])) {
    if (s >= lastEnd) { count++; lastEnd = e; }
  }
  return count;
}

console.log(maxMeetings([[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11], [8, 12], [2, 14], [12, 16]]));   // 4
```
:::

## How to know a greedy choice is right: exchange arguments

**Claim:** some optimal schedule starts with the meeting that ends earliest.

**Proof:** take any optimal schedule. Swap its first meeting for the earliest-ending one. That one ends no later, so it can't clash with anything after it: the schedule is still valid and just as large. So choosing it first loses nothing. Repeat the argument for the rest.

That's an **exchange argument**: show you can swap any optimal solution's choice for the greedy one without making things worse. If you can't find such an argument, be suspicious, and test against brute force.

## A greedy failure

Coin change with coins `[1, 3, 4]` and amount 6: greedy takes 4, then 1, then 1 (three coins), but 3 + 3 uses two. The greedy choice "biggest coin first" has no valid exchange argument here, which is why coin change needs dynamic programming.

```playground Test a greedy idea against brute force
from itertools import combinations
import random

def greedy_max_meetings(meetings):
    count, last_end = 0, float("-inf")
    for s, e in sorted(meetings, key=lambda m: m[1]):
        if s >= last_end:
            count, last_end = count + 1, e
    return count

def shortest_first(meetings):                 # a plausible-sounding but wrong greedy
    chosen = []
    for s, e in sorted(meetings, key=lambda m: m[1] - m[0]):
        if all(e <= cs or s >= ce for cs, ce in chosen):
            chosen.append((s, e))
    return len(chosen)

def brute(meetings):
    for k in range(len(meetings), 0, -1):
        for combo in combinations(sorted(meetings), k):
            if all(combo[i][1] <= combo[i + 1][0] for i in range(k - 1)):
                return k
    return 0

random.seed(1)
wrong = 0
for _ in range(300):
    ms = [(s, s + random.randint(1, 6)) for s in (random.randint(0, 12) for _ in range(6))]
    assert greedy_max_meetings(ms) == brute(ms)
    if shortest_first(ms) != brute(ms):
        wrong += 1
print("earliest end: correct on all 300 random tests")
print("shortest first: wrong on", wrong, "of 300")
```

## Classic greedy problems

| Problem | Greedy choice |
|---|---|
| Interval scheduling | Earliest end time |
| Minimum rooms for all meetings | Sort by start; reuse the room that frees earliest (a min-heap of end times) |
| Jump game: can you reach the end? | Track the farthest reachable index |
| Gas station | If the tank goes negative, restart after this station |
| Huffman coding | Repeatedly merge the two least frequent symbols |
| Minimum spanning tree (Kruskal, Prim) | Cheapest safe edge |
| Dijkstra | Closest unfinished node |

Many greedy solutions start with a **sort**, so $O(n \log n)$ is typical.

```quiz
? For maximum non-overlapping intervals, which greedy choice is correct?
- Shortest interval first
- Earliest start first
+ Earliest end first
> Finishing earliest leaves the most room for everything after.

? What's an exchange argument?
+ Showing any optimal solution can swap in the greedy choice without getting worse
- Trying all exchanges of two elements
- A proof that greedy is always optimal
> It's how you justify that the greedy choice is safe.

? What's a quick way to gain confidence in a greedy idea?
- Run it once on the example
+ Compare it with a brute-force solution on many small random inputs
- Make sure it's fast
> Random testing against brute force catches wrong greedy ideas quickly.
```
