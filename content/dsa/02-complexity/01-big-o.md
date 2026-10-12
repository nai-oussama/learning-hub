---
title: Big O Notation
minutes: 30
---

Two programs can give the same answer while one finishes instantly and the other runs for days. **Big O notation** is how we describe that difference without running anything: it tells you how the work grows as the input grows.

## Counting steps, not seconds

Seconds depend on your computer, your language and what else is running. Instead, we count **basic steps** (a comparison, an addition, an array access) as a function of the input size $n$.

```playground Count the steps
def count_steps_linear(n):
    steps = 0
    for i in range(n):
        steps += 1
    return steps

def count_steps_quadratic(n):
    steps = 0
    for i in range(n):
        for j in range(n):
            steps += 1
    return steps

print(f"{'n':>6} {'linear':>10} {'quadratic':>12}")
for n in [10, 100, 1000, 3000]:
    print(f"{n:>6} {count_steps_linear(n):>10} {count_steps_quadratic(n):>12}")
```

Multiply $n$ by 10 and the linear count grows 10×, while the quadratic one grows 100×. That growth rate, not the exact count, is what Big O captures.

## The definition, informally

We say an algorithm is $O(f(n))$ if, for large enough $n$, its number of steps is at most some constant times $f(n)$. In practice, two rules get you almost everywhere:

1. **Drop constants.** $3n + 5$ steps is $O(n)$. $n/2$ is still $O(n)$.
2. **Keep only the dominant term.** $n^2 + 100n + 7$ is $O(n^2)$, because for large $n$ the $n^2$ term dwarfs the rest.

Why throw information away? Because for large inputs, growth wins. An $O(n)$ algorithm with a large constant will eventually beat an $O(n^2)$ one with a tiny constant.

## The complexity classes you'll meet

| Big O | Name | Example | n = 1,000,000 |
|---|---|---|---|
| $O(1)$ | Constant | Read `a[i]`, push to a stack | 1 |
| $O(\log n)$ | Logarithmic | Binary search | 20 |
| $O(n)$ | Linear | Sum an array, find the max | $10^6$ |
| $O(n \log n)$ | Linearithmic | Merge sort, heap sort | $2 \times 10^7$ |
| $O(n^2)$ | Quadratic | Compare every pair | $10^{12}$ (too slow) |
| $O(2^n)$ | Exponential | Try every subset | astronomically slow |
| $O(n!)$ | Factorial | Try every ordering | even worse |

At around $10^8$ simple steps per second, $10^{12}$ steps is hours of computing. That's why choosing the right algorithm matters more than any amount of micro-optimization.

:::tip What is log n, intuitively?
$\log_2 n$ is "how many times can you halve $n$ before reaching 1". Halving 1,000,000 takes about 20 steps. Whenever an algorithm throws away half the remaining work at each step, think $O(\log n)$. In Big O we don't write the base, because logs of different bases differ only by a constant factor.
:::

## Best, worst and average case

The same algorithm can do different amounts of work on different inputs of the same size. Searching a list for a value:

- **Best case:** it's the first element. $O(1)$.
- **Worst case:** it's not there at all. $O(n)$.
- **Average case:** on average you check about half the list. $O(n)$.

Unless someone says otherwise, "the complexity" means the **worst case**. It's a guarantee: your program will never be slower than this.

## Big O, Big Omega, Big Theta

You'll occasionally see two cousins of Big O:

- $O(f)$: grows **at most** like $f$ (an upper bound).
- $\Omega(f)$: grows **at least** like $f$ (a lower bound).
- $\Theta(f)$: grows **exactly** like $f$ (both bounds).

Linear search is $\Theta(n)$ in the worst case. Day to day, people say "Big O" and mean the tight bound. That's what this course does too.

## Same task, different growth

Here's checking whether a list has any duplicate, three ways:

:::code
```python
def has_duplicate_pairs(nums):          # O(n^2): compare every pair
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False

def has_duplicate_sorted(nums):         # O(n log n): sort, then compare neighbours
    s = sorted(nums)
    return any(s[i] == s[i + 1] for i in range(len(s) - 1))

def has_duplicate_set(nums):            # O(n): remember what we've seen
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
```
```c
#include <stdbool.h>
#include <stdlib.h>

bool has_duplicate_pairs(const int *nums, int n) {   /* O(n^2) */
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] == nums[j]) return true;
    return false;
}

static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

bool has_duplicate_sorted(int *nums, int n) {        /* O(n log n); sorts nums in place */
    qsort(nums, n, sizeof(int), cmp_int);
    for (int i = 0; i + 1 < n; i++)
        if (nums[i] == nums[i + 1]) return true;
    return false;
}
```
```cpp
#include <algorithm>
#include <unordered_set>
#include <vector>
using namespace std;

bool hasDuplicatePairs(const vector<int>& nums) {    // O(n^2)
    for (size_t i = 0; i < nums.size(); i++)
        for (size_t j = i + 1; j < nums.size(); j++)
            if (nums[i] == nums[j]) return true;
    return false;
}

bool hasDuplicateSorted(vector<int> nums) {          // O(n log n)
    sort(nums.begin(), nums.end());
    return adjacent_find(nums.begin(), nums.end()) != nums.end();
}

bool hasDuplicateSet(const vector<int>& nums) {      // O(n)
    unordered_set<int> seen;
    for (int x : nums)
        if (!seen.insert(x).second) return true;     // insert fails if x was already there
    return false;
}
```
```java
import java.util.*;

class Solution {
    static boolean hasDuplicatePairs(int[] nums) {   // O(n^2)
        for (int i = 0; i < nums.length; i++)
            for (int j = i + 1; j < nums.length; j++)
                if (nums[i] == nums[j]) return true;
        return false;
    }

    static boolean hasDuplicateSorted(int[] nums) {  // O(n log n)
        int[] s = nums.clone();
        Arrays.sort(s);
        for (int i = 0; i + 1 < s.length; i++)
            if (s[i] == s[i + 1]) return true;
        return false;
    }

    static boolean hasDuplicateSet(int[] nums) {     // O(n)
        Set<Integer> seen = new HashSet<>();
        for (int x : nums)
            if (!seen.add(x)) return true;           // add returns false if x was already there
        return false;
    }
}
```
```javascript
function hasDuplicatePairs(nums) {          // O(n^2)
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] === nums[j]) return true;
  return false;
}

function hasDuplicateSorted(nums) {         // O(n log n)
  const s = [...nums].sort((a, b) => a - b);
  return s.some((x, i) => i > 0 && x === s[i - 1]);
}

function hasDuplicateSet(nums) {            // O(n)
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}
```
:::

All three are correct. On a list of a million numbers, the first takes hours and the other two take a fraction of a second. (C has no built-in hash set, which is why it stops at the sorting version for now.)

:::exercise Rank them
Order these from fastest-growing to slowest-growing: $n^2$, $\log n$, $2^n$, $n \log n$, $1$, $n$, $n!$. Then, for each, think of one task from everyday programming that has that complexity.
:::

```quiz
? What is the Big O of an algorithm that takes 5n² + 3n + 20 steps?
- O(5n²)
+ O(n²)
- O(n² + n)
> Drop constants and lower-order terms.

? An algorithm halves the remaining input at every step. What's its complexity?
+ O(log n)
- O(n / 2)
- O(n)
> Repeated halving reaches 1 after about log₂ n steps.

? Unless stated otherwise, the complexity of an algorithm refers to…
- Its best case
+ Its worst case
- Its average running time in seconds
> The worst case is a guarantee.
```
