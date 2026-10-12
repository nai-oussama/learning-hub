---
title: Quicksort, Quickselect and Counting Sort
minutes: 35
---

Quicksort is usually the fastest comparison sort in practice: in place, cache-friendly, with a tiny inner loop. It also gives us **quickselect**, which finds the `k`th smallest element in $O(n)$ on average. And for the right kind of data, **counting sort** beats every comparison sort.

## Quicksort

1. Pick a **pivot** element.
2. **Partition:** rearrange so everything smaller than the pivot is on its left and everything larger is on its right. The pivot is now in its final position.
3. Recursively sort the left and right parts.

The **Lomuto partition** uses the read/write pointer pattern from module 4:

:::code
```python
import random

def quicksort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return a
    p = random.randint(lo, hi)              # random pivot: avoids the O(n^2) worst case on sorted input
    a[p], a[hi] = a[hi], a[p]
    pivot, store = a[hi], lo
    for i in range(lo, hi):                 # Lomuto partition
        if a[i] < pivot:
            a[i], a[store] = a[store], a[i]
            store += 1
    a[store], a[hi] = a[hi], a[store]       # pivot to its final place
    quicksort(a, lo, store - 1)
    quicksort(a, store + 1, hi)
    return a

print(quicksort([9, 4, 7, 1, 8, 2, 6]))   # [1, 2, 4, 6, 7, 8, 9]
```
```c
#include <stdio.h>
#include <stdlib.h>

static void swap(int *x, int *y) { int t = *x; *x = *y; *y = t; }

void quicksort(int *a, int lo, int hi) {   /* sorts a[lo..hi] inclusive */
    if (lo >= hi) return;
    swap(&a[lo + rand() % (hi - lo + 1)], &a[hi]);   /* random pivot */
    int pivot = a[hi], store = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) swap(&a[i], &a[store++]);
    swap(&a[store], &a[hi]);
    quicksort(a, lo, store - 1);
    quicksort(a, store + 1, hi);
}

int main(void) {
    int a[] = {9, 4, 7, 1, 8, 2, 6};
    quicksort(a, 0, 6);
    for (int i = 0; i < 7; i++) printf("%d ", a[i]);   /* 1 2 4 6 7 8 9 */
    printf("\n");
    return 0;
}
```
```cpp
#include <iostream>
#include <random>
#include <utility>
#include <vector>
using namespace std;

mt19937 rng(42);

void quicksort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    swap(a[uniform_int_distribution<int>(lo, hi)(rng)], a[hi]);
    int pivot = a[hi], store = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) swap(a[i], a[store++]);
    swap(a[store], a[hi]);
    quicksort(a, lo, store - 1);
    quicksort(a, store + 1, hi);
}

int main() {
    vector<int> a = {9, 4, 7, 1, 8, 2, 6};
    quicksort(a, 0, a.size() - 1);
    for (int x : a) cout << x << " ";   // 1 2 4 6 7 8 9
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    static final Random RNG = new Random(42);

    static void quicksort(int[] a, int lo, int hi) {
        if (lo >= hi) return;
        swap(a, lo + RNG.nextInt(hi - lo + 1), hi);
        int pivot = a[hi], store = lo;
        for (int i = lo; i < hi; i++)
            if (a[i] < pivot) swap(a, i, store++);
        swap(a, store, hi);
        quicksort(a, lo, store - 1);
        quicksort(a, store + 1, hi);
    }

    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }

    public static void main(String[] args) {
        int[] a = {9, 4, 7, 1, 8, 2, 6};
        quicksort(a, 0, a.length - 1);
        System.out.println(Arrays.toString(a));   // [1, 2, 4, 6, 7, 8, 9]
    }
}
```
```javascript
function quicksort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a;
  const p = lo + Math.floor(Math.random() * (hi - lo + 1));
  [a[p], a[hi]] = [a[hi], a[p]];
  const pivot = a[hi];
  let store = lo;
  for (let i = lo; i < hi; i++) {
    if (a[i] < pivot) { [a[i], a[store]] = [a[store], a[i]]; store++; }
  }
  [a[store], a[hi]] = [a[hi], a[store]];
  quicksort(a, lo, store - 1);
  quicksort(a, store + 1, hi);
  return a;
}

console.log(quicksort([9, 4, 7, 1, 8, 2, 6]).join(" "));   // 1 2 4 6 7 8 9
```
:::

