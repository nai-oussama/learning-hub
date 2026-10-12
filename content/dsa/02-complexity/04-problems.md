---
title: Problem Set: Complexity
minutes: 75
---

Each problem here has a slow obvious solution and a faster one. For every problem, write down the brute force and its complexity **first**, then find the improvement. The tests include large inputs, so slow solutions may take noticeably long.

:::easy Contains Duplicate
*Like LeetCode 217.*

Return `True` if any value appears at least twice in `nums`, and `False` if every element is distinct. Aim for better than $O(n^2)$.

```playground Contains Duplicate
def contains_duplicate(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 1], True),
    ([1, 2, 3, 4], False),
    ([1, 1, 1, 3, 3, 4, 3, 2, 4, 2], True),
    ([], False),
    ([7], False),
    (list(range(200_000)), False),
]
for nums, want in tests:
    got = contains_duplicate(list(nums))
    label = nums if len(nums) < 20 else f"[{len(nums)} numbers]"
    print("✅" if got == want else "❌", f"contains_duplicate({label}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Two options better than comparing every pair: remember every value you've seen in a set, or sort and compare neighbours.
:::

:::solution
Keep a set of values seen so far; the first value already in the set is a duplicate. **Time** $O(n)$ average, **space** $O(n)$. In C, without a built-in hash set, sort first and compare neighbours: $O(n \log n)$ time, $O(1)$ extra space.

:::code
```python
def contains_duplicate(nums):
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

static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

bool contains_duplicate(int *nums, int n) {
    qsort(nums, n, sizeof(int), cmp_int);
    for (int i = 0; i + 1 < n; i++)
        if (nums[i] == nums[i + 1]) return true;
    return false;
}
```
```cpp
#include <unordered_set>
#include <vector>
using namespace std;

bool containsDuplicate(const vector<int>& nums) {
    unordered_set<int> seen;
    for (int x : nums)
        if (!seen.insert(x).second) return true;
    return false;
}
```
```java
import java.util.*;

