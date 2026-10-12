---
title: 1D Dynamic Programming
minutes: 35
---

In 1D DP, the state is a single index: a position in an array, an amount of money, a prefix of a string. Here are three classic patterns that cover a large share of interview DP.

## Pattern 1: take it or skip it (House Robber)

Houses in a row hold `money[i]`. You can't rob two **adjacent** houses. What's the most you can take?

- **State:** `best[i]` = the most from the first `i + 1` houses.
- **Decision at house `i`:** skip it (`best[i - 1]`) or rob it (`money[i] + best[i - 2]`).

:::code
```python
def rob(money):
    take, skip = 0, 0                 # best including / excluding the previous house
    for m in money:
        take, skip = skip + m, max(take, skip)
    return max(take, skip)

print(rob([2, 7, 9, 3, 1]), rob([1, 2, 3, 1]))   # 12 4
```
```c
#include <stdio.h>

int rob(const int *money, int n) {
    int take = 0, skip = 0;
    for (int i = 0; i < n; i++) {
        int new_take = skip + money[i];
        skip = take > skip ? take : skip;
        take = new_take;
    }
    return take > skip ? take : skip;
}

int main(void) {
    int a[] = {2, 7, 9, 3, 1}, b[] = {1, 2, 3, 1};
    printf("%d %d\n", rob(a, 5), rob(b, 4));   /* 12 4 */
    return 0;
}
```
```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int rob(const vector<int>& money) {
    int take = 0, skip = 0;
    for (int m : money) {
        int newTake = skip + m;
        skip = max(take, skip);
        take = newTake;
    }
    return max(take, skip);
}

int main() { cout << rob({2, 7, 9, 3, 1}) << " " << rob({1, 2, 3, 1}) << "\n"; }   // 12 4
```
```java
public class Main {
    static int rob(int[] money) {
        int take = 0, skip = 0;
        for (int m : money) {
            int newTake = skip + m;
            skip = Math.max(take, skip);
            take = newTake;
        }
        return Math.max(take, skip);
    }

    public static void main(String[] args) {
        System.out.println(rob(new int[]{2, 7, 9, 3, 1}) + " " + rob(new int[]{1, 2, 3, 1}));   // 12 4
    }
}
```
```javascript
function rob(money) {
  let take = 0, skip = 0;
  for (const m of money) [take, skip] = [skip + m, Math.max(take, skip)];
  return Math.max(take, skip);
}

console.log(rob([2, 7, 9, 3, 1]), rob([1, 2, 3, 1]));   // 12 4
```
:::

The two variables carry exactly the information the next decision needs: the best total if the previous house was robbed, and if it wasn't.

## Pattern 2: the best way to make an amount (Coin Change)

Given coin denominations and an `amount`, what's the **fewest** coins that add up to it (with unlimited coins of each kind)?

Greedy (always take the largest coin) fails: with coins `[1, 3, 4]` and amount 6, greedy takes 4 + 1 + 1 (three coins), but 3 + 3 is two.

- **State:** `fewest[a]` = the fewest coins making amount `a`.
- **Recurrence:** the last coin used is some `c`, so `fewest[a] = 1 + min(fewest[a - c])` over coins `c ≤ a`.
- **Base:** `fewest[0] = 0`. Unreachable amounts stay at infinity.

```playground Coin change bottom-up
def coin_change(coins, amount):
    INF = float("inf")
    fewest = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and fewest[a - c] + 1 < fewest[a]:
                fewest[a] = fewest[a - c] + 1
    return fewest[amount] if fewest[amount] != INF else -1

print(coin_change([1, 3, 4], 6))     # 2: 3 + 3
print(coin_change([2], 3))           # -1: impossible
print(coin_change([1, 5, 10, 25], 63))   # 6: 25 + 25 + 10 + 1 + 1 + 1
```

$O(\text{amount} \times \text{coins})$ time, $O(\text{amount})$ space. Counting the **number of ways** to make the amount is the same table with `+` instead of `min`; be careful with loop order there (see the next lesson's knapsack section).

## Pattern 3: the best sequence ending here (Longest Increasing Subsequence)

Find the length of the longest **strictly increasing subsequence** (not necessarily contiguous). For `[10, 9, 2, 5, 3, 7, 101, 18]` it's 4: for example `2, 3, 7, 18`.

- **State:** `lis[i]` = the length of the longest increasing subsequence **ending at index `i`**.
- **Recurrence:** `lis[i] = 1 + max(lis[j])` over `j < i` with `nums[j] < nums[i]` (or 1 if there's none).
- **Answer:** the maximum over **all** `i`, since the subsequence can end anywhere.

```playground Longest increasing subsequence
def lis_quadratic(nums):              # O(n^2)
    if not nums:
        return 0
    lis = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                lis[i] = max(lis[i], lis[j] + 1)
    return max(lis)

import bisect
def lis_fast(nums):                   # O(n log n): tails[k] = smallest tail of an increasing run of length k+1
    tails = []
    for x in nums:
        k = bisect.bisect_left(tails, x)
        if k == len(tails):
            tails.append(x)
        else:
            tails[k] = x
    return len(tails)

nums = [10, 9, 2, 5, 3, 7, 101, 18]
print(lis_quadratic(nums), lis_fast(nums))   # 4 4
```

"Ending at index `i`" is one of the most useful state ideas in DP: it pins down exactly where the last piece is, which makes the recurrence easy. You saw it already in Kadane's algorithm (module 2), which is DP too.

:::tip Recognize the shape
- Each element is either **taken or skipped** with a constraint → House Robber style.
- Build an **amount or length** from pieces → Coin Change style (an "unbounded knapsack").
- The best **subsequence or subarray ending here** → LIS / Kadane style.
:::

```quiz
? Why does greedy fail for coin change with coins [1, 3, 4] and amount 6?
+ Taking 4 first forces 4 + 1 + 1 (3 coins), but 3 + 3 uses 2
- Greedy can't use the coin 1
- Greedy always fails for coin change
> Greedy works for some coin systems (like real currencies) but not in general.

? In LIS, why is the answer max(lis) rather than lis[n−1]?
- lis[n−1] is always 1
+ The longest subsequence can end at any index, not necessarily the last
- It isn't; they're always equal
> The state is "ending at i", so take the best over all endings.

? What's the state in the House Robber two-variable solution?
+ The best total with and without robbing the previous house
- The index of the richest house
- The number of houses robbed
> That's exactly what the next decision depends on.
```