**Complexity.** A good pivot splits the array roughly in half, giving $\log n$ levels of $O(n)$ partitioning: $O(n \log n)$. A terrible pivot (always the smallest) splits off one element at a time: $O(n^2)$. Always choosing the last element hits that worst case on already-sorted input, a very common real-world case. A **random** pivot makes the worst case astronomically unlikely, so the expected time is $O(n \log n)$.

:::warning Many duplicates
With Lomuto partitioning, an array of identical values still degrades to $O(n^2)$, because every element lands on one side. Production quicksorts use **three-way partitioning** (less than, equal to, greater than the pivot), which this module's Sort Colors problem teaches.
:::

## Quickselect: the k-th smallest in O(n)

Finding the median or the `k`th smallest doesn't need a full sort. Partition once: if the pivot lands at index `k`, you're done; otherwise recurse into **only one side**. The expected work is $n + n/2 + n/4 + \dots = O(n)$.

```playground Quickselect
import random

def kth_smallest(a, k):            # k is 0-based
    a = list(a)
    lo, hi = 0, len(a) - 1
    while True:
        p = random.randint(lo, hi)
        a[p], a[hi] = a[hi], a[p]
        pivot, store = a[hi], lo
        for i in range(lo, hi):
            if a[i] < pivot:
                a[i], a[store] = a[store], a[i]
                store += 1
        a[store], a[hi] = a[hi], a[store]
        if store == k:
            return a[store]
        if store < k:
            lo = store + 1          # the answer is on the right
        else:
            hi = store - 1          # the answer is on the left

nums = [7, 10, 4, 3, 20, 15]
print(kth_smallest(nums, 2))                 # 7: sorted is [3, 4, 7, 10, 15, 20]
print(kth_smallest(nums, len(nums) // 2))    # 10
```

C++ has this built in as `std::nth_element`.

## Can we beat O(n log n)?

Any sort that only **compares** elements needs at least about $n \log_2 n$ comparisons in the worst case: there are $n!$ possible orderings, each comparison has two outcomes, and $\log_2(n!) \approx n \log_2 n$. So merge sort, heap sort and quicksort are optimal **comparison** sorts.

But if keys are small integers, you don't have to compare at all. **Counting sort** counts how many times each value occurs, then writes them back in order: $O(n + k)$ for values in `0..k-1`.

```playground Counting sort
def counting_sort(a, max_value):
    counts = [0] * (max_value + 1)
    for x in a:
        counts[x] += 1
    out = []
    for value, c in enumerate(counts):
        out.extend([value] * c)
    return out

grades = [88, 92, 75, 88, 100, 63, 92, 88]
print(counting_sort(grades, 100))   # [63, 75, 88, 88, 88, 92, 92, 100]
```

**Radix sort** extends this to large integers or fixed-length strings by sorting one digit at a time with a stable counting sort.

## Built-in sorts: what's actually used

| Language | Call | Algorithm | Stable? |
|---|---|---|---|
| Python | `sorted(a)`, `a.sort(key=…)` | Timsort (Powersort since 3.11) | Yes |
| C | `qsort(a, n, size, cmp)` | Implementation-defined | No guarantee |
| C++ | `sort(b, e)` / `stable_sort(b, e)` | Introsort (quicksort + heapsort + insertion sort) / merge sort | No / Yes |
| Java | `Arrays.sort(int[])` / `Arrays.sort(Object[])`, `list.sort(…)` | Dual-pivot quicksort / Timsort | No / Yes |
| JavaScript | `a.sort((x, y) => x - y)` | Timsort in V8 | Yes (required since ES2019) |

```quiz
? Why does quicksort pick a random pivot?
+ To make the O(n²) worst case extremely unlikely, even on sorted input
- Because random numbers are faster to compare
- To make the sort stable
> A fixed choice like "last element" degrades on already-sorted data.

? What's the expected running time of quickselect?
- O(n log n)
+ O(n)
- O(log n)
> It recurses into only one side: n + n/2 + n/4 + … ≈ 2n.

? When can counting sort beat O(n log n)?
+ When keys are integers in a small range
- Always
- Only for strings
> It doesn't compare elements, so the comparison lower bound doesn't apply.
```
