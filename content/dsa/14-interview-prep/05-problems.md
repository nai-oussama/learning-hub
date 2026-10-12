---
title: Final Problem Set: Mixed Review
minutes: 180
---

This set mixes everything, like a real interview or contest. Before reading the hints, decide which technique each problem needs, and say **why**. Use the pattern cheat sheet from lesson 1 if you're stuck.

:::easy Majority Element
*Like LeetCode 169.*

The majority element appears **more than** `n / 2` times, and it always exists. Find it in $O(n)$ time and $O(1)$ extra space.

```playground Majority Element
def majority_element(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [([3, 2, 3], 3), ([2, 2, 1, 1, 1, 2, 2], 2), ([7], 7), ([1, 5, 5, 1, 5], 5)]
for nums, want in tests:
    got = majority_element(list(nums))
    print("✅" if got == want else "❌", f"majority_element({nums}) = {got}, expected {want}")
```



```judge
{"py":"majority_element","params":[["nums","int[]"]],"returns":"int","cases":[{"args":[[3,2,3]],"expected":"3","label":"nums=[3,2,3]"},{"args":[[2,2,1,1,1,2,2]],"expected":"2","label":"nums=[2,2,1,1,1,2,2]"},{"args":[[7]],"expected":"7","label":"nums=[7]"},{"args":[[1,5,5,1,5]],"expected":"5","label":"nums=[1,5,5,1,5]"}]}
```
- [ ] I solved it

:::hint
A hash map of counts works but uses $O(n)$ space. For $O(1)$: pair each majority element with a different element and cancel them. Keep a `candidate` and a `count`; equal elements add 1, different ones subtract 1, and when the count hits 0, take the next element as the new candidate.
:::

:::solution
**Boyer–Moore voting.** Every non-majority element can cancel at most one majority element, and there are more majority elements than all others combined, so the majority survives as the final candidate. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def majority_element(nums):
    candidate, count = None, 0
    for x in nums:
        if count == 0:
            candidate = x
        count += 1 if x == candidate else -1
    return candidate
```
```c
int majority_element(const int *nums, int n) {
    int candidate = 0, count = 0;
    for (int i = 0; i < n; i++) {
        if (count == 0) candidate = nums[i];
        count += (nums[i] == candidate) ? 1 : -1;
    }
    return candidate;
}
```
```cpp
#include <vector>

