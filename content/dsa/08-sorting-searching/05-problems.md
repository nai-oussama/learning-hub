---
title: Problem Set: Sorting & Searching
minutes: 150
---

The binary search problems here are where most people's off-by-one bugs live. For each one, write down the monotonic condition and the range `[lo, hi]` before coding.

:::easy Binary Search
*Like LeetCode 704.*

Given a sorted array of distinct integers and a target, return the target's index, or `-1` if it's not there. $O(\log n)$.

```playground Binary Search
def search(nums, target):
    # Write your solution here
    pass

# ---- tests ----
tests = [([-1, 0, 3, 5, 9, 12], 9, 4), ([-1, 0, 3, 5, 9, 12], 2, -1), ([5], 5, 0), ([5], -5, -1), ([1, 3], 3, 1), ([], 1, -1)]
for nums, target, want in tests:
    got = search(list(nums), target)
    print("✅" if got == want else "❌", f"search({nums}, {target}) = {got}, expected {want}")
big = list(range(0, 2_000_000, 2))
print("✅" if search(big, 1_999_998) == 999_999 and search(big, 7) == -1 else "❌", "a million elements")
```

- [ ] I solved it

:::hint
Use `lower_bound` (first index with `nums[i] >= target`), then check whether that index actually holds the target.
:::

:::solution
Find the first index whose value is at least the target; it's the answer only if it's in range and equal. **Time** $O(\log n)$, **space** $O(1)$.

:::code
```python
def search(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo if lo < len(nums) and nums[lo] == target else -1
```
```c
int search(const int *nums, int n, int target) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] >= target) hi = mid;
        else lo = mid + 1;
    }
    return (lo < n && nums[lo] == target) ? lo : -1;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

int search(const vector<int>& nums, int target) {
    auto it = lower_bound(nums.begin(), nums.end(), target);
    return (it != nums.end() && *it == target) ? int(it - nums.begin()) : -1;
}
```
```java
class Solution {
    static int search(int[] nums, int target) {
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] >= target) hi = mid;
            else lo = mid + 1;
        }
        return (lo < nums.length && nums[lo] == target) ? lo : -1;
    }
}
```
```javascript
function search(nums, target) {
  let lo = 0, hi = nums.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] >= target) hi = mid;
    else lo = mid + 1;
  }
  return lo < nums.length && nums[lo] === target ? lo : -1;
}
```
:::
:::
:::

:::easy Merge Sorted Array
*Like LeetCode 88.*

`a` has length `m + n`: its first `m` values are sorted and the last `n` are placeholders (zeros). `b` has `n` sorted values. Merge `b` into `a` **in place** so that `a` is fully sorted.

**Example:** `a = [1, 2, 3, 0, 0, 0], m = 3, b = [2, 5, 6]` → `a = [1, 2, 2, 3, 5, 6]`

```playground Merge Sorted Array
def merge(a, m, b, n):
    # Modify a in place. Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3, [1, 2, 2, 3, 5, 6]),
    ([1], 1, [], 0, [1]),
    ([0], 0, [1], 1, [1]),
    ([4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3, [1, 2, 3, 4, 5, 6]),
]
for a, m, b, n, want in tests:
    got = list(a)
    merge(got, m, list(b), n)
    print("✅" if got == want else "❌", f"merge({a}, {m}, {b}, {n}) -> {got}, expected {want}")
```

- [ ] I solved it

:::hint
Merging from the front would overwrite values you haven't read yet. Merge from the **back**: compare the largest remaining values of each array and write the bigger one into the last free slot.
:::

:::solution
Three pointers: `i` at the end of `a`'s real values, `j` at the end of `b`, `k` at the last slot. The free space at the back of `a` is never overtaken, so nothing is overwritten before it's read. **Time** $O(m + n)$, **space** $O(1)$.

