---
title: Binary Search
minutes: 35
---

Binary search finds a value in a sorted array of a million elements in 20 steps. It's simple to describe and notoriously easy to get wrong: off-by-one errors and infinite loops are classic. This lesson gives you one template you can trust, and then shows the real superpower: **binary search on the answer**.

## The idea

Keep a range `[lo, hi]` that must contain the target if it exists. Look at the middle. If it's too small, the target can only be to the right; if too big, to the left. Each step halves the range: $O(\log n)$.

## A template you can trust

The most useful form isn't "find `x`", it's "**find the first index where a condition becomes true**". If the condition is false, false, …, false, true, true, … over the array (we say it's **monotonic**), binary search finds the boundary:

:::code
```python
def first_true(lo, hi, condition):
    """Smallest i in [lo, hi) with condition(i) true, or hi if there's none."""
    while lo < hi:
        mid = (lo + hi) // 2
        if condition(mid):
            hi = mid            # mid might be the answer; keep it
        else:
            lo = mid + 1        # mid is not; discard it
    return lo

def lower_bound(a, x):          # first index with a[i] >= x
    return first_true(0, len(a), lambda i: a[i] >= x)

a = [1, 3, 3, 5, 8, 13]
print(lower_bound(a, 3), lower_bound(a, 4), lower_bound(a, 99))   # 1 3 6
i = lower_bound(a, 5)
print(i < len(a) and a[i] == 5)                                   # True: 5 is present
```
```c
#include <stdio.h>

/* First index i in [0, n) with a[i] >= x, or n if there's none. */
int lower_bound(const int *a, int n, int x) {
    int lo = 0, hi = n;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= x) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

int main(void) {
    int a[] = {1, 3, 3, 5, 8, 13};
    printf("%d %d %d\n", lower_bound(a, 6, 3), lower_bound(a, 6, 4), lower_bound(a, 6, 99));   /* 1 3 6 */
    return 0;
}
```
```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {1, 3, 3, 5, 8, 13};
    // The standard library already has the template:
    auto lb = lower_bound(a.begin(), a.end(), 3) - a.begin();   // first >= 3
    auto ub = upper_bound(a.begin(), a.end(), 3) - a.begin();   // first > 3
    cout << lb << " " << ub << " " << (ub - lb) << "\n";        // 1 3 2: two copies of 3
    cout << binary_search(a.begin(), a.end(), 5) << "\n";       // 1
}
```
```java
import java.util.*;

public class Main {
    static int lowerBound(int[] a, int x) {   // first index with a[i] >= x
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] >= x) hi = mid;
            else lo = mid + 1;
        }
        return lo;
    }

    public static void main(String[] args) {
        int[] a = {1, 3, 3, 5, 8, 13};
        System.out.println(lowerBound(a, 3) + " " + lowerBound(a, 4) + " " + lowerBound(a, 99));   // 1 3 6
        // Arrays.binarySearch returns SOME matching index, or (-(insertion point) - 1) if absent:
        System.out.println(Arrays.binarySearch(a, 4));   // -4
    }
}
```
```javascript
// JavaScript has no built-in binary search.
function lowerBound(a, x) {
  let lo = 0, hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] >= x) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

const a = [1, 3, 3, 5, 8, 13];
console.log(lowerBound(a, 3), lowerBound(a, 4), lowerBound(a, 99));   // 1 3 6
```
:::

**Why it always terminates:** with `lo < hi`, `mid` is strictly less than `hi`, so `hi = mid` shrinks the range, and `lo = mid + 1` shrinks it too. **Why it's correct:** the invariant is "everything before `lo` is false and everything from `hi` onwards is true". When `lo == hi`, that's the boundary.

Python has these built in too: `bisect.bisect_left(a, x)` is `lower_bound`, and `bisect.bisect_right(a, x)` is `upper_bound`.

## Binary search on the answer

Here's the superpower. Many optimization problems ask for the **smallest value that works**: the minimum speed, the least capacity, the shortest time. If "value `v` works" implies "every larger value also works", that's a monotonic condition, so you can binary search over **possible answers** even though there's no array at all.

**Example:** you have packages with weights `w` to ship **in order** within `d` days. What's the smallest ship capacity that makes it?

- Checking a given capacity is easy: load greedily, starting a new day when the next package doesn't fit, and count the days. $O(n)$.
- If capacity `c` works, any bigger capacity also works. Monotonic!
- The answer lies between `max(w)` (must fit the heaviest package) and `sum(w)` (everything in one day).

```playground Binary search on the answer
def days_needed(weights, capacity):
    days, load = 1, 0
    for w in weights:
        if load + w > capacity:
            days, load = days + 1, 0
        load += w
    return days

def min_capacity(weights, d):
    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = (lo + hi) // 2
        if days_needed(weights, mid) <= d:   # mid works: try smaller
            hi = mid
        else:
            lo = mid + 1
    return lo

print(min_capacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5))   # 15
print(min_capacity([3, 2, 2, 4, 1, 4], 3))                # 6
```

Total cost: $O(n \log S)$ where $S$ is the range of answers. This module's problems include two more: Koko eating bananas, and splitting an array to minimize the largest sum.

## Checklist for any binary search

- [ ] What exactly is the monotonic condition? Write it as a function.
- [ ] What are `lo` and `hi`? Is the answer guaranteed to be inside `[lo, hi]`?
- [ ] Does the loop always shrink the range? (`hi = mid` with `lo < hi`, or `lo = mid + 1`.)
- [ ] Could `lo + hi` overflow in your language? Use `lo + (hi - lo) / 2`.
- [ ] What should happen if no element satisfies the condition?

```quiz
? Binary search requires the condition to be…
- Random
+ Monotonic: false, …, false, true, …, true
- True for exactly one index
> The boundary between false and true is what binary search finds.

? In the first_true template, why does `condition(mid)` lead to `hi = mid` and not `hi = mid - 1`?
+ mid itself might be the first true index
- To avoid overflow
- It doesn't matter
> Discarding mid could throw away the answer.

? "Find the minimum ship capacity to deliver within d days" is solved by…
- Sorting the weights
+ Binary searching over capacities, checking each one greedily
- Trying every capacity from 1 upward
> "Capacity works" is monotonic, so binary search the answer space.
```