int majorityElement(const std::vector<int>& nums) {
    int candidate = 0, count = 0;
    for (int x : nums) {
        if (count == 0) candidate = x;
        count += (x == candidate) ? 1 : -1;
    }
    return candidate;
}
```
```java
class Solution {
    static int majorityElement(int[] nums) {
        int candidate = 0, count = 0;
        for (int x : nums) {
            if (count == 0) candidate = x;
            count += (x == candidate) ? 1 : -1;
        }
        return candidate;
    }
}
```
```javascript
function majorityElement(nums) {
  let candidate = null, count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;
  }
  return candidate;
}
```
:::
:::
:::

:::easy Squares of a Sorted Array
*Like LeetCode 977.*

Given a sorted array (which may contain negatives), return the squares of every number, sorted, in $O(n)$.

**Example:** `[-4, -1, 0, 3, 10]` → `[0, 1, 9, 16, 100]`

```playground Squares of a Sorted Array
def sorted_squares(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [([-4, -1, 0, 3, 10], [0, 1, 9, 16, 100]), ([-7, -3, 2, 3, 11], [4, 9, 9, 49, 121]), ([1], [1]), ([-5, -3, -1], [1, 9, 25])]
for nums, want in tests:
    got = sorted_squares(list(nums))
    print("✅" if got == want else "❌", f"sorted_squares({nums}) = {got}, expected {want}")
```



```judge
{"py":"sorted_squares","params":[["nums","int[]"]],"returns":"int[]","cases":[{"args":[[-4,-1,0,3,10]],"expected":"[0,1,9,16,100]","label":"nums=[-4,-1,0,3,10]"},{"args":[[-7,-3,2,3,11]],"expected":"[4,9,9,49,121]","label":"nums=[-7,-3,2,3,11]"},{"args":[[1]],"expected":"[1]","label":"nums=[1]"},{"args":[[-5,-3,-1]],"expected":"[1,9,25]","label":"nums=[-5,-3,-1]"}]}
```
- [ ] I solved it

:::hint
The largest square is at one of the two **ends** of the array. Use two pointers from both ends and fill the result from the back.
:::

:::solution
Two pointers: compare the absolute values at both ends, place the larger square at the end of the output, and move that pointer inward. **Time** $O(n)$, **space** $O(n)$ for the output. (Squaring and sorting would be $O(n \log n)$.)

:::code
```python
def sorted_squares(nums):
    n = len(nums)
    out = [0] * n
    lo, hi = 0, n - 1
    for k in range(n - 1, -1, -1):
        if abs(nums[lo]) > abs(nums[hi]):
            out[k] = nums[lo] ** 2; lo += 1
        else:
            out[k] = nums[hi] ** 2; hi -= 1
    return out
```
```c
#include <stdlib.h>

int* sorted_squares(int* nums, int numsSize, int* returnSize) {
    int* out = malloc(numsSize * sizeof(int));
    int lo = 0, hi = numsSize - 1;
    for (int k = numsSize - 1; k >= 0; k--) {
        if (abs(nums[lo]) > abs(nums[hi])) { out[k] = nums[lo] * nums[lo]; lo++; }
        else { out[k] = nums[hi] * nums[hi]; hi--; }
    }
    *returnSize = numsSize;
    return out;
}
```
```cpp
#include <cstdlib>
#include <vector>
using namespace std;

vector<int> sortedSquares(const vector<int>& nums) {
    int n = nums.size(), lo = 0, hi = n - 1;
    vector<int> out(n);
    for (int k = n - 1; k >= 0; k--) {
        if (abs(nums[lo]) > abs(nums[hi])) { out[k] = nums[lo] * nums[lo]; lo++; }
        else { out[k] = nums[hi] * nums[hi]; hi--; }
    }
    return out;
}
```
```java
class Solution {
    static int[] sortedSquares(int[] nums) {
        int n = nums.length, lo = 0, hi = n - 1;
        int[] out = new int[n];
        for (int k = n - 1; k >= 0; k--) {
            if (Math.abs(nums[lo]) > Math.abs(nums[hi])) { out[k] = nums[lo] * nums[lo]; lo++; }
            else { out[k] = nums[hi] * nums[hi]; hi--; }
        }
        return out;
    }
}
```
```javascript
function sortedSquares(nums) {
  const n = nums.length, out = new Array(n);
  let lo = 0, hi = n - 1;
  for (let k = n - 1; k >= 0; k--) {
    if (Math.abs(nums[lo]) > Math.abs(nums[hi])) out[k] = nums[lo] ** 2, lo++;
    else out[k] = nums[hi] ** 2, hi--;
  }
  return out;
}
```
:::
:::
:::

:::medium Find the Duplicate Number
*Like LeetCode 287.*

`nums` has `n + 1` integers, each between 1 and `n`, so at least one value repeats. Exactly one value is repeated (possibly many times). Find it **without modifying the array** and using $O(1)$ extra space.

```playground Find the Duplicate Number
def find_duplicate(nums):
    # Do not modify nums. Write your solution here
    pass

# ---- tests ----
tests = [([1, 3, 4, 2, 2], 2), ([3, 1, 3, 4, 2], 3), ([3, 3, 3, 3, 3], 3), ([1, 1], 1), ([2, 5, 9, 6, 9, 3, 8, 9, 7, 1], 9)]
for nums, want in tests:
    original = list(nums)
    got = find_duplicate(nums)
    print("✅" if got == want and nums == original else "❌", f"find_duplicate({original}) = {got}, expected {want}")
```



```judge
{"py":"find_duplicate","params":[["nums","int[]"]],"returns":"int","cases":[{"args":[[1,3,4,2,2]],"expected":"2","label":"nums=[1,3,4,2,2]"},{"args":[[3,1,3,4,2]],"expected":"3","label":"nums=[3,1,3,4,2]"},{"args":[[3,3,3,3,3]],"expected":"3","label":"nums=[3,3,3,3,3]"},{"args":[[1,1]],"expected":"1","label":"nums=[1,1]"},{"args":[[2,5,9,6,9,3,8,9,7,1]],"expected":"9","label":"nums=[2,5,9,6,9,3,8,9,7,1]"}]}
```
- [ ] I solved it

:::hint
Treat the array as a linked list: from index `i`, the "next" node is `nums[i]`. Because two indexes point to the duplicate value, the list contains a **cycle**, and the duplicate is where the cycle **starts**. You've seen how to find that in the linked lists module.
:::

:::solution
**Floyd's cycle detection** on the implicit list `i → nums[i]`. Phase 1: slow and fast pointers meet inside the cycle. Phase 2: restart one pointer from the beginning and move both one step at a time; they meet at the cycle's entrance, which is the duplicate value. **Time** $O(n)$, **space** $O(1)$, and the array is never modified. (Alternatively, binary search on the value: count how many numbers are ≤ `mid`.)

:::code
```python
def find_duplicate(nums):
    slow = fast = nums[0]
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = nums[0]
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow
```
```c
int find_duplicate(int* nums, int numsSize) {
    int slow = nums[0], fast = nums[0];
    do {                                  /* phase 1: meet inside the cycle */
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    slow = nums[0];                       /* phase 2: meet at the cycle's entrance */
    while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
    return slow;
}
```
```cpp
#include <vector>

int findDuplicate(const std::vector<int>& nums) {
    int slow = nums[0], fast = nums[0];
    do {
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    slow = nums[0];
    while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
    return slow;
}
```
```java
class Solution {
    static int findDuplicate(int[] nums) {
        int slow = nums[0], fast = nums[0];
        do {
            slow = nums[slow];
            fast = nums[nums[fast]];
        } while (slow != fast);
        slow = nums[0];
        while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
        return slow;
    }
}
```
```javascript
function findDuplicate(nums) {
  let slow = nums[0], fast = nums[0];
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow !== fast);
  slow = nums[0];
  while (slow !== fast) { slow = nums[slow]; fast = nums[fast]; }
  return slow;
}
```
:::
:::
:::

:::medium Minimum Arrows to Burst Balloons
*Like LeetCode 452.*

Balloons are horizontal intervals `[start, end]`. An arrow shot straight up at position `x` bursts every balloon with `start ≤ x ≤ end`. Return the minimum number of arrows to burst them all.

**Example:** `[[10,16],[2,8],[1,6],[7,12]]` → `2` (shoot at 6 and 11)

```playground Minimum Arrows
def find_min_arrow_shots(points):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([[10, 16], [2, 8], [1, 6], [7, 12]], 2),
    ([[1, 2], [3, 4], [5, 6], [7, 8]], 4),
    ([[1, 2], [2, 3], [3, 4], [4, 5]], 2),
    ([[-2147483648, 2147483647]], 1),
    ([[1, 10], [2, 3], [4, 5]], 2),
]
for points, want in tests:
    got = find_min_arrow_shots([list(p) for p in points])
    print("✅" if got == want else "❌", f"find_min_arrow_shots({points}) = {got}, expected {want}")
```



```judge
{"py":"find_min_arrow_shots","params":[["points","int[][]"]],"returns":"int","cases":[{"args":[[[10,16],[2,8],[1,6],[7,12]]],"expected":"2","label":"points=[[10,16],[2,8],[1,6],[7,12]]"},{"args":[[[1,2],[3,4],[5,6],[7,8]]],"expected":"4","label":"points=[[1,2],[3,4],[5,6],[7,8]]"},{"args":[[[1,2],[2,3],[3,4],[4,5]]],"expected":"2","label":"points=[[1,2],[2,3],[3,4],[4,5]]"},{"args":[[[-2147483648,2147483647]]],"expected":"1","label":"points=[[-2147483648,2147483647]]"},{"args":[[[1,10],[2,3],[4,5]]],"expected":"2","label":"points=[[1,10],[2,3],[4,5]]"}]}
```
- [ ] I solved it

:::hint
Sort by **end**. Shoot the first arrow at the earliest end; it bursts every balloon starting at or before that point. Skip those, and shoot again at the end of the first balloon it missed.
:::

:::solution
The same greedy as interval scheduling: shooting at the earliest end is never worse than shooting earlier (it hits everything an earlier shot would hit among balloons not yet burst). **Time** $O(n \log n)$. In C/C++/Java, sort with a comparison, not by subtracting (the fourth test would overflow).

:::code
```python
def find_min_arrow_shots(points):
    points.sort(key=lambda p: p[1])
    arrows, last = 0, float("-inf")
    for start, end in points:
        if start > last:            # not burst by the last arrow
            arrows += 1
            last = end
    return arrows
```
```c
#include <stdlib.h>

static int by_end(const void* a, const void* b) {
    const int *x = *(int* const*)a, *y = *(int* const*)b;
    return (x[1] > y[1]) - (x[1] < y[1]);          /* no subtraction: avoids overflow */
}

int find_min_arrow_shots(int** points, int pointsSize, int* pointsColSize) {
    if (pointsSize == 0) return 0;
    qsort(points, pointsSize, sizeof(int*), by_end);
    int arrows = 1;
    long long last = points[0][1];
    for (int i = 1; i < pointsSize; i++)
        if (points[i][0] > last) { arrows++; last = points[i][1]; }
    return arrows;
}
```
```cpp
#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

int findMinArrowShots(vector<vector<int>> points) {
    sort(points.begin(), points.end(), [](auto& a, auto& b) { return a[1] < b[1]; });
    int arrows = 0;
    long long last = LLONG_MIN;
    for (auto& p : points)
        if (p[0] > last) { arrows++; last = p[1]; }
    return arrows;
}
```
```java
import java.util.*;

class Solution {
    static int findMinArrowShots(int[][] points) {
        Arrays.sort(points, (a, b) -> Integer.compare(a[1], b[1]));
        int arrows = 0;
        long last = Long.MIN_VALUE;
        for (int[] p : points)
            if (p[0] > last) { arrows++; last = p[1]; }
        return arrows;
    }
}
```
```javascript
function findMinArrowShots(points) {
  points.sort((a, b) => a[1] - b[1]);   // JavaScript numbers don't overflow at 32 bits
  let arrows = 0, last = -Infinity;
  for (const [start, end] of points) {
    if (start > last) { arrows++; last = end; }
  }
  return arrows;
}
```
:::
:::
:::

:::medium Range Sums with Updates
*Like LeetCode 307.*

Design `NumArray(nums)` supporting `update(i, value)` (set `nums[i]`) and `sum_range(left, right)` (the inclusive sum), both in $O(\log n)$.

```playground Range Sums with Updates
class NumArray:
    def __init__(self, nums):
        pass

    def update(self, i, value):
        pass

    def sum_range(self, left, right):
        pass

# ---- tests ----
a = NumArray([1, 3, 5])
checks = [(a.sum_range(0, 2), 9)]
a.update(1, 2)
checks.append((a.sum_range(0, 2), 8))
checks.append((a.sum_range(1, 1), 2))
import random
random.seed(16)
data = [random.randint(-100, 100) for _ in range(2000)]
b, ok = NumArray(list(data)), True
for _ in range(3000):
    if random.random() < 0.5:
        i, v = random.randrange(2000), random.randint(-100, 100)
        b.update(i, v); data[i] = v
    else:
        l = random.randrange(2000); r = random.randrange(l, 2000)
        if b.sum_range(l, r) != sum(data[l:r + 1]): ok = False
checks.append((ok, True))
for i, (got, want) in enumerate(checks):
    print("✅" if got == want else "❌", f"check {i + 1}: got {got}, expected {want}")
```



```judge
{"class":"NumArray","ctor":[["nums","int[]"]],"methods":{"update":[[["i","int"],["value","int"]],"void"],"sum_range":[[["left","int"],["right","int"]],"long"]},"cases":[{"init":[[1,3,5]],"ops":[["sum_range",[0,2]],["update",[1,2]],["sum_range",[0,2]],["sum_range",[1,1]]],"expected":["9",null,"8","2"],"label":"Test 1"},{"init":[[-8,20,23,-28,6,-42,14,-99,4,68,82,-34,-40,62,-44,-98,-25,-23,-15,70,-64,90,54,-21,-95,-44,54,-36,-95,-61,55,70,61,-93,18,16,53,60,80,-25,-43,100,-21,-8,-34,7,-78,-11,26,8]],"ops":[["update",[32,31]],["sum_range",[6,20]],["sum_range",[39,47]],["update",[36,40]],["sum_range",[49,49]],["sum_range",[37,44]],["update",[39,-80]],["update",[6,15]],["update",[43,25]],["sum_range",[13,38]],["update",[22,-4]],["sum_range",[32,34]],["sum_range",[5,40]],["sum_range",[18,47]],["update",[41,80]],["sum_range",[19,19]],["sum_range",[23,34]],["update",[5,2]],["sum_range",[35,42]],["sum_range",[27,43]],["sum_range",[38,45]],["update",[33,-34]],["sum_range",[36,43]],["sum_range",[1,37]],["update",[8,-88]],["sum_range",[33,36]],["sum_range",[27,42]],["update",[14,-69]],["sum_range",[29,44]],["sum_range",[34,42]],["sum_range",[42,46]],["sum_range",[41,49]],["sum_range",[25,38]],["update",[17,-98]],["update",[41,52]],["sum_range",[33,48]],["update",[12,-34]],["sum_range",[29,45]],["sum_range",[31,44]],["sum_range",[2,20]]],"expected":[null,"-142","-113",null,"8","109",null,null,null,"-14",null,"-44","-241","-79",null,"70","-217",null,"132","46","14",null,"141","-74",null,"40","80",null,"202","150","-101","2","154",null,null,"23",null,"181","180","-324"],"label":"Test 2"}]}
```
- [ ] I solved it

:::hint
Prefix sums give fast queries but slow updates. The **Fenwick tree** from the competitive programming lesson gives both in $O(\log n)$. An update to index `i` adds `value - nums[i]` (the difference), so keep a copy of the current values.
:::

:::solution
A Fenwick tree of the values, plus the array itself to compute the difference on update. `sum_range(l, r) = prefix(r) - prefix(l - 1)`. Building by adding each element is $O(n \log n)$. **Time** $O(\log n)$ per operation, **space** $O(n)$.

:::code
```python
class NumArray:
    def __init__(self, nums):
        self.nums = [0] * len(nums)
        self.tree = [0] * (len(nums) + 1)
        for i, x in enumerate(nums):
            self.update(i, x)

    def update(self, i, value):
        delta = value - self.nums[i]
        self.nums[i] = value
        i += 1
        while i < len(self.tree):
            self.tree[i] += delta
            i += i & -i

    def _prefix(self, i):                 # sum of nums[0..i-1]
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i
        return total

    def sum_range(self, left, right):
        return self._prefix(right + 1) - self._prefix(left)
```
```c
#include <stdlib.h>

typedef struct { int n; long long* tree; int* nums; } NumArray;   /* a Fenwick tree */

void numArrayUpdate(NumArray* a, int i, int value) {
    long long delta = value - a->nums[i];
    a->nums[i] = value;
    for (i++; i <= a->n; i += i & -i) a->tree[i] += delta;
}

static long long prefix(const NumArray* a, int i) {   /* sum of nums[0..i-1] */
    long long total = 0;
    for (; i > 0; i -= i & -i) total += a->tree[i];
    return total;
}

long long numArraySumRange(NumArray* a, int left, int right) { return prefix(a, right + 1) - prefix(a, left); }

NumArray* numArrayCreate(int* nums, int numsSize) {
    NumArray* a = malloc(sizeof(NumArray));
    a->n = numsSize;
    a->tree = calloc(numsSize + 1, sizeof(long long));
    a->nums = calloc(numsSize ? numsSize : 1, sizeof(int));
    for (int i = 0; i < numsSize; i++) numArrayUpdate(a, i, nums[i]);
    return a;
}

void numArrayFree(NumArray* a) {
    free(a->tree);
    free(a->nums);
    free(a);
}
```
```cpp
#include <vector>
using namespace std;

class NumArray {
    vector<long long> tree;
    vector<int> nums;
    long long prefix(int i) const {
        long long total = 0;
        for (; i > 0; i -= i & -i) total += tree[i];
        return total;
    }
public:
    explicit NumArray(const vector<int>& values) : tree(values.size() + 1, 0), nums(values.size(), 0) {
        for (size_t i = 0; i < values.size(); i++) update(i, values[i]);
    }
    void update(int i, int value) {
        long long delta = value - nums[i];
        nums[i] = value;
        for (i++; i < (int)tree.size(); i += i & -i) tree[i] += delta;
    }
    long long sumRange(int left, int right) const { return prefix(right + 1) - prefix(left); }
};
```
```java
class NumArray {
    private final long[] tree;
    private final int[] nums;

    NumArray(int[] values) {
        tree = new long[values.length + 1];
        nums = new int[values.length];
        for (int i = 0; i < values.length; i++) update(i, values[i]);
    }

    void update(int i, int value) {
        long delta = value - nums[i];
        nums[i] = value;
        for (i++; i < tree.length; i += i & -i) tree[i] += delta;
    }

    private long prefix(int i) {
        long total = 0;
        for (; i > 0; i -= i & -i) total += tree[i];
        return total;
    }

    long sumRange(int left, int right) { return prefix(right + 1) - prefix(left); }
}
```
```javascript
class NumArray {
  constructor(values) {
    this.tree = new Array(values.length + 1).fill(0);
    this.nums = new Array(values.length).fill(0);
    values.forEach((x, i) => this.update(i, x));
  }
  update(i, value) {
    const delta = value - this.nums[i];
    this.nums[i] = value;
    for (i++; i < this.tree.length; i += i & -i) this.tree[i] += delta;
  }
  prefix(i) {
    let total = 0;
    for (; i > 0; i -= i & -i) total += this.tree[i];
    return total;
  }
  sumRange(left, right) { return this.prefix(right + 1) - this.prefix(left); }
}
```
:::
:::
:::

:::hard Count of Smaller Numbers After Self
*Like LeetCode 315.*

For each `nums[i]`, count how many elements to its **right** are strictly smaller. Return the counts. $n$ up to $10^5$.

**Example:** `[5, 2, 6, 1]` → `[2, 1, 1, 0]`

```playground Count of Smaller Numbers After Self
def count_smaller(nums):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(17)
def brute(a):
    return [sum(1 for y in a[i + 1:] if y < x) for i, x in enumerate(a)]
small = [random.randint(-50, 50) for _ in range(300)]
tests = [([5, 2, 6, 1], [2, 1, 1, 0]), ([-1], [0]), ([-1, -1], [0, 0]), ([], []), (small, brute(small))]
for nums, want in tests:
    got = count_smaller(list(nums))
    label = nums if len(nums) < 20 else f"[{len(nums)} numbers]"
    print("✅" if got == want else "❌", f"count_smaller({label})")
big = [random.randint(-10**4, 10**4) for _ in range(100_000)]
got = count_smaller(big)
print("✅" if got is not None and len(got) == len(big) and got[-1] == 0 else "❌", "100,000 numbers finished")
```



```judge
{"py":"count_smaller","params":[["nums","int[]"]],"returns":"int[]","cases":[{"args":[[5,2,6,1]],"expected":"[2,1,1,0]","label":"nums=[5,2,6,1]"},{"args":[[-1]],"expected":"[0]","label":"nums=[-1]"},{"args":[[-1,-1]],"expected":"[0,0]","label":"nums=[-1,-1]"},{"args":[[]],"expected":"[]","label":"nums=[]"},{"args":[[16,3,-12,-4,-13,-28,48,40,40,19,34,-15,-36,-47,-19,-1,45,3,-18,14,-10,31,37,42,1,-33,20,-43,-33,-25,-31,40,18,21,37,-24,-8,19,-35,41,31,-42,-11,2,-40,14,10,31,26,-32,37,2,14,-7,-48,5,-3,23,-44,46,44,-5,-44,11,-3,24,49,-50,1,-20,-36,21,-23,-19,17,-4,-43,-16,-42,50,-15,-26,45,27,21,18,20,-34,-18,34,-11,-6,-10,-29,-8,-38,23,24,50,-16,-8,-49,-44,46,-6,-48,9,45,-16,10,31,-44,43,-25,-11,-17,-41,45,41,12,-48,29,22,17,37,-33,1,12,43,25,0,-27,-25,-18,-31,36,-36,-23,-44,18,-11,-10,-10,-44,-30,3,-39,38,48,-11,-18,34,1,11,-41,19,-40,19,31,-20,-22,18,-17,23,-30,-13,-44,42,12,25,0,12,-22,20,2,16,30,6,-41,8,46,-23,-21,11,-10,-26,-4,26,-47,45,23,22,16,4,-44,-8,24,-29,21,-21,28,-10,-3,-28,46,-23,-12,5,-5,7,25,-39,16,-37,16,-49,-26,23,40,20,47,-28,7,9,7,14,-33,18,20,10,7,-49,-13,-17,-27,-49,9,-7,46,-8,-23,-44,-16,-38,16,35,39,-49,-47,-36,10,40,-12,28,-24,49,-38,49,-47,8,18,47,-22,33,-47,1,-35,4,-43,44,19,-43,-26,18,-17,-16,-5,-6,19,24,3,1,-50,17,46,-7,-40,46,45,-46,30,43,-14,-9,-9,-35,-8,-34,18,-19]],"expected":"[193,160,111,141,108,63,287,258,258,204,246,104,43,10,86,140,263,151,88,177,111,231,240,250,140,50,198,24,49,66,52,238,181,197,231,67,112,186,44,233,218,27,98,135,31,163,152,212,204,48,217,133,160,112,7,136,121,185,14,226,219,115,14,146,118,184,229,0,120,70,35,171,59,69,151,111,20,76,22,219,79,50,201,177,162,147,157,37,66,180,81,98,84,43,89,29,155,158,201,70,87,1,12,186,90,5,113,179,67,114,160,11,171,46,72,61,18,170,165,113,5,150,137,121,155,31,88,110,157,139,86,38,42,54,32,145,26,41,10,111,61,62,62,10,29,79,19,134,149,58,47,130,72,90,15,104,16,103,122,43,38,96,43,106,26,47,10,119,83,106,63,82,36,94,64,81,104,68,14,71,111,32,35,74,45,28,55,92,5,101,86,85,71,58,9,45,82,22,79,31,81,40,49,22,88,27,36,50,44,49,72,13,57,15,56,1,21,64,70,62,76,19,44,47,44,49,18,50,55,46,43,1,28,23,17,1,39,30,56,28,18,6,20,9,34,44,44,1,1,8,30,40,18,36,12,43,7,42,1,25,26,38,10,31,1,19,5,20,2,27,22,2,5,18,6,6,12,11,15,15,12,11,0,10,14,9,1,12,11,0,8,8,3,3,3,0,2,0,1,0]","label":"nums=[16,3,-12,-4,-13,-28,48,40,40,19,34,-15,-36,-47…"}]}
```
- [ ] I solved it

:::hint
Walk from **right to left**, keeping a structure of the values seen so far (the ones to the right). For each new value, ask "how many seen values are smaller?" and then add it. With values compressed to ranks `1..m`, a Fenwick tree answers that in $O(\log n)$: it's a prefix sum over counts.
:::

:::solution
Compress the values to ranks (sort the distinct values). Scanning right to left, the answer for `x` is the Fenwick prefix sum of counts for ranks below `x`'s rank; then add 1 at `x`'s rank. **Time** $O(n \log n)$, **space** $O(n)$. (A merge sort that counts, like module 2's inversions, works too.)

:::code
```python
def count_smaller(nums):
    ranks = {v: i + 1 for i, v in enumerate(sorted(set(nums)))}
    tree = [0] * (len(ranks) + 1)
    out = []
    for x in reversed(nums):
        r, smaller = ranks[x] - 1, 0          # count ranks 1..rank(x)-1
        while r > 0:
            smaller += tree[r]
            r -= r & -r
        out.append(smaller)
        r = ranks[x]
        while r < len(tree):
            tree[r] += 1
            r += r & -r
    return out[::-1]
```
```c
#include <stdlib.h>

static int cmp(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}

static int rank_of(const int* sorted, int m, int x) {   /* 1-based rank by binary search */
    int lo = 0, hi = m;
    while (lo < hi) { int mid = (lo + hi) / 2; if (sorted[mid] < x) lo = mid + 1; else hi = mid; }
    return lo + 1;
}

int* count_smaller(int* nums, int numsSize, int* returnSize) {
    int n = numsSize, m = 0;
    int* sorted = malloc((n ? n : 1) * sizeof(int));
    for (int i = 0; i < n; i++) sorted[i] = nums[i];
    qsort(sorted, n, sizeof(int), cmp);
    for (int i = 0; i < n; i++) if (i == 0 || sorted[i] != sorted[i - 1]) sorted[m++] = sorted[i];
    int* tree = calloc(m + 1, sizeof(int));
    int* out = malloc((n ? n : 1) * sizeof(int));
    for (int i = n - 1; i >= 0; i--) {
        int r = rank_of(sorted, m, nums[i]), smaller = 0;
        for (int j = r - 1; j > 0; j -= j & -j) smaller += tree[j];   /* Fenwick prefix sum */
        out[i] = smaller;
        for (int j = r; j <= m; j += j & -j) tree[j]++;
    }
    free(sorted);
    free(tree);
    *returnSize = n;
    return out;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

vector<int> countSmaller(const vector<int>& nums) {
    vector<int> sorted(nums);
    sort(sorted.begin(), sorted.end());
    sorted.erase(unique(sorted.begin(), sorted.end()), sorted.end());
    vector<int> tree(sorted.size() + 1, 0), out(nums.size());
    for (int i = (int)nums.size() - 1; i >= 0; i--) {
        int r = lower_bound(sorted.begin(), sorted.end(), nums[i]) - sorted.begin() + 1, smaller = 0;
        for (int j = r - 1; j > 0; j -= j & -j) smaller += tree[j];
        out[i] = smaller;
        for (int j = r; j < (int)tree.size(); j += j & -j) tree[j]++;
    }
    return out;
}
```
```java
import java.util.*;

class Solution {
    static List<Integer> countSmaller(int[] nums) {
        int[] sorted = Arrays.stream(nums).distinct().sorted().toArray();
        int[] tree = new int[sorted.length + 1];
        Integer[] out = new Integer[nums.length];
        for (int i = nums.length - 1; i >= 0; i--) {
            int r = Arrays.binarySearch(sorted, nums[i]) + 1, smaller = 0;
            for (int j = r - 1; j > 0; j -= j & -j) smaller += tree[j];
            out[i] = smaller;
            for (int j = r; j < tree.length; j += j & -j) tree[j]++;
        }
        return Arrays.asList(out);
    }
}
```
```javascript
function countSmaller(nums) {
  const sorted = [...new Set(nums)].sort((a, b) => a - b);
  const rank = new Map(sorted.map((v, i) => [v, i + 1]));
  const tree = new Array(sorted.length + 1).fill(0), out = new Array(nums.length);
  for (let i = nums.length - 1; i >= 0; i--) {
    const r = rank.get(nums[i]);
    let smaller = 0;
    for (let j = r - 1; j > 0; j -= j & -j) smaller += tree[j];
    out[i] = smaller;
    for (let j = r; j < tree.length; j += j & -j) tree[j]++;
  }
  return out;
}
```
:::
:::
:::

:::hard Longest Valid Parentheses
*Like LeetCode 32.*

Given a string of `(` and `)`, return the length of the longest **contiguous** substring that is well-formed.

**Examples:** `"(()"` → `2`; `")()())"` → `4`; `""` → `0`

```playground Longest Valid Parentheses
def longest_valid_parentheses(s):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(18)
def brute(s):
    best = 0
    for i in range(len(s)):
        bal = 0
        for j in range(i, len(s)):
            bal += 1 if s[j] == "(" else -1
            if bal < 0: break
            if bal == 0: best = max(best, j - i + 1)
    return best
tests = [("(()", 2), (")()())", 4), ("", 0), ("()(()", 2), ("()(())", 6), ("((()))())(", 8)]
for _ in range(20):
    s = "".join(random.choice("()") for _ in range(40))
    tests.append((s, brute(s)))
passed = 0
for s, want in tests:
    got = longest_valid_parentheses(s)
    if got == want: passed += 1
    elif passed > len(tests) - 5: print("❌", f"longest_valid_parentheses({s!r}) = {got}, expected {want}")
print("✅" if passed == len(tests) else "❌", f"{passed}/{len(tests)} cases correct")
```



```judge
{"py":"longest_valid_parentheses","params":[["s","string"]],"returns":"int","cases":[{"args":["(()"],"expected":"2","label":"s=\"(()\""},{"args":[")()())"],"expected":"4","label":"s=\")()())\""},{"args":[""],"expected":"0","label":"s=\"\""},{"args":["()(()"],"expected":"2","label":"s=\"()(()\""},{"args":["()(())"],"expected":"6","label":"s=\"()(())\""},{"args":["((()))())("],"expected":"8","label":"s=\"((()))())(\""},{"args":["(((((((((((((((((((((((((((((((((((((((("],"expected":"0","label":"s=\"((((((((((((((((((((((((((((((((((((((((\""},{"args":["(((((((((((((((((((((((((((((((((((((((("],"expected":"0","label":"s=\"((((((((((((((((((((((((((((((((((((((((\""},{"args":["(((((((((((((((((((((((((((((((((((((((("],"expected":"0","label":"s=\"((((((((((((((((((((((((((((((((((((((((\""},{"args":["(((((((((((((((((((((((((((((((((((((((("],"expected":"0","label":"s=\"((((((((((((((((((((((((((((((((((((((((\""}]}
```
- [ ] I solved it

:::hint
Use a stack of **indexes**, starting with `-1` as a "base" marking just before the current valid stretch. Push the index of each `(`. On `)`, pop; if the stack becomes empty, this `)` is unmatched, so push its index as the new base; otherwise the current valid length is `i - stack[-1]`.
:::

:::solution
The stack always holds, at its bottom, the index just before the current candidate substring, and above it the indexes of unmatched `(`. After matching a `)`, everything between the new top and `i` is well-formed. **Time** $O(n)$, **space** $O(n)$. (There's also an $O(1)$-space version: scan left to right and right to left, counting opens and closes.)

:::code
```python
def longest_valid_parentheses(s):
    stack, best = [-1], 0
    for i, ch in enumerate(s):
        if ch == "(":
            stack.append(i)
        else:
            stack.pop()
            if not stack:
                stack.append(i)               # unmatched ')': new base
            else:
                best = max(best, i - stack[-1])
    return best
```
```c
#include <stdlib.h>
#include <string.h>

int longest_valid_parentheses(const char *s) {
    int n = (int)strlen(s), *stack = malloc((n + 1) * sizeof(int)), top = 0, best = 0;
    stack[top++] = -1;
    for (int i = 0; i < n; i++) {
        if (s[i] == '(') stack[top++] = i;
        else {
            top--;
            if (top == 0) stack[top++] = i;
            else if (i - stack[top - 1] > best) best = i - stack[top - 1];
        }
    }
    free(stack);
    return best;
}
```
```cpp
#include <algorithm>
#include <string>
#include <vector>
using namespace std;

int longestValidParentheses(const string& s) {
    vector<int> stack = {-1};
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') stack.push_back(i);
        else {
            stack.pop_back();
            if (stack.empty()) stack.push_back(i);
            else best = max(best, i - stack.back());
        }
    }
    return best;
}
```
```java
import java.util.*;

class Solution {
    static int longestValidParentheses(String s) {
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(-1);
        int best = 0;
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) == '(') stack.push(i);
            else {
                stack.pop();
                if (stack.isEmpty()) stack.push(i);
                else best = Math.max(best, i - stack.peek());
            }
        }
        return best;
    }
}
```
```javascript
function longestValidParentheses(s) {
  const stack = [-1];
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") stack.push(i);
    else {
      stack.pop();
      if (!stack.length) stack.push(i);
      else best = Math.max(best, i - stack[stack.length - 1]);
    }
  }
  return best;
}
```
:::
:::
:::