:::code
```python
def merge(a, m, b, n):
    i, j, k = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and a[i] > b[j]:
            a[k] = a[i]; i -= 1
        else:
            a[k] = b[j]; j -= 1
        k -= 1
```
```c
void merge(int *a, int m, const int *b, int n) {
    int i = m - 1, j = n - 1, k = m + n - 1;
    while (j >= 0) a[k--] = (i >= 0 && a[i] > b[j]) ? a[i--] : b[j--];
}
```
```cpp
#include <vector>
using namespace std;

void merge(vector<int>& a, int m, const vector<int>& b, int n) {
    int i = m - 1, j = n - 1, k = m + n - 1;
    while (j >= 0) a[k--] = (i >= 0 && a[i] > b[j]) ? a[i--] : b[j--];
}
```
```java
class Solution {
    static void merge(int[] a, int m, int[] b, int n) {
        int i = m - 1, j = n - 1, k = m + n - 1;
        while (j >= 0) a[k--] = (i >= 0 && a[i] > b[j]) ? a[i--] : b[j--];
    }
}
```
```javascript
function merge(a, m, b, n) {
  let i = m - 1, j = n - 1, k = m + n - 1;
  while (j >= 0) a[k--] = i >= 0 && a[i] > b[j] ? a[i--] : b[j--];
}
```
:::
:::
:::

:::medium Sort Colors
*Like LeetCode 75.*

An array holds only `0`, `1` and `2` (red, white, blue). Sort it **in place** in one pass, without a library sort.

**Example:** `[2, 0, 2, 1, 1, 0]` → `[0, 0, 1, 1, 2, 2]`

```playground Sort Colors
def sort_colors(nums):
    # Modify nums in place. Write your solution here
    pass

# ---- tests ----
import random
random.seed(6)
tests = [[2, 0, 2, 1, 1, 0], [2, 0, 1], [0], [1, 1], [2, 2, 0, 0], [random.randint(0, 2) for _ in range(1000)]]
for nums in tests:
    got = list(nums)
    sort_colors(got)
    label = nums if len(nums) < 20 else f"[{len(nums)} colors]"
    print("✅" if got == sorted(nums) else "❌", f"sort_colors({label})")
```

- [ ] I solved it

:::hint
Three pointers (the "Dutch national flag" algorithm): everything before `low` is 0, everything after `high` is 2, and `mid` scans the unknown part in between. A 0 swaps to `low`, a 2 swaps to `high`, and a 1 stays.
:::

:::solution
Invariant: `[0, low)` holds 0s, `[low, mid)` holds 1s, `(high, end]` holds 2s, and `[mid, high]` is unprocessed. After swapping a 2 to `high`, **don't** advance `mid`: the value that came back hasn't been examined yet. **Time** $O(n)$ in one pass, **space** $O(1)$. This three-way partition is also how quicksort copes with many duplicates.

:::code
```python
def sort_colors(nums):
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1; mid += 1
        elif nums[mid] == 2:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1
        else:
            mid += 1
```
```c
void sort_colors(int *nums, int n) {
    int low = 0, mid = 0, high = n - 1;
    while (mid <= high) {
        if (nums[mid] == 0) { int t = nums[low]; nums[low++] = nums[mid]; nums[mid++] = t; }
        else if (nums[mid] == 2) { int t = nums[high]; nums[high--] = nums[mid]; nums[mid] = t; }
        else mid++;
    }
}
```
```cpp
#include <utility>
#include <vector>
using namespace std;

void sortColors(vector<int>& nums) {
    int low = 0, mid = 0, high = (int)nums.size() - 1;
    while (mid <= high) {
        if (nums[mid] == 0) swap(nums[low++], nums[mid++]);
        else if (nums[mid] == 2) swap(nums[mid], nums[high--]);
        else mid++;
    }
}
```
```java
class Solution {
    static void sortColors(int[] nums) {
        int low = 0, mid = 0, high = nums.length - 1;
        while (mid <= high) {
            if (nums[mid] == 0) { int t = nums[low]; nums[low++] = nums[mid]; nums[mid++] = t; }
            else if (nums[mid] == 2) { int t = nums[high]; nums[high--] = nums[mid]; nums[mid] = t; }
            else mid++;
        }
    }
}
```
```javascript
function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) { [nums[low], nums[mid]] = [nums[mid], nums[low]]; low++; mid++; }
    else if (nums[mid] === 2) { [nums[mid], nums[high]] = [nums[high], nums[mid]]; high--; }
    else mid++;
  }
}
```
:::
:::
:::

