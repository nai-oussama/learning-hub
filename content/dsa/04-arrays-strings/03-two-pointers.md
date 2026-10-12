---
title: The Two Pointers Pattern
minutes: 30
---

Many array problems that look like they need two nested loops ($O(n^2)$) can be solved in one pass with **two indexes** that move through the array in a coordinated way. It's one of the most useful patterns in this course.

## Variation 1: pointers from both ends

Put one pointer at the start and one at the end, and move them toward each other. This works well on **sorted** arrays and symmetric problems.

**Pair with a target sum in a sorted array:** if the two ends add up to too little, the left value is too small for *any* partner, so move left forward. If they add up to too much, move right backward.

:::code
```python
def pair_sum_sorted(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        s = nums[lo] + nums[hi]
        if s == target:
            return lo, hi
        if s < target:
            lo += 1          # need a bigger sum
        else:
            hi -= 1          # need a smaller sum
    return None

print(pair_sum_sorted([1, 3, 4, 6, 8, 11], 10))   # (2, 3): 4 + 6
```
```c
#include <stdio.h>

/* Writes the pair's indexes to *i and *j and returns 1, or returns 0 if there's no pair. */
int pair_sum_sorted(const int *nums, int n, int target, int *i, int *j) {
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int s = nums[lo] + nums[hi];
        if (s == target) { *i = lo; *j = hi; return 1; }
        if (s < target) lo++;
        else hi--;
    }
    return 0;
}

int main(void) {
    int nums[] = {1, 3, 4, 6, 8, 11}, i, j;
    if (pair_sum_sorted(nums, 6, 10, &i, &j)) printf("%d %d\n", i, j);   /* 2 3 */
    return 0;
}
```
```cpp
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

pair<int, int> pairSumSorted(const vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int s = nums[lo] + nums[hi];
        if (s == target) return {lo, hi};
        if (s < target) lo++;
        else hi--;
    }
    return {-1, -1};
}

int main() {
    auto [i, j] = pairSumSorted({1, 3, 4, 6, 8, 11}, 10);
    cout << i << " " << j << "\n";   // 2 3
}
```
```java
public class Main {
    static int[] pairSumSorted(int[] nums, int target) {
        int lo = 0, hi = nums.length - 1;
        while (lo < hi) {
            int s = nums[lo] + nums[hi];
            if (s == target) return new int[]{lo, hi};
            if (s < target) lo++;
            else hi--;
        }
        return null;
    }

    public static void main(String[] args) {
        int[] r = pairSumSorted(new int[]{1, 3, 4, 6, 8, 11}, 10);
        System.out.println(r[0] + " " + r[1]);   // 2 3
    }
}
```
```javascript
function pairSumSorted(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const s = nums[lo] + nums[hi];
    if (s === target) return [lo, hi];
    if (s < target) lo++;
    else hi--;
  }
  return null;
}

console.log(pairSumSorted([1, 3, 4, 6, 8, 11], 10));   // [ 2, 3 ]
```
:::

**Why is it correct?** When `nums[lo] + nums[hi] < target`, `nums[lo]` plus *anything* at or before `hi` is also too small, because the array is sorted. So `nums[lo]` can never be part of the answer, and discarding it is safe. Every step discards one candidate, so the loop runs at most $n$ times: $O(n)$ instead of $O(n^2)$.

Other "both ends" problems: reversing an array in place, checking palindromes, Container With Most Water, Trapping Rain Water.

## Variation 2: slow and fast pointers in the same direction

One pointer (`write`) marks where the next "kept" element goes; the other (`read`) scans every element. This rewrites an array **in place** with $O(1)$ extra space.

:::code
```python
def remove_duplicates_sorted(nums):
    """Keep one copy of each value in a sorted list; return the new length."""
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write

a = [1, 1, 2, 3, 3, 3, 4]
k = remove_duplicates_sorted(a)
print(a[:k])   # [1, 2, 3, 4]
```
```c
#include <stdio.h>

int remove_duplicates_sorted(int *nums, int n) {
    if (n == 0) return 0;
    int write = 1;
    for (int read = 1; read < n; read++)
        if (nums[read] != nums[write - 1]) nums[write++] = nums[read];
    return write;
}

int main(void) {
    int a[] = {1, 1, 2, 3, 3, 3, 4};
    int k = remove_duplicates_sorted(a, 7);
    for (int i = 0; i < k; i++) printf("%d ", a[i]);   /* 1 2 3 4 */
    printf("\n");
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

int removeDuplicatesSorted(vector<int>& nums) {
    if (nums.empty()) return 0;
    int write = 1;
    for (size_t read = 1; read < nums.size(); read++)
        if (nums[read] != nums[write - 1]) nums[write++] = nums[read];
    return write;
}

int main() {
    vector<int> a = {1, 1, 2, 3, 3, 3, 4};
    int k = removeDuplicatesSorted(a);
    for (int i = 0; i < k; i++) cout << a[i] << " ";   // 1 2 3 4
    cout << "\n";
}
```
```java
public class Main {
    static int removeDuplicatesSorted(int[] nums) {
        if (nums.length == 0) return 0;
        int write = 1;
        for (int read = 1; read < nums.length; read++)
            if (nums[read] != nums[write - 1]) nums[write++] = nums[read];
        return write;
    }

    public static void main(String[] args) {
        int[] a = {1, 1, 2, 3, 3, 3, 4};
        int k = removeDuplicatesSorted(a);
        for (int i = 0; i < k; i++) System.out.print(a[i] + " ");   // 1 2 3 4
        System.out.println();
    }
}
```
```javascript
function removeDuplicatesSorted(nums) {
  if (nums.length === 0) return 0;
  let write = 1;
  for (let read = 1; read < nums.length; read++)
    if (nums[read] !== nums[write - 1]) nums[write++] = nums[read];
  return write;
}

const a = [1, 1, 2, 3, 3, 3, 4];
console.log(a.slice(0, removeDuplicatesSorted(a)));   // [ 1, 2, 3, 4 ]
```
:::

The same shape solves "move all zeros to the end", "remove every occurrence of a value", and "partition around a pivot" (the heart of quicksort).

## Variation 3: one pointer in each of two arrays

**Merging two sorted arrays:** compare the fronts, take the smaller, advance that pointer.

```playground Merge two sorted lists
def merge(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    out.extend(a[i:])     # one of these is empty
    out.extend(b[j:])
    return out

print(merge([1, 4, 7, 10], [2, 3, 8]))   # [1, 2, 3, 4, 7, 8, 10]
```

Each element is taken exactly once: $O(n + m)$. This is the "combine" step of merge sort.

## When to reach for two pointers

- The array is **sorted**, or sorting it first wouldn't break the problem.
- You're looking for a **pair** (or triple) satisfying a condition.
- You need to rearrange or filter **in place** with $O(1)$ space.
- You're comparing or merging **two sequences**.

:::tip Sort first, then two pointers
Many pair problems on unsorted arrays become easy after an $O(n \log n)$ sort. 3Sum is the classic: sort, fix the first number, then run the both-ends pattern on the rest. $O(n^2)$ instead of $O(n^3)$.
:::

```quiz
? Two pointers at both ends of a sorted array add up to less than the target. Which pointer moves?
+ The left one moves right
- The right one moves left
- Both move
> The left value is too small for any partner, so discard it.

? What's the space complexity of removing duplicates with read/write pointers?
+ O(1)
- O(n)
- O(log n)
> It rewrites the array in place using two indexes.

? What does merging two sorted arrays of lengths n and m cost?
- O(n × m)
+ O(n + m)
- O((n + m) log(n + m))
> Each element is taken exactly once.
```