class Solution {
    static boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums)
            if (!seen.add(x)) return true;
        return false;
    }
}
```
```javascript
function containsDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}
```
:::
:::
:::

:::easy Missing Number
*Like LeetCode 268.*

`nums` contains `n` distinct numbers taken from `0, 1, 2, …, n`, so exactly one number in that range is missing. Return it, in $O(n)$ time and $O(1)$ extra space.

**Example:** `[3, 0, 1]` → `2` (n = 3, the range is 0..3)

```playground Missing Number
def missing_number(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([3, 0, 1], 2),
    ([0, 1], 2),
    ([9, 6, 4, 2, 3, 5, 7, 0, 1], 8),
    ([1], 0),
    ([0], 1),
]
for nums, want in tests:
    got = missing_number(list(nums))
    print("✅" if got == want else "❌", f"missing_number({nums}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
You know what the numbers 0..n add up to: $\frac{n(n+1)}{2}$. Compare that with the actual sum.
:::

:::solution
The expected sum of `0..n` is $\frac{n(n+1)}{2}$; subtract the actual sum and what's left is the missing number. **Time** $O(n)$, **space** $O(1)$.

In C, C++ and Java, the sum can overflow for large `n`, so use a 64-bit type, or use the **XOR trick**: XOR all indexes `0..n` with all values; every number that appears in both cancels out ($a \oplus a = 0$), leaving the missing one. The C version shows it.

:::code
```python
def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)
```
```c
int missing_number(const int *nums, int n) {
    int x = n;                       /* start with n, then XOR in every index and value */
    for (int i = 0; i < n; i++) x ^= i ^ nums[i];
    return x;
}
```
```cpp
#include <vector>
using namespace std;

int missingNumber(const vector<int>& nums) {
    long long n = nums.size();
    long long sum = 0;
    for (int x : nums) sum += x;
    return n * (n + 1) / 2 - sum;
}
```
```java
class Solution {
    static int missingNumber(int[] nums) {
        long n = nums.length, sum = 0;
        for (int x : nums) sum += x;
        return (int) (n * (n + 1) / 2 - sum);
    }
}
```
```javascript
function missingNumber(nums) {
  const n = nums.length;
  return (n * (n + 1)) / 2 - nums.reduce((a, b) => a + b, 0);
}
```
:::
:::
:::

:::medium Maximum Subarray
*Like LeetCode 53.*

Find the contiguous subarray (at least one element) with the largest sum, and return that sum.

**Example:** `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` → `6`, from `[4, -1, 2, 1]`

**Constraints:** $1 \le n \le 10^5$. An $O(n^2)$ solution that tries every start and end is too slow for the last test.

```playground Maximum Subarray
def max_subarray(nums):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(1)
big = [random.randint(-100, 100) for _ in range(100_000)]
def slow(a):   # reference answer for the big test, O(n) via a different method (prefix sums)
    best, low, run = a[0], 0, 0
    for x in a:
        run += x
        best = max(best, run - low)
        low = min(low, run)
    return best
tests = [
    ([-2, 1, -3, 4, -1, 2, 1, -5, 4], 6),
    ([1], 1),
    ([5, 4, -1, 7, 8], 23),
    ([-3, -1, -2], -1),
    (big, slow(big)),
]
for nums, want in tests:
    got = max_subarray(list(nums))
    label = nums if len(nums) < 20 else f"[{len(nums)} numbers]"
    print("✅" if got == want else "❌", f"max_subarray({label}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Walk left to right and keep the best sum of a subarray that **ends at the current position**. When is it better to start fresh at the current element instead of extending the previous subarray?
:::

:::solution
**Kadane's algorithm.** Let `current` be the best sum of a subarray ending here. At each element, either extend the previous subarray (`current + x`) or start a new one at `x`, whichever is bigger. Track the best `current` ever seen. If the running sum ever goes negative, it can only hurt what comes next, so starting fresh is better. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def max_subarray(nums):
    best = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best
```
```c
int max_subarray(const int *nums, int n) {
    int best = nums[0], current = nums[0];
    for (int i = 1; i < n; i++) {
        current = current + nums[i] > nums[i] ? current + nums[i] : nums[i];
        if (current > best) best = current;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

int maxSubArray(const vector<int>& nums) {
    int best = nums[0], current = nums[0];
    for (size_t i = 1; i < nums.size(); i++) {
        current = max(nums[i], current + nums[i]);
        best = max(best, current);
    }
    return best;
}
```
```java
class Solution {
    static int maxSubArray(int[] nums) {
        int best = nums[0], current = nums[0];
        for (int i = 1; i < nums.length; i++) {
            current = Math.max(nums[i], current + nums[i]);
            best = Math.max(best, current);
        }
        return best;
    }
}
```
```javascript
function maxSubArray(nums) {
  let best = nums[0], current = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}
```
:::
:::
:::

:::medium Fast Power
*Like LeetCode 50.*

Compute $x^n$ for a float `x` and an integer `n` (which may be negative or zero) **without** using the built-in power operator, in $O(\log n)$ multiplications.

**Examples:** `my_pow(2.0, 10)` → `1024.0`, `my_pow(2.0, -2)` → `0.25`

```playground Fast Power
def my_pow(x, n):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    (2.0, 10, 1024.0),
    (2.1, 3, 9.261),
    (2.0, -2, 0.25),
    (5.0, 0, 1.0),
    (1.0000001, 2**31 - 1, 1.0000001 ** (2**31 - 1)),
    (-2.0, 3, -8.0),
]
for x, n, want in tests:
    got = my_pow(x, n)
    ok = got is not None and abs(got - want) <= 1e-6 * max(1.0, abs(want))
    print("✅" if ok else "❌", f"my_pow({x}, {n}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
$x^{10} = (x^5)^2$ and $x^5 = x \cdot (x^2)^2$. Squaring halves the exponent at each step. Look at the bits of `n`: process them from lowest to highest.
:::

:::solution
**Binary exponentiation.** While the exponent is positive: if its lowest bit is 1, multiply the result by the current `x`; then square `x` and halve the exponent. Each step halves the exponent: **time** $O(\log n)$. For negative `n`, compute $(1/x)^{-n}$.

In C, C++ and Java, negating the smallest `int` ($-2^{31}$) overflows, so copy `n` into a 64-bit integer first.

:::code
```python
def my_pow(x, n):
    if n < 0:
        x, n = 1 / x, -n
    result = 1.0
    while n > 0:
        if n & 1:
            result *= x
        x *= x
        n >>= 1
    return result
```
```c
double my_pow(double x, int n) {
    long long e = n;                 /* 64-bit, so -(-2^31) doesn't overflow */
    if (e < 0) { x = 1 / x; e = -e; }
    double result = 1.0;
    while (e > 0) {
        if (e & 1) result *= x;
        x *= x;
        e >>= 1;
    }
    return result;
}
```
```cpp
double myPow(double x, int n) {
    long long e = n;
    if (e < 0) { x = 1 / x; e = -e; }
    double result = 1.0;
    while (e > 0) {
        if (e & 1) result *= x;
        x *= x;
        e >>= 1;
    }
    return result;
}
```
```java
class Solution {
    static double myPow(double x, int n) {
        long e = n;
        if (e < 0) { x = 1 / x; e = -e; }
        double result = 1.0;
        while (e > 0) {
            if ((e & 1) == 1) result *= x;
            x *= x;
            e >>= 1;
        }
        return result;
    }
}
```
```javascript
function myPow(x, n) {
  if (n < 0) { x = 1 / x; n = -n; }
  let result = 1;
  while (n > 0) {
    if (n % 2 === 1) result *= x;   // n can exceed 32 bits, so avoid the bitwise & here
    x *= x;
    n = Math.floor(n / 2);
  }
  return result;
}
```
:::
:::
:::

:::hard Count Inversions
*A classic. LeetCode 493 (Reverse Pairs) is a harder variant of the same idea.*

An **inversion** is a pair of indexes `i < j` with `nums[i] > nums[j]`. Count them. It measures how far a list is from sorted. Your solution must run in $O(n \log n)$; the double loop from the previous lesson is far too slow for $n = 100{,}000$.

**Example:** `[2, 4, 1, 3, 5]` → `3`: the pairs (2, 1), (4, 1) and (4, 3).

```playground Count Inversions
def count_inversions(nums):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(7)
big = random.sample(range(1_000_000), 100_000)
def reference(a):  # O(n log n) with a Fenwick tree, a structure you'll meet later
    ranks = {v: i + 1 for i, v in enumerate(sorted(set(a)))}
    tree, inv = [0] * (len(ranks) + 1), 0
    for seen, v in enumerate(a):
        i, le = ranks[v], 0
        while i > 0:
            le += tree[i]; i -= i & -i
        inv += seen - le
        i = ranks[v]
        while i < len(tree):
            tree[i] += 1; i += i & -i
    return inv
tests = [
    ([2, 4, 1, 3, 5], 3),
    ([5, 4, 3, 2, 1], 10),
    ([1, 2, 3], 0),
    ([], 0),
    ([3, 3, 1], 2),
    (list(range(2000, 0, -1)), 2000 * 1999 // 2),
    (big, reference(big)),
]
for nums, want in tests:
    got = count_inversions(list(nums))
    label = nums if len(nums) < 20 else f"[{len(nums)} numbers]"
    print("✅" if got == want else "❌", f"count_inversions({label}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Use **merge sort**: split the list in half, count inversions in each half recursively, then count the pairs that cross the middle while merging. When you take an element from the **right** half during the merge, how many elements still waiting in the left half are bigger than it?
:::

:::solution
Sort with merge sort and count as you merge. Both halves are sorted. When the next smallest element comes from the right half, every element **remaining** in the left half is larger than it and sits before it in the original list: that's `len(left) - i` inversions at once. Equal elements are taken from the left first, so they aren't counted.

Merge sort does $O(n)$ work per level across $\log n$ levels: **time** $O(n \log n)$, **space** $O(n)$. Use a 64-bit counter: $n = 10^5$ can give about $5 \times 10^9$ inversions, more than a 32-bit `int` holds. You'll study merge sort fully in module 8.

:::code
```python
def count_inversions(nums):
    def sort(a):
        if len(a) <= 1:
            return a, 0
        mid = len(a) // 2
        left, inv_l = sort(a[:mid])
        right, inv_r = sort(a[mid:])
        merged, i, j, inv = [], 0, 0, inv_l + inv_r
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                merged.append(left[i]); i += 1
            else:
                merged.append(right[j]); j += 1
                inv += len(left) - i          # every remaining left element is bigger
        merged += left[i:] + right[j:]
        return merged, inv
    return sort(nums)[1]
```
```c
#include <stdlib.h>
#include <string.h>

static long long sort_count(int *a, int *tmp, int lo, int hi) {   /* sorts a[lo..hi) */
    if (hi - lo <= 1) return 0;
    int mid = lo + (hi - lo) / 2;
    long long inv = sort_count(a, tmp, lo, mid) + sort_count(a, tmp, mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { tmp[k++] = a[j++]; inv += mid - i; }
    }
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    memcpy(a + lo, tmp + lo, (hi - lo) * sizeof(int));
    return inv;
}

long long count_inversions(int *nums, int n) {   /* note: sorts nums */
    if (n <= 1) return 0;
    int *tmp = malloc(n * sizeof(int));
    long long inv = sort_count(nums, tmp, 0, n);
    free(tmp);
    return inv;
}
```
```cpp
#include <vector>
using namespace std;

long long sortCount(vector<int>& a, vector<int>& tmp, int lo, int hi) {
    if (hi - lo <= 1) return 0;
    int mid = lo + (hi - lo) / 2;
    long long inv = sortCount(a, tmp, lo, mid) + sortCount(a, tmp, mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { tmp[k++] = a[j++]; inv += mid - i; }
    }
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    for (int t = lo; t < hi; t++) a[t] = tmp[t];
    return inv;
}

long long countInversions(vector<int> nums) {
    vector<int> tmp(nums.size());
    return sortCount(nums, tmp, 0, nums.size());
}
```
```java
class Solution {
    static long countInversions(int[] nums) {
        int[] a = nums.clone(), tmp = new int[a.length];
        return sortCount(a, tmp, 0, a.length);
    }

    static long sortCount(int[] a, int[] tmp, int lo, int hi) {
        if (hi - lo <= 1) return 0;
        int mid = lo + (hi - lo) / 2;
        long inv = sortCount(a, tmp, lo, mid) + sortCount(a, tmp, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) {
            if (a[i] <= a[j]) tmp[k++] = a[i++];
            else { tmp[k++] = a[j++]; inv += mid - i; }
        }
        while (i < mid) tmp[k++] = a[i++];
        while (j < hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo);
        return inv;
    }
}
```
```javascript
function countInversions(nums) {
  const a = [...nums], tmp = new Array(a.length);
  function sortCount(lo, hi) {
    if (hi - lo <= 1) return 0;
    const mid = (lo + hi) >> 1;
    let inv = sortCount(lo, mid) + sortCount(mid, hi);
    let i = lo, j = mid, k = lo;
    while (i < mid && j < hi) {
      if (a[i] <= a[j]) tmp[k++] = a[i++];
      else { tmp[k++] = a[j++]; inv += mid - i; }
    }
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    for (let t = lo; t < hi; t++) a[t] = tmp[t];
    return inv;
  }
  return sortCount(0, a.length);
}
```
:::
:::
:::
