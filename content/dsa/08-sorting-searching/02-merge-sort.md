---
title: Merge Sort
minutes: 30
---

Merge sort is the cleanest example of divide and conquer, and it's guaranteed $O(n \log n)$ on every input. It's stable, it sorts linked lists beautifully, and it's the basis of the sorts used by Python and Java for objects.

## The algorithm

1. **Divide** the array into two halves.
2. **Conquer:** sort each half recursively. (An array of 0 or 1 elements is already sorted.)
3. **Combine:** merge the two sorted halves with two pointers.

```text
[38, 27, 43, 3, 9, 82, 10]
[38, 27, 43] [3, 9, 82, 10]                  split
[38] [27, 43]   [3, 9] [82, 10]              split
     [27, 43]   [3, 9] [10, 82]              merge pairs
[27, 38, 43]    [3, 9, 10, 82]               merge
[3, 9, 10, 27, 38, 43, 82]                   merge
```

:::code
```python
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:          # <= keeps equal elements in order: stable
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))   # [3, 9, 10, 27, 38, 43, 82]
```
```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static void sort_range(int *a, int *tmp, int lo, int hi) {   /* sorts a[lo..hi) */
    if (hi - lo <= 1) return;
    int mid = lo + (hi - lo) / 2;
    sort_range(a, tmp, lo, mid);
    sort_range(a, tmp, mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    memcpy(a + lo, tmp + lo, (hi - lo) * sizeof(int));
}

void merge_sort(int *a, int n) {
    int *tmp = malloc(n * sizeof(int));   /* one buffer, reused by every merge */
    sort_range(a, tmp, 0, n);
    free(tmp);
}

int main(void) {
    int a[] = {38, 27, 43, 3, 9, 82, 10};
    merge_sort(a, 7);
    for (int i = 0; i < 7; i++) printf("%d ", a[i]);   /* 3 9 10 27 38 43 82 */
    printf("\n");
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

void sortRange(vector<int>& a, vector<int>& tmp, int lo, int hi) {
    if (hi - lo <= 1) return;
    int mid = lo + (hi - lo) / 2;
    sortRange(a, tmp, lo, mid);
    sortRange(a, tmp, mid, hi);
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
    while (i < mid) tmp[k++] = a[i++];
    while (j < hi) tmp[k++] = a[j++];
    for (int t = lo; t < hi; t++) a[t] = tmp[t];
}

int main() {
    vector<int> a = {38, 27, 43, 3, 9, 82, 10}, tmp(a.size());
    sortRange(a, tmp, 0, a.size());
    for (int x : a) cout << x << " ";   // 3 9 10 27 38 43 82
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    static void sortRange(int[] a, int[] tmp, int lo, int hi) {
        if (hi - lo <= 1) return;
        int mid = lo + (hi - lo) / 2;
        sortRange(a, tmp, lo, mid);
        sortRange(a, tmp, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
        while (i < mid) tmp[k++] = a[i++];
        while (j < hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo);
    }

    public static void main(String[] args) {
        int[] a = {38, 27, 43, 3, 9, 82, 10};
        sortRange(a, new int[a.length], 0, a.length);
        System.out.println(Arrays.toString(a));   // [3, 9, 10, 27, 38, 43, 82]
    }
}
```
```javascript
function mergeSort(a) {
  if (a.length <= 1) return a;
  const mid = a.length >> 1;
  const left = mergeSort(a.slice(0, mid)), right = mergeSort(a.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  return out.concat(left.slice(i), right.slice(j));
}

console.log(mergeSort([38, 27, 43, 3, 9, 82, 10]).join(" "));   // 3 9 10 27 38 43 82
```
:::

## Why O(n log n)?

Draw the recursion tree. Each level splits every piece in half, so there are $\log_2 n$ levels. At every level, the merges together touch each of the $n$ elements once: $O(n)$ per level. Total: $O(n \log n)$, in the best, average **and** worst case.

The cost: merging needs an extra buffer of size $n$, so merge sort uses $O(n)$ extra space (the C, C++ and Java versions allocate it once and reuse it).

## Merge sort beyond arrays

- **Linked lists:** merging re-links nodes, so no extra buffer is needed. Merge sort is the standard way to sort a linked list in $O(n \log n)$.
- **Counting inversions:** count pairs that cross the middle during the merge (module 2's hard problem).
- **External sorting:** data too big for memory is sorted in chunks that fit, written to disk, then merged. Databases do exactly this.

## Timsort: merge sort in the real world

Python's `sorted`, Java's `Arrays.sort` for objects, and the sort in V8 (Chrome, Node.js) use **Timsort**: a merge sort that finds already-sorted "runs" in the data and uses insertion sort on short pieces. On real data, which is often partly sorted, it's dramatically faster than textbook merge sort, while keeping the $O(n \log n)$ worst case and stability.

```quiz
? What's merge sort's worst-case time?
+ O(n log n)
- O(n²)
- O(n)
> Every input takes log n levels of O(n) merging.

? Why is merge sort stable?
+ When elements are equal, the merge takes from the left half first
- It never compares equal elements
- It sorts in place
> Using <= rather than < when merging preserves original order.

? What's the main drawback of merge sort on arrays?
- It's unstable
+ It needs O(n) extra memory for merging
- It's O(n²) on sorted input
> In-place merging is possible but complicated and slow.
```
