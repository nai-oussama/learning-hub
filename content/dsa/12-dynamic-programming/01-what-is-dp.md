---
title: What Dynamic Programming Is
minutes: 35
---

**Dynamic programming (DP)** solves a problem by combining answers to smaller versions of the same problem, computing each smaller answer **only once**. You've already done it: memoized Fibonacci in module 3 is DP. This module turns that trick into a method you can apply to problems that look nothing like Fibonacci.

## When DP applies

Two signs, both needed:

1. **Optimal substructure:** the best answer can be built from the best answers to subproblems. (The cheapest way to reach step 10 extends the cheapest way to reach step 9 or step 8.)
2. **Overlapping subproblems:** the same subproblems come up again and again. (Without overlap, plain divide and conquer is enough, like merge sort.)

Problems that say **"how many ways…"**, **"minimum/maximum…"**, **"is it possible…"**, especially over sequences, grids or capacities, are very often DP.

## The five-step recipe

1. **State:** what does `dp[i]` (or `dp[i][j]`) mean, in words? This is the crucial step.
2. **Recurrence:** how does `dp[i]` follow from smaller states?
3. **Base cases:** the smallest states, answered directly.
4. **Order:** compute states so every dependency is ready first.
5. **Answer:** which state holds the final result?

## Example: climbing stairs

You climb a staircase of `n` steps, taking 1 or 2 steps at a time. How many distinct ways are there to reach the top?

1. **State:** `ways[i]` = number of ways to stand on step `i`.
2. **Recurrence:** the last move onto step `i` came from step `i - 1` or `i - 2`, so `ways[i] = ways[i - 1] + ways[i - 2]`.
3. **Base cases:** `ways[0] = 1` (standing at the bottom: one way, doing nothing), `ways[1] = 1`.
4. **Order:** increasing `i`.
5. **Answer:** `ways[n]`.

## Top-down vs bottom-up

**Top-down (memoization):** write the recursion directly and cache results. Natural to write; only computes the states actually needed.

**Bottom-up (tabulation):** fill a table in dependency order with loops. No recursion limits, often faster, and makes space savings easier to see.

:::code
```python
from functools import cache

@cache
def ways_top_down(i):
    if i <= 1:
        return 1
    return ways_top_down(i - 1) + ways_top_down(i - 2)

def ways_bottom_up(n):
    ways = [0] * (n + 1)
    ways[0] = 1
    if n >= 1:
        ways[1] = 1
    for i in range(2, n + 1):
        ways[i] = ways[i - 1] + ways[i - 2]
    return ways[n]

def ways_two_variables(n):           # only the last two states are ever needed
    a, b = 1, 1                      # ways[i-2], ways[i-1]
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b

print(ways_top_down(10), ways_bottom_up(10), ways_two_variables(10))   # 89 89 89
```
```c
#include <stdio.h>

long long ways(int n) {
    long long a = 1, b = 1;          /* ways[i-2], ways[i-1] */
    for (int i = 2; i <= n; i++) {
        long long c = a + b;
        a = b;
        b = c;
    }
    return b;
}

int main(void) {
    printf("%lld %lld\n", ways(10), ways(50));   /* 89 20365011074 */
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

long long waysBottomUp(int n) {
    vector<long long> ways(n + 1, 0);
    ways[0] = 1;
    if (n >= 1) ways[1] = 1;
    for (int i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];
    return ways[n];
}

int main() { cout << waysBottomUp(10) << " " << waysBottomUp(50) << "\n"; }   // 89 20365011074
```
```java
import java.util.*;

public class Main {
    static Map<Integer, Long> memo = new HashMap<>();

    static long waysTopDown(int i) {                 // memoized recursion
        if (i <= 1) return 1;
        if (memo.containsKey(i)) return memo.get(i);
        long result = waysTopDown(i - 1) + waysTopDown(i - 2);
        memo.put(i, result);
        return result;
    }

    public static void main(String[] args) {
        System.out.println(waysTopDown(10) + " " + waysTopDown(50));   // 89 20365011074
    }
}
```
```javascript
function ways(n) {
  let a = 1, b = 1;   // ways[i-2], ways[i-1]
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];
  return b;
}

console.log(ways(10), ways(50));   // 89 20365011074
```
:::

All three versions are $O(n)$ time. The table version uses $O(n)$ space, and the two-variable version $O(1)$, because each state depends only on the two before it.

## A harder example: minimum cost path

Each step `i` has a cost `cost[i]` that you pay when you land on it. You start before step 0 and want to get past the last step, moving 1 or 2 steps at a time, as cheaply as possible.

- **State:** `best[i]` = the cheapest total cost to land on step `i`.
- **Recurrence:** `best[i] = cost[i] + min(best[i - 1], best[i - 2])`.

```playground Watching a DP table fill
cost = [10, 15, 20, 5, 25, 10]
n = len(cost)
best = [0] * n
best[0], best[1] = cost[0], cost[1]          # you can start on step 0 or step 1
for i in range(2, n):
    best[i] = cost[i] + min(best[i - 1], best[i - 2])
    print(f"best[{i}] = {cost[i]} + min({best[i - 1]}, {best[i - 2]}) = {best[i]}")
print("answer:", min(best[-1], best[-2]))     # leave from either of the last two steps
```

## The hard part is the state

Once the state is right, the recurrence usually writes itself. When you're stuck, ask: "**What do I need to know about the past to make the next decision?**" That information is your state. The rest of this module practises finding it for sequences, grids, strings and capacities.

```quiz
? Which two properties make a problem suitable for DP?
+ Optimal substructure and overlapping subproblems
- Sorted input and a small alphabet
- Recursion and a hash map
> Without overlap, there's nothing to reuse; without substructure, there's nothing to combine.

? What's the first step of the DP recipe?
- Write the loops
+ Define precisely what each state means
- Choose top-down or bottom-up
> Everything else follows from the state's meaning.

? Why can climbing stairs use O(1) space?
- Because n is small
+ Each state depends only on the two previous states
- Because it's top-down
> Keep just the last two values instead of the whole table.
```
