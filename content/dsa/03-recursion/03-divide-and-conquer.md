---
title: Divide and Conquer, and Memoization
minutes: 30
---

Two ideas make recursion fast. **Divide and conquer** splits a problem into independent halves. **Memoization** remembers answers so overlapping subproblems are solved only once.

## Divide and conquer

The recipe:

1. **Divide** the input into smaller parts (usually two halves).
2. **Conquer** each part recursively.
3. **Combine** the partial answers.

Finding the maximum by halves is a small example; merge sort (module 8) is the famous one.

:::code
```python
def max_of(nums, lo, hi):
    """Largest value in nums[lo..hi], by splitting in half."""
    if lo == hi:
        return nums[lo]
    mid = (lo + hi) // 2
    return max(max_of(nums, lo, mid), max_of(nums, mid + 1, hi))

print(max_of([3, 9, 2, 7, 5], 0, 4))   # 9
```
```c
#include <stdio.h>

int max_of(const int *nums, int lo, int hi) {
    if (lo == hi) return nums[lo];
    int mid = lo + (hi - lo) / 2;
    int a = max_of(nums, lo, mid), b = max_of(nums, mid + 1, hi);
    return a > b ? a : b;
}

int main(void) {
    int nums[] = {3, 9, 2, 7, 5};
    printf("%d\n", max_of(nums, 0, 4));   /* 9 */
    return 0;
}
```
```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int maxOf(const vector<int>& nums, int lo, int hi) {
    if (lo == hi) return nums[lo];
    int mid = lo + (hi - lo) / 2;
    return max(maxOf(nums, lo, mid), maxOf(nums, mid + 1, hi));
}

int main() {
    vector<int> nums = {3, 9, 2, 7, 5};
    cout << maxOf(nums, 0, 4) << "\n";   // 9
}
```
```java
public class Main {
    static int maxOf(int[] nums, int lo, int hi) {
        if (lo == hi) return nums[lo];
        int mid = lo + (hi - lo) / 2;
        return Math.max(maxOf(nums, lo, mid), maxOf(nums, mid + 1, hi));
    }

    public static void main(String[] args) {
        System.out.println(maxOf(new int[]{3, 9, 2, 7, 5}, 0, 4));   // 9
    }
}
```
```javascript
function maxOf(nums, lo, hi) {
  if (lo === hi) return nums[lo];
  const mid = Math.floor((lo + hi) / 2);
  return Math.max(maxOf(nums, lo, mid), maxOf(nums, mid + 1, hi));
}

console.log(maxOf([3, 9, 2, 7, 5], 0, 4));   // 9
```
:::

:::tip Why `lo + (hi - lo) / 2`?
In C, C++ and Java, `(lo + hi) / 2` can overflow when `lo` and `hi` are both large. `lo + (hi - lo) / 2` gives the same middle without ever exceeding `hi`. It's a habit worth having, and a famous bug: it lived in Java's own binary search for years.
:::

## Memoization: never solve the same subproblem twice

Naive Fibonacci recomputes the same values exponentially many times. The fix is to **cache** each result the first time it's computed:

:::code
```python
def fib(n, memo=None):
    if memo is None:
        memo = {}
    if n < 2:
        return n
    if n not in memo:
        memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]

print(fib(90))   # 2880067194370816120, instantly

# Python can also memoize for you:
from functools import cache

@cache
def fib2(n):
    return n if n < 2 else fib2(n - 1) + fib2(n - 2)
```
```c
#include <stdio.h>

long long memo[91];   /* globals start at 0; 0 means "not computed yet" (fib(0) is a base case) */

long long fib(int n) {
    if (n < 2) return n;
    if (memo[n] == 0) memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}

int main(void) {
    printf("%lld\n", fib(90));   /* 2880067194370816120 */
    return 0;
}
```
```cpp
#include <iostream>
#include <unordered_map>
using namespace std;

unordered_map<int, long long> memo;

long long fib(int n) {
    if (n < 2) return n;
    auto it = memo.find(n);
    if (it != memo.end()) return it->second;
    return memo[n] = fib(n - 1) + fib(n - 2);
}

int main() {
    cout << fib(90) << "\n";   // 2880067194370816120
}
```
```java
import java.util.*;

public class Main {
    static Map<Integer, Long> memo = new HashMap<>();

    static long fib(int n) {
        if (n < 2) return n;
        Long cached = memo.get(n);
        if (cached != null) return cached;
        long value = fib(n - 1) + fib(n - 2);
        memo.put(n, value);
        return value;
    }

    public static void main(String[] args) {
        System.out.println(fib(90));   // 2880067194370816120
    }
}
```
```javascript
const memo = new Map();

function fib(n) {
  if (n < 2) return BigInt(n);
  if (!memo.has(n)) memo.set(n, fib(n - 1) + fib(n - 2));
  return memo.get(n);
}

console.log(fib(90).toString());   // 2880067194370816120 (BigInt: plain numbers lose precision past 2^53)
```
:::

Now each `fib(k)` is computed once, and every later request is a lookup: $n$ subproblems × $O(1)$ work = $O(n)$ time, down from $O(2^n)$.

```playground Memoization in action
import time
from functools import cache

def fib_slow(n):
    return n if n < 2 else fib_slow(n - 1) + fib_slow(n - 2)

@cache
def fib_fast(n):
    return n if n < 2 else fib_fast(n - 1) + fib_fast(n - 2)

for f in (fib_slow, fib_fast):
    t = time.perf_counter()
    print(f.__name__, f(30), f"{time.perf_counter() - t:.4f}s")
print("fib_fast(300) =", fib_fast(300))
```

## When does memoization help?

Memoization only helps when subproblems **overlap**: the same call happens more than once. Compare:

- **Merge sort** splits into two **different** halves. No overlap, so caching gains nothing.
- **Fibonacci, counting paths in a grid, edit distance** reach the same subproblem by many routes. Caching turns exponential into polynomial.

Recursion + memoization is the first half of **dynamic programming**, which gets a whole module later. You've already learned the key move.

:::exercise Count grid paths
A robot starts in the top-left of an `r × c` grid and can only move right or down. Write `paths(r, c)` recursively: `paths(r, c) = paths(r - 1, c) + paths(r, c - 1)`, with 1 path when `r == 1` or `c == 1`. Time `paths(16, 16)` with and without memoization.
:::

```quiz
? What are the three steps of divide and conquer?
+ Divide, conquer recursively, combine
- Sort, search, return
- Memoize, iterate, return
> Split into parts, solve each part, then combine the results.

? When does memoization speed up a recursive function?
- Always
+ When the same subproblems are solved many times
- Only when the recursion is very deep
> Without overlapping subproblems, there's nothing to reuse.

? Why does the JavaScript version use BigInt?
- BigInt is faster
+ Regular JavaScript numbers lose integer precision above 2^53
- Map can't store numbers
> fib(90) is about 2.9 × 10^18, beyond the 9 × 10^15 limit for exact integers in a double.
```
