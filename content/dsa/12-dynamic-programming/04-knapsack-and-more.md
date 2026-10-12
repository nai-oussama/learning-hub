---
title: Knapsack and Other Classic Patterns
minutes: 35
---

The **knapsack** problem is the archetype of "choose items under a budget". Many problems that don't mention bags at all (subset sums, partitioning, target sums, scheduling) are knapsacks in disguise. This lesson also shows the space-saving trick that makes knapsacks fast, and two more advanced DP flavours to recognize.

## 0/1 knapsack

Items have weights `w[i]` and values `v[i]`. Your bag holds at most `W`. Each item is taken **at most once**. Maximize the total value.

- **State:** `best[i][c]` = the best value using the first `i` items with capacity `c`.
- **Recurrence:** skip item `i` (`best[i-1][c]`) or, if it fits, take it (`v[i] + best[i-1][c - w[i]]`).

Every row only reads the row above, so one 1D array suffices, **if you loop capacity downwards**. Looping down means `best[c - w]` still holds the previous row's value, so the item can't be used twice.

:::code
```python
def knapsack(weights, values, W):
    best = [0] * (W + 1)               # best[c] for the items processed so far
    for w, v in zip(weights, values):
        for c in range(W, w - 1, -1):  # downwards: each item used at most once
            best[c] = max(best[c], v + best[c - w])
    return best[W]

print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))   # 9: weights 3 + 4
```
```c
#include <stdio.h>
#include <string.h>

int knapsack(const int *w, const int *v, int n, int W) {
    int best[1001];                    /* capacity up to 1000 */
    memset(best, 0, sizeof best);
    for (int i = 0; i < n; i++)
        for (int c = W; c >= w[i]; c--)
            if (v[i] + best[c - w[i]] > best[c]) best[c] = v[i] + best[c - w[i]];
    return best[W];
}

int main(void) {
    int w[] = {1, 3, 4, 5}, v[] = {1, 4, 5, 7};
    printf("%d\n", knapsack(w, v, 4, 7));   /* 9 */
    return 0;
}
```
```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int knapsack(const vector<int>& w, const vector<int>& v, int W) {
    vector<int> best(W + 1, 0);
    for (size_t i = 0; i < w.size(); i++)
        for (int c = W; c >= w[i]; c--)
            best[c] = max(best[c], v[i] + best[c - w[i]]);
    return best[W];
}

int main() { cout << knapsack({1, 3, 4, 5}, {1, 4, 5, 7}, 7) << "\n"; }   // 9
```
```java
public class Main {
    static int knapsack(int[] w, int[] v, int W) {
        int[] best = new int[W + 1];
        for (int i = 0; i < w.length; i++)
            for (int c = W; c >= w[i]; c--)
                best[c] = Math.max(best[c], v[i] + best[c - w[i]]);
        return best[W];
    }

    public static void main(String[] args) {
        System.out.println(knapsack(new int[]{1, 3, 4, 5}, new int[]{1, 4, 5, 7}, 7));   // 9
    }
}
```
```javascript
function knapsack(w, v, W) {
  const best = new Array(W + 1).fill(0);
  for (let i = 0; i < w.length; i++)
    for (let c = W; c >= w[i]; c--) best[c] = Math.max(best[c], v[i] + best[c - w[i]]);
  return best[W];
}

console.log(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7));   // 9
```
:::

$O(n \cdot W)$ time, $O(W)$ space. Note that this is only fast when $W$ is reasonably small: it's "pseudo-polynomial". With huge capacities, knapsack is NP-hard.

## Unbounded knapsack: loop upwards

If each item can be used **any number of times** (like coins), loop capacity **upwards**: then `best[c - w]` may already include the same item, which is exactly what you want. That one change of direction is the whole difference between Coin Change and 0/1 knapsack.

## Knapsacks in disguise

```playground Can the array be split into two equal halves?
def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    reachable = [True] + [False] * target       # reachable[s]: some subset sums to s
    for x in nums:
        for s in range(target, x - 1, -1):      # 0/1: downwards
            reachable[s] = reachable[s] or reachable[s - x]
    return reachable[target]

print(can_partition([1, 5, 11, 5]))   # True: [1, 5, 5] and [11]
print(can_partition([1, 2, 3, 5]))    # False
```

**Subset sum**, **partition into equal halves**, **target sum with + and − signs** and **"last stone weight II"** are all 0/1 knapsacks over sums.

## Counting combinations vs permutations

When counting the **ways** to make an amount from coins, loop order decides what you count:

```playground Combinations vs ordered sequences
coins, amount = [1, 2, 5], 5

ways = [1] + [0] * amount               # coins outer: each multiset counted once
for c in coins:
    for a in range(c, amount + 1):
        ways[a] += ways[a - c]
print("combinations:", ways[amount])    # 4: 5, 2+2+1, 2+1+1+1, 1+1+1+1+1

seqs = [1] + [0] * amount               # amount outer: different orders counted separately
for a in range(1, amount + 1):
    for c in coins:
        if c <= a:
            seqs[a] += seqs[a - c]
print("ordered sequences:", seqs[amount])   # 9
```

## Two more flavours to recognize

**Interval DP:** the state is a range `[i, j]`, and the answer combines smaller ranges, filled by increasing length. Examples: the longest palindromic subsequence, the cheapest way to multiply a chain of matrices, bursting balloons.

**Bitmask DP:** when $n \le 20$, a set of items can be a bitmask, and `dp[mask]` is the best answer for that subset. Example: the travelling salesman problem in $O(2^n \cdot n^2)$ instead of $O(n!)$.

```playground Bitmask DP: shortest tour through every city
INF = float("inf")
dist = [
    [0, 10, 15, 20],
    [10, 0, 35, 25],
    [15, 35, 0, 30],
    [20, 25, 30, 0],
]
n = len(dist)
# best[mask][last]: shortest path starting at city 0, visiting exactly the cities in mask, ending at last
best = [[INF] * n for _ in range(1 << n)]
best[1][0] = 0
for mask in range(1 << n):
    for last in range(n):
        if best[mask][last] == INF:
            continue
        for nxt in range(n):
            if not mask & (1 << nxt):
                new = mask | (1 << nxt)
                best[new][nxt] = min(best[new][nxt], best[mask][last] + dist[last][nxt])
full = (1 << n) - 1
print(min(best[full][last] + dist[last][0] for last in range(n)))   # 80: 0 → 1 → 3 → 2 → 0
```

```quiz
? In a 1D 0/1 knapsack, why must the capacity loop go downwards?
+ So best[c − w] still holds the previous items' value, and the current item isn't reused
- Downward loops are faster
- To sort the items
> Looping upward would let an item be added again in the same pass: that's the unbounded version.

? Which problem is a 0/1 knapsack in disguise?
+ Can the array be split into two subsets with equal sums?
- Shortest path in a grid
- Reversing a linked list
> It asks whether some subset reaches the sum total/2.

? Bitmask DP is practical when…
- n is up to a million
+ n is small, around 20 or less, so 2^n states fit
- The input is sorted
> 2^20 is about a million subsets: manageable. 2^40 is not.
```