:::medium Search in Rotated Sorted Array
*Like LeetCode 33.*

A sorted array of distinct values was **rotated** at an unknown point (`[0, 1, 2, 4, 5, 6, 7]` might become `[4, 5, 6, 7, 0, 1, 2]`). Find the target's index, or `-1`, in $O(\log n)$.

```playground Search in Rotated Sorted Array
def search_rotated(nums, target):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([4, 5, 6, 7, 0, 1, 2], 0, 4),
    ([4, 5, 6, 7, 0, 1, 2], 3, -1),
    ([1], 0, -1),
    ([1], 1, 0),
    ([3, 1], 1, 1),
    ([5, 1, 3], 5, 0),
    ([6, 7, 8, 1, 2, 3, 4, 5], 8, 2),
]
for nums, target, want in tests:
    got = search_rotated(list(nums), target)
    print("✅" if got == want else "❌", f"search_rotated({nums}, {target}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Split at `mid`: at least one of the two halves, `[lo, mid]` or `[mid, hi]`, is **normally sorted**. Check which one, then check whether the target lies within that sorted half's range. If it does, search there; otherwise search the other half.
:::

:::solution
If `nums[lo] <= nums[mid]`, the left half is sorted, and the target is in it exactly when `nums[lo] <= target < nums[mid]`. Otherwise the right half is sorted, with the matching test. Each step discards half: **time** $O(\log n)$, **space** $O(1)$.

:::code
```python
def search_rotated(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:                       # left half is sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                                           # right half is sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
```
```c
int search_rotated(const int *nums, int n, int target) {
    int lo = 0, hi = n - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
```
```cpp
#include <vector>
using namespace std;

int searchRotated(const vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
```
```java
class Solution {
    static int searchRotated(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) return mid;
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        return -1;
    }
}
```
```javascript
function searchRotated(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}
```
:::
:::
:::

:::medium Koko Eating Bananas
*Like LeetCode 875.*

There are `piles` of bananas and `h` hours. Each hour Koko picks one pile and eats up to `k` bananas from it (if the pile has fewer, she finishes it and waits for the next hour). Return the **minimum** integer speed `k` that lets her finish everything within `h` hours.

**Example:** `piles = [3, 6, 7, 11], h = 8` → `4`

```playground Koko Eating Bananas
def min_eating_speed(piles, h):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([3, 6, 7, 11], 8, 4),
    ([30, 11, 23, 4, 20], 5, 30),
    ([30, 11, 23, 4, 20], 6, 23),
    ([1], 1, 1),
    ([1_000_000_000], 2, 500_000_000),
    ([312884470], 312884469, 2),
]
for piles, h, want in tests:
    got = min_eating_speed(list(piles), h)
    print("✅" if got == want else "❌", f"min_eating_speed({piles}, {h}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
If speed `k` is fast enough, every faster speed is too: binary search on the answer between 1 and `max(piles)`. At speed `k`, a pile of `p` takes `ceil(p / k)` hours.
:::

:::solution
Binary search for the first speed whose total hours fit in `h`. Computing hours is $O(n)$, and there are $\log(\max p)$ steps: **time** $O(n \log m)$ where $m$ is the largest pile. Compute `ceil(p / k)` with integers as `(p + k - 1) // k`, and total the hours in a 64-bit integer: the sum can exceed $2^{31}$.

:::code
```python
def min_eating_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        k = (lo + hi) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours <= h:
            hi = k
        else:
            lo = k + 1
    return lo
```
```c
int min_eating_speed(const int *piles, int n, int h) {
    int lo = 1, hi = 1;
    for (int i = 0; i < n; i++) if (piles[i] > hi) hi = piles[i];
    while (lo < hi) {
        int k = lo + (hi - lo) / 2;
        long long hours = 0;
        for (int i = 0; i < n; i++) hours += (piles[i] + (long long)k - 1) / k;
        if (hours <= h) hi = k;
        else lo = k + 1;
    }
    return lo;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

int minEatingSpeed(const vector<int>& piles, int h) {
    int lo = 1, hi = *max_element(piles.begin(), piles.end());
    while (lo < hi) {
        int k = lo + (hi - lo) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + (long long)k - 1) / k;
        if (hours <= h) hi = k;
        else lo = k + 1;
    }
    return lo;
}
```
```java
class Solution {
    static int minEatingSpeed(int[] piles, int h) {
        int lo = 1, hi = 1;
        for (int p : piles) hi = Math.max(hi, p);
        while (lo < hi) {
            int k = lo + (hi - lo) / 2;
            long hours = 0;
            for (int p : piles) hours += (p + (long) k - 1) / k;
            if (hours <= h) hi = k;
            else lo = k + 1;
        }
        return lo;
    }
}
```
```javascript
function minEatingSpeed(piles, h) {
  let lo = 1, hi = Math.max(...piles);
  while (lo < hi) {
    const k = Math.floor((lo + hi) / 2);
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / k);
    if (hours <= h) hi = k;
    else lo = k + 1;
  }
  return lo;
}
```
:::
:::
:::

:::hard Median of Two Sorted Arrays
*Like LeetCode 4.*

Given two sorted arrays `a` (length `m`) and `b` (length `n`), return the median of all their values combined, in $O(\log(\min(m, n)))$ time.

**Examples:** `[1, 3]` and `[2]` → `2.0`; `[1, 2]` and `[3, 4]` → `2.5`

```playground Median of Two Sorted Arrays
def find_median(a, b):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(12)
tests = [([1, 3], [2], 2.0), ([1, 2], [3, 4], 2.5), ([], [1], 1.0), ([2], [], 2.0), ([1, 2, 3], [4, 5, 6, 7], 4.0), ([1, 1], [1, 1], 1.0)]
for _ in range(50):
    a = sorted(random.randint(-100, 100) for _ in range(random.randint(0, 15)))
    b = sorted(random.randint(-100, 100) for _ in range(random.randint(1, 15)))
    c = sorted(a + b); n = len(c)
    tests.append((a, b, float(c[n // 2]) if n % 2 else (c[n // 2 - 1] + c[n // 2]) / 2))
passed = 0
for a, b, want in tests:
    got = find_median(list(a), list(b))
    if got == want: passed += 1
    elif len(tests) - passed < 5: print("❌", f"find_median({a}, {b}) = {got}, expected {want}")
print("✅" if passed == len(tests) else "❌", f"{passed}/{len(tests)} cases correct (including 50 random ones)")
```

- [ ] I solved it

:::hint
Binary search on **how many elements to take from the shorter array** into the "left half" of the combined order. If you take `i` from `a`, you must take `j = (m + n + 1) // 2 - i` from `b`. The split is correct when `a[i-1] <= b[j]` and `b[j-1] <= a[i]`; if `a[i-1]` is too big, take fewer from `a`, otherwise take more.
:::

:::solution
Search `i` over `0..m` in the shorter array `a`. Treat out-of-range neighbours as $-\infty$ and $+\infty$. When the partition is valid, the left half's largest value (and, for an even total, the right half's smallest) give the median. **Time** $O(\log \min(m, n))$, **space** $O(1)$. It's subtle, so walk through the examples by hand with `i` and `j`.

:::code
```python
def find_median(a, b):
    if len(a) > len(b):
        a, b = b, a                              # binary search the shorter array
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    INF = float("inf")
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        a_left = a[i - 1] if i > 0 else -INF
        a_right = a[i] if i < m else INF
        b_left = b[j - 1] if j > 0 else -INF
        b_right = b[j] if j < n else INF
        if a_left <= b_right and b_left <= a_right:
            if (m + n) % 2:
                return float(max(a_left, b_left))
            return (max(a_left, b_left) + min(a_right, b_right)) / 2
        if a_left > b_right:
            hi = i - 1                           # took too many from a
        else:
            lo = i + 1                           # took too few from a
```
```c
#include <limits.h>

double find_median(const int *a, int m, const int *b, int n) {
    if (m > n) return find_median(b, n, a, m);
    int half = (m + n + 1) / 2, lo = 0, hi = m;
    while (lo <= hi) {
        int i = lo + (hi - lo) / 2, j = half - i;
        long long al = i > 0 ? a[i - 1] : LLONG_MIN, ar = i < m ? a[i] : LLONG_MAX;
        long long bl = j > 0 ? b[j - 1] : LLONG_MIN, br = j < n ? b[j] : LLONG_MAX;
        if (al <= br && bl <= ar) {
            long long left = al > bl ? al : bl;
            if ((m + n) % 2) return (double)left;
            long long right = ar < br ? ar : br;
            return (left + right) / 2.0;
        }
        if (al > br) hi = i - 1;
        else lo = i + 1;
    }
    return 0.0;   /* unreachable for valid input */
}
```
```cpp
#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

double findMedianSortedArrays(const vector<int>& a, const vector<int>& b) {
    if (a.size() > b.size()) return findMedianSortedArrays(b, a);
    int m = a.size(), n = b.size(), half = (m + n + 1) / 2, lo = 0, hi = m;
    while (lo <= hi) {
        int i = lo + (hi - lo) / 2, j = half - i;
        long long al = i > 0 ? a[i - 1] : LLONG_MIN, ar = i < m ? a[i] : LLONG_MAX;
        long long bl = j > 0 ? b[j - 1] : LLONG_MIN, br = j < n ? b[j] : LLONG_MAX;
        if (al <= br && bl <= ar) {
            if ((m + n) % 2) return max(al, bl);
            return (max(al, bl) + min(ar, br)) / 2.0;
        }
        if (al > br) hi = i - 1;
        else lo = i + 1;
    }
    return 0.0;
}
```
```java
class Solution {
    static double findMedianSortedArrays(int[] a, int[] b) {
        if (a.length > b.length) return findMedianSortedArrays(b, a);
        int m = a.length, n = b.length, half = (m + n + 1) / 2, lo = 0, hi = m;
        while (lo <= hi) {
            int i = lo + (hi - lo) / 2, j = half - i;
            long al = i > 0 ? a[i - 1] : Long.MIN_VALUE, ar = i < m ? a[i] : Long.MAX_VALUE;
            long bl = j > 0 ? b[j - 1] : Long.MIN_VALUE, br = j < n ? b[j] : Long.MAX_VALUE;
            if (al <= br && bl <= ar) {
                if ((m + n) % 2 == 1) return Math.max(al, bl);
                return (Math.max(al, bl) + Math.min(ar, br)) / 2.0;
            }
            if (al > br) hi = i - 1;
            else lo = i + 1;
        }
        return 0.0;
    }
}
```
```javascript
function findMedianSortedArrays(a, b) {
  if (a.length > b.length) [a, b] = [b, a];
  const m = a.length, n = b.length, half = (m + n + 1) >> 1;
  let lo = 0, hi = m;
  while (lo <= hi) {
    const i = (lo + hi) >> 1, j = half - i;
    const al = i > 0 ? a[i - 1] : -Infinity, ar = i < m ? a[i] : Infinity;
    const bl = j > 0 ? b[j - 1] : -Infinity, br = j < n ? b[j] : Infinity;
    if (al <= br && bl <= ar) {
      if ((m + n) % 2) return Math.max(al, bl);
      return (Math.max(al, bl) + Math.min(ar, br)) / 2;
    }
    if (al > br) hi = i - 1;
    else lo = i + 1;
  }
  return 0;
}
```
:::
:::
:::

:::hard Split Array to Minimize the Largest Sum
*Like LeetCode 410.*

Split `nums` (non-negative integers) into `k` non-empty **contiguous** parts so that the **largest** part sum is as small as possible. Return that smallest possible largest sum.

**Example:** `nums = [7, 2, 5, 10, 8], k = 2` → `18` (`[7, 2, 5]` and `[10, 8]`)

```playground Split Array Largest Sum
def split_array(nums, k):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([7, 2, 5, 10, 8], 2, 18),
    ([1, 2, 3, 4, 5], 2, 9),
    ([1, 4, 4], 3, 4),
    ([10], 1, 10),
    ([2, 3, 1, 2, 4, 3], 5, 4),
    ([0, 0, 0], 2, 0),
]
import random
random.seed(10)
def brute(nums, k):   # O(n^2 k) dynamic programming, fine for small inputs
    n, INF = len(nums), float("inf")
    pre = [0]
    for x in nums: pre.append(pre[-1] + x)
    best = [[INF] * (k + 1) for _ in range(n + 1)]
    best[0][0] = 0
    for i in range(1, n + 1):
        for parts in range(1, k + 1):
            for j in range(parts - 1, i):
                best[i][parts] = min(best[i][parts], max(best[j][parts - 1], pre[i] - pre[j]))
    return best[n][k]
for _ in range(5):
    small = [random.randint(0, 50) for _ in range(40)]
    kk = random.randint(1, 8)
    tests.append((small, kk, brute(small, kk)))
for nums, k, want in tests:
    got = split_array(list(nums), k)
    label = nums if len(nums) < 20 else f"[{len(nums)} numbers]"
    print("✅" if got == want else "❌", f"split_array({label}, {k}) = {got}, expected {want}")
big = list(range(1, 100_001))
got = split_array(big, 50)
print("✅" if isinstance(got, int) and got >= sum(big) // 50 else "❌", f"100,000 numbers into 50 parts: {got}")
```

- [ ] I solved it

:::hint
Flip it around: given a limit `L`, can you split into **at most** `k` parts with every part sum ≤ `L`? Check greedily: keep adding to the current part until the next number would exceed `L`. A bigger `L` never needs more parts, so binary search `L` between `max(nums)` and `sum(nums)`.
:::

:::solution
This is the ship-capacity problem from the lesson in disguise. The greedy check counts how many parts a limit forces; binary search finds the smallest limit needing at most `k` parts (fewer parts can always be split further, since every part only needs to be non-empty). **Time** $O(n \log S)$ with $S$ = the sum, **space** $O(1)$. Use 64-bit sums.

:::code
```python
def split_array(nums, k):
    def parts_needed(limit):
        parts, current = 1, 0
        for x in nums:
            if current + x > limit:
                parts, current = parts + 1, 0
            current += x
        return parts

    lo, hi = max(nums), sum(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if parts_needed(mid) <= k:
            hi = mid
        else:
            lo = mid + 1
    return lo
```
```c
static int parts_needed(const int *nums, int n, long long limit) {
    int parts = 1;
    long long current = 0;
    for (int i = 0; i < n; i++) {
        if (current + nums[i] > limit) { parts++; current = 0; }
        current += nums[i];
    }
    return parts;
}

long long split_array(const int *nums, int n, int k) {
    long long lo = 0, hi = 0;
    for (int i = 0; i < n; i++) { if (nums[i] > lo) lo = nums[i]; hi += nums[i]; }
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (parts_needed(nums, n, mid) <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
```
```cpp
#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

long long splitArray(const vector<int>& nums, int k) {
    auto partsNeeded = [&](long long limit) {
        int parts = 1;
        long long current = 0;
        for (int x : nums) {
            if (current + x > limit) { parts++; current = 0; }
            current += x;
        }
        return parts;
    };
    long long lo = *max_element(nums.begin(), nums.end());
    long long hi = accumulate(nums.begin(), nums.end(), 0LL);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (partsNeeded(mid) <= k) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
```
```java
class Solution {
    static long splitArray(int[] nums, int k) {
        long lo = 0, hi = 0;
        for (int x : nums) { lo = Math.max(lo, x); hi += x; }
        while (lo < hi) {
            long mid = lo + (hi - lo) / 2;
            if (partsNeeded(nums, mid) <= k) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    static int partsNeeded(int[] nums, long limit) {
        int parts = 1;
        long current = 0;
        for (int x : nums) {
            if (current + x > limit) { parts++; current = 0; }
            current += x;
        }
        return parts;
    }
}
```
```javascript
function splitArray(nums, k) {
  const partsNeeded = (limit) => {
    let parts = 1, current = 0;
    for (const x of nums) {
      if (current + x > limit) { parts++; current = 0; }
      current += x;
    }
    return parts;
  };
  let lo = Math.max(...nums), hi = nums.reduce((a, b) => a + b, 0);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (partsNeeded(mid) <= k) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}
```
:::
:::
:::
