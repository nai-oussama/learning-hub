---
title: Problem Set: Greedy, Backtracking & Bits
minutes: 180
---

For greedy problems, write down **why** your choice is safe (an exchange argument) before trusting it, or test it against brute force. For backtracking, identify the **choice** at each step, the **undo**, and what lets you **prune**.

:::easy Single Number
*Like LeetCode 136.*

Every element of `nums` appears twice except for one. Find it in $O(n)$ time and $O(1)$ extra space.

```playground Single Number
def single_number(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [([2, 2, 1], 1), ([4, 1, 2, 1, 2], 4), ([1], 1), ([-3, 7, 7], -3)]
for nums, want in tests:
    got = single_number(list(nums))
    print("✅" if got == want else "❌", f"single_number({nums}) = {got}, expected {want}")
```



```judge
{"py":"single_number","params":[["nums","int[]"]],"returns":"int","cases":[{"args":[[2,2,1]],"expected":"1","label":"nums=[2,2,1]"},{"args":[[4,1,2,1,2]],"expected":"4","label":"nums=[4,1,2,1,2]"},{"args":[[1]],"expected":"1","label":"nums=[1]"},{"args":[[-3,7,7]],"expected":"-3","label":"nums=[-3,7,7]"}]}
```
- [ ] I solved it

:::hint
XOR every number together. What happens to the pairs?
:::

:::solution
$a \oplus a = 0$ and $a \oplus 0 = a$, and XOR doesn't care about order, so all the pairs cancel and only the single number survives. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def single_number(nums):
    result = 0
    for x in nums:
        result ^= x
    return result
```
```c
int single_number(const int *nums, int n) {
    int result = 0;
    for (int i = 0; i < n; i++) result ^= nums[i];
    return result;
}
```
```cpp
#include <vector>

int singleNumber(const std::vector<int>& nums) {
    int result = 0;
    for (int x : nums) result ^= x;
    return result;
}
```
```java
class Solution {
    static int singleNumber(int[] nums) {
        int result = 0;
        for (int x : nums) result ^= x;
        return result;
    }
}
```
```javascript
function singleNumber(nums) {
  return nums.reduce((acc, x) => acc ^ x, 0);
}
```
:::
:::
:::

:::easy Assign Cookies
*Like LeetCode 455.*

Each child `i` is content only with a cookie of size at least `greed[i]`. Each cookie can go to at most one child. Return the maximum number of content children.

**Example:** `greed = [1, 2, 3], cookies = [1, 1]` → `1`

```playground Assign Cookies
def find_content_children(greed, cookies):
    # Write your solution here
    pass

# ---- tests ----
tests = [([1, 2, 3], [1, 1], 1), ([1, 2], [1, 2, 3], 2), ([10, 9, 8, 7], [5, 6, 7, 8], 2), ([], [1], 0), ([1], [], 0)]
for g, s, want in tests:
    got = find_content_children(list(g), list(s))
    print("✅" if got == want else "❌", f"find_content_children({g}, {s}) = {got}, expected {want}")
```



```judge
{"py":"find_content_children","params":[["greed","int[]"],["cookies","int[]"]],"returns":"int","cases":[{"args":[[1,2,3],[1,1]],"expected":"1","label":"greed=[1,2,3], cookies=[1,1]"},{"args":[[1,2],[1,2,3]],"expected":"2","label":"greed=[1,2], cookies=[1,2,3]"},{"args":[[10,9,8,7],[5,6,7,8]],"expected":"2","label":"greed=[10,9,8,7], cookies=[5,6,7,8]"},{"args":[[],[1]],"expected":"0","label":"greed=[], cookies=[1]"},{"args":[[1],[]],"expected":"0","label":"greed=[1], cookies=[]"}]}
```
- [ ] I solved it

:::hint
Sort both lists. Give each child, from least greedy upward, the **smallest** cookie that satisfies them. Why is wasting a big cookie on an easy child never better?
:::

:::solution
Two pointers over the sorted lists: if the current cookie satisfies the current child, both advance; otherwise the cookie is too small for anyone left, so skip it. Exchange argument: if an optimal answer gives the least greedy child a bigger cookie, swapping in the smallest sufficient one never hurts anyone else. **Time** $O(n \log n + m \log m)$.

:::code
```python
def find_content_children(greed, cookies):
    greed.sort()
    cookies.sort()
    child = 0
    for c in cookies:
        if child < len(greed) and c >= greed[child]:
            child += 1
    return child
```
```c
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int find_content_children(int *greed, int g, int *cookies, int s) {
    qsort(greed, g, sizeof(int), cmp);
    qsort(cookies, s, sizeof(int), cmp);
    int child = 0;
    for (int i = 0; i < s && child < g; i++)
        if (cookies[i] >= greed[child]) child++;
    return child;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

int findContentChildren(vector<int> greed, vector<int> cookies) {
    sort(greed.begin(), greed.end());
    sort(cookies.begin(), cookies.end());
    size_t child = 0;
    for (int c : cookies)
        if (child < greed.size() && c >= greed[child]) child++;
    return child;
}
```
```java
import java.util.*;

class Solution {
    static int findContentChildren(int[] greed, int[] cookies) {
        Arrays.sort(greed);
        Arrays.sort(cookies);
        int child = 0;
        for (int c : cookies)
            if (child < greed.length && c >= greed[child]) child++;
        return child;
    }
}
```
```javascript
function findContentChildren(greed, cookies) {
  greed.sort((a, b) => a - b);
  cookies.sort((a, b) => a - b);
  let child = 0;
  for (const c of cookies) if (child < greed.length && c >= greed[child]) child++;
  return child;
}
```
:::
:::
:::

:::medium Merge Intervals
*Like LeetCode 56.*

Merge all overlapping intervals and return the result sorted by start. Intervals that touch (`[1, 4]` and `[4, 5]`) count as overlapping.

**Example:** `[[1,3],[2,6],[8,10],[15,18]]` → `[[1,6],[8,10],[15,18]]`

```playground Merge Intervals
def merge(intervals):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([[1, 3], [2, 6], [8, 10], [15, 18]], [[1, 6], [8, 10], [15, 18]]),
    ([[1, 4], [4, 5]], [[1, 5]]),
    ([[1, 4], [0, 4]], [[0, 4]]),
    ([[1, 4], [2, 3]], [[1, 4]]),
    ([[5, 7]], [[5, 7]]),
]
for intervals, want in tests:
    got = merge([list(i) for i in intervals])
    print("✅" if got == want else "❌", f"merge({intervals}) = {got}, expected {want}")
```



```judge
{"py":"merge","params":[["intervals","int[][]"]],"returns":"int[][]","cases":[{"args":[[[1,3],[2,6],[8,10],[15,18]]],"expected":"[[1,6],[8,10],[15,18]]","label":"intervals=[[1,3],[2,6],[8,10],[15,18]]"},{"args":[[[1,4],[4,5]]],"expected":"[[1,5]]","label":"intervals=[[1,4],[4,5]]"},{"args":[[[1,4],[0,4]]],"expected":"[[0,4]]","label":"intervals=[[1,4],[0,4]]"},{"args":[[[1,4],[2,3]]],"expected":"[[1,4]]","label":"intervals=[[1,4],[2,3]]"},{"args":[[[5,7]]],"expected":"[[5,7]]","label":"intervals=[[5,7]]"}]}
```
- [ ] I solved it

:::hint
Sort by start. Then each interval either overlaps the last merged interval (its start is ≤ that interval's end, so extend the end) or starts a new one. Watch out for an interval completely inside another (the fourth test).
:::

:::solution
After sorting by start, a single pass merges everything: overlapping intervals are consecutive. Extend with `max(end, new_end)`, not just `new_end`, to handle containment. **Time** $O(n \log n)$ for the sort, **space** $O(n)$ for the output.

:::code
```python
def merge(intervals):
    intervals.sort(key=lambda iv: iv[0])
    merged = []
    for start, end in intervals:
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
```
```c
#include <stdlib.h>

static int by_start(const void* a, const void* b) {
    const int *x = *(int* const*)a, *y = *(int* const*)b;
    return (x[0] > y[0]) - (x[0] < y[0]);
}

int** merge(int** intervals, int intervalsSize, int* intervalsColSize, int* returnSize, int** returnColumnSizes) {
    qsort(intervals, intervalsSize, sizeof(int*), by_start);
    int** out = malloc(intervalsSize * sizeof(int*));
    *returnColumnSizes = malloc(intervalsSize * sizeof(int));
    int k = 0;
    for (int i = 0; i < intervalsSize; i++) {
        if (k > 0 && intervals[i][0] <= out[k - 1][1]) {
            if (intervals[i][1] > out[k - 1][1]) out[k - 1][1] = intervals[i][1];
        } else {
            out[k] = malloc(2 * sizeof(int));
            out[k][0] = intervals[i][0];
            out[k][1] = intervals[i][1];
            (*returnColumnSizes)[k++] = 2;
        }
    }
    *returnSize = k;
    return out;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

vector<vector<int>> merge(vector<vector<int>> intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged;
    for (auto& iv : intervals) {
        if (!merged.empty() && iv[0] <= merged.back()[1]) merged.back()[1] = max(merged.back()[1], iv[1]);
        else merged.push_back(iv);
    }
    return merged;
}
```
```java
import java.util.*;

class Solution {
    static int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
        List<int[]> merged = new ArrayList<>();
        for (int[] iv : intervals) {
            if (!merged.isEmpty() && iv[0] <= merged.get(merged.size() - 1)[1]) {
                int[] last = merged.get(merged.size() - 1);
                last[1] = Math.max(last[1], iv[1]);
            } else merged.add(iv);
        }
        return merged.toArray(new int[0][]);
    }
}
```
```javascript
function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}
```
:::
:::
:::

:::medium Jump Game
*Like LeetCode 55.*

You start at index 0. `nums[i]` is the **maximum** jump length from index `i`. Can you reach the last index?

**Examples:** `[2, 3, 1, 1, 4]` → `True`; `[3, 2, 1, 0, 4]` → `False`

```playground Jump Game
def can_jump(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [([2, 3, 1, 1, 4], True), ([3, 2, 1, 0, 4], False), ([0], True), ([2, 0, 0], True), ([1, 0, 1, 0], False)]
for nums, want in tests:
    got = can_jump(list(nums))
    print("✅" if got == want else "❌", f"can_jump({nums}) = {got}, expected {want}")
big = [1] * 100_000
print("✅" if can_jump(big) is True else "❌", "100,000 ones")
```



```judge
{"py":"can_jump","params":[["nums","int[]"]],"returns":"bool","cases":[{"args":[[2,3,1,1,4]],"expected":"true","label":"nums=[2,3,1,1,4]"},{"args":[[3,2,1,0,4]],"expected":"false","label":"nums=[3,2,1,0,4]"},{"args":[[0]],"expected":"true","label":"nums=[0]"},{"args":[[2,0,0]],"expected":"true","label":"nums=[2,0,0]"},{"args":[[1,0,1,0]],"expected":"false","label":"nums=[1,0,1,0]"},{"args":[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],"expected":"true","label":"nums=[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,…"}]}
```
- [ ] I solved it

:::hint
Scan left to right, tracking the **farthest** index reachable so far. If you ever stand at an index beyond it, you're stuck.
:::

:::solution
Greedy reach: every index up to `farthest` is reachable, and each one can extend it to `i + nums[i]`. If `i` passes `farthest`, there's a gap you can't cross. **Time** $O(n)$, **space** $O(1)$. (A DP over "can I reach index `i`?" also works but is $O(n^2)$.)

:::code
```python
def can_jump(nums):
    farthest = 0
    for i, jump in enumerate(nums):
        if i > farthest:
            return False
        farthest = max(farthest, i + jump)
    return True
```
```c
#include <stdbool.h>

bool can_jump(const int *nums, int n) {
    int farthest = 0;
    for (int i = 0; i < n; i++) {
        if (i > farthest) return false;
        if (i + nums[i] > farthest) farthest = i + nums[i];
    }
    return true;
}
```
```cpp
#include <algorithm>
#include <vector>

bool canJump(const std::vector<int>& nums) {
    int farthest = 0;
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i > farthest) return false;
        farthest = std::max(farthest, i + nums[i]);
    }
    return true;
}
```
```java
class Solution {
    static boolean canJump(int[] nums) {
        int farthest = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > farthest) return false;
            farthest = Math.max(farthest, i + nums[i]);
        }
        return true;
    }
}
```
```javascript
function canJump(nums) {
  let farthest = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + nums[i]);
  }
  return true;
}
```
:::
:::
:::

:::medium Permutations Without Duplicates
*Like LeetCode 47.*

Return all **distinct** permutations of `nums`, which may contain duplicates, in any order.

**Example:** `[1, 1, 2]` → `[[1, 1, 2], [1, 2, 1], [2, 1, 1]]`

```playground Permutations Without Duplicates
def permute_unique(nums):
    # Write your solution here
    pass

# ---- tests ----
from itertools import permutations
tests = [[1, 1, 2], [1, 2, 3], [2, 2, 2], [1], [3, 3, 0, 3]]
for nums in tests:
    got = permute_unique(list(nums))
    want = sorted(set(permutations(nums)))
    ok = got is not None and len(got) == len(want) and sorted(map(tuple, got)) == want
    print("✅" if ok else "❌", f"permute_unique({nums}): {len(got) if got else got} permutations, expected {len(want)}")
```



```judge
{"py":"permute_unique","params":[["nums","int[]"]],"returns":"int[][]","compare":"unordered","cases":[{"args":[[1,1,2]],"expected":"[[1,1,2],[1,2,1],[2,1,1]]","label":"nums=[1,1,2]"},{"args":[[1,2,3]],"expected":"[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]","label":"nums=[1,2,3]"},{"args":[[2,2,2]],"expected":"[[2,2,2]]","label":"nums=[2,2,2]"},{"args":[[1]],"expected":"[[1]]","label":"nums=[1]"},{"args":[[3,3,0,3]],"expected":"[[0,3,3,3],[3,0,3,3],[3,3,0,3],[3,3,3,0]]","label":"nums=[3,3,0,3]"}]}
```
- [ ] I solved it

:::hint
Use the permutations template with a `used` array. Sort first; then, at each level, skip `nums[i]` if it equals `nums[i - 1]` and `nums[i - 1]` is **not** currently used. That ensures equal values are always placed in their original order, so each distinct arrangement is built once.
:::

:::solution
Sorting groups equal values together; the skip rule picks equal values only in index order, which removes duplicate branches before they're explored instead of filtering duplicates afterwards. **Time** $O(n \cdot n!)$ in the worst case (all distinct), but far less with many duplicates.

:::code
```python
def permute_unique(nums):
    nums.sort()
    result, current, used = [], [], [False] * len(nums)

    def backtrack():
        if len(current) == len(nums):
            result.append(current[:])
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:
                continue                   # an equal value earlier at this level: skip
            used[i] = True; current.append(nums[i])
            backtrack()
            current.pop(); used[i] = False

    backtrack()
    return result
```
```c
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

typedef struct { int** rows; int count, cap, n; } Result;

static int cmp(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}

static void backtrack(int* nums, int n, int* current, int depth, bool* used, Result* res) {
    if (depth == n) {
        if (res->count == res->cap) { res->cap *= 2; res->rows = realloc(res->rows, res->cap * sizeof(int*)); }
        res->rows[res->count] = malloc(n * sizeof(int));
        memcpy(res->rows[res->count++], current, n * sizeof(int));
        return;
    }
    for (int i = 0; i < n; i++) {
        if (used[i] || (i > 0 && nums[i] == nums[i - 1] && !used[i - 1])) continue;   /* skip duplicates */
        used[i] = true;
        current[depth] = nums[i];
        backtrack(nums, n, current, depth + 1, used, res);
        used[i] = false;
    }
}

int** permute_unique(int* nums, int numsSize, int* returnSize, int** returnColumnSizes) {
    qsort(nums, numsSize, sizeof(int), cmp);
    Result res = {malloc(16 * sizeof(int*)), 0, 16, numsSize};
    int current[16];
    bool used[16] = {false};
    backtrack(nums, numsSize, current, 0, used, &res);
    *returnSize = res.count;
    *returnColumnSizes = malloc((res.count ? res.count : 1) * sizeof(int));
    for (int i = 0; i < res.count; i++) (*returnColumnSizes)[i] = numsSize;
    return res.rows;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

void backtrack(const vector<int>& nums, vector<int>& cur, vector<bool>& used, vector<vector<int>>& out) {
    if (cur.size() == nums.size()) { out.push_back(cur); return; }
    for (size_t i = 0; i < nums.size(); i++) {
        if (used[i] || (i > 0 && nums[i] == nums[i - 1] && !used[i - 1])) continue;
        used[i] = true; cur.push_back(nums[i]);
        backtrack(nums, cur, used, out);
        cur.pop_back(); used[i] = false;
    }
}

vector<vector<int>> permuteUnique(vector<int> nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> out;
    vector<int> cur;
    vector<bool> used(nums.size(), false);
    backtrack(nums, cur, used, out);
    return out;
}
```
```java
import java.util.*;

class Solution {
    static List<List<Integer>> permuteUnique(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> out = new ArrayList<>();
        backtrack(nums, new ArrayList<>(), new boolean[nums.length], out);
        return out;
    }

    static void backtrack(int[] nums, List<Integer> cur, boolean[] used, List<List<Integer>> out) {
        if (cur.size() == nums.length) { out.add(new ArrayList<>(cur)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i] || (i > 0 && nums[i] == nums[i - 1] && !used[i - 1])) continue;
            used[i] = true; cur.add(nums[i]);
            backtrack(nums, cur, used, out);
            cur.remove(cur.size() - 1); used[i] = false;
        }
    }
}
```
```javascript
function permuteUnique(nums) {
  nums.sort((a, b) => a - b);
  const out = [], cur = [], used = new Array(nums.length).fill(false);
  const backtrack = () => {
    if (cur.length === nums.length) { out.push([...cur]); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i] || (i > 0 && nums[i] === nums[i - 1] && !used[i - 1])) continue;
      used[i] = true; cur.push(nums[i]);
      backtrack();
      cur.pop(); used[i] = false;
    }
  };
  backtrack();
  return out;
}
```
:::
:::
:::

:::medium Combination Sum
*Like LeetCode 39.*

Given **distinct** positive `candidates` and a `target`, return every combination of candidates that sums to `target`. Each number may be used any number of times. Combinations are sets: `[2, 2, 3]` and `[2, 3, 2]` are the same.

**Example:** `candidates = [2, 3, 6, 7], target = 7` → `[[2, 2, 3], [7]]`

```playground Combination Sum
def combination_sum(candidates, target):
    # Write your solution here
    pass

# ---- tests ----
def norm(r): return sorted(sorted(c) for c in r) if r is not None else None
tests = [
    ([2, 3, 6, 7], 7, [[2, 2, 3], [7]]),
    ([2, 3, 5], 8, [[2, 2, 2, 2], [2, 3, 3], [3, 5]]),
    ([2], 1, []),
    ([1], 2, [[1, 1]]),
]
for cands, target, want in tests:
    got = combination_sum(list(cands), target)
    print("✅" if norm(got) == norm(want) else "❌", f"combination_sum({cands}, {target}) = {got}")
got = combination_sum([3, 5, 7, 11, 13], 60)
print("✅" if got is not None and all(sum(c) == 60 for c in got) and len(got) == len({tuple(sorted(c)) for c in got}) else "❌", f"target 60: {len(got) if got else got} distinct combinations")
```



```judge
{"py":"combination_sum","params":[["candidates","int[]"],["target","int"]],"returns":"int[][]","compare":"nested","cases":[{"args":[[2,3,6,7],7],"expected":"[[2,2,3],[7]]","label":"candidates=[2,3,6,7], target=7"},{"args":[[2,3,5],8],"expected":"[[2,2,2,2],[2,3,3],[3,5]]","label":"candidates=[2,3,5], target=8"},{"args":[[2],1],"expected":"[]","label":"candidates=[2], target=1"},{"args":[[1],2],"expected":"[[1,1]]","label":"candidates=[1], target=2"},{"args":[[3,5,7,11,13],30],"expected":"[[11,11,3,5],[11,13,3,3],[11,3,3,3,3,7],[11,3,3,3,5,5],[11,5,7,7],[13,3,3,3,3,5],[13,3,7,7],[13,5,5,7],[3,3,3,3,3,3,3,3,3,3],[3,3,3,3,3,3,5,7],[3,3,3,3,3,5,5,5],[3,3,3,7,7,7],[3,3,5,5,7,7],[3,5,5,5,5,7],[5,5,5,5,5,5]]","label":"candidates=[3,5,7,11,13], target=30"}]}
```
- [ ] I solved it

:::hint
Backtrack with a `start` index: from position `start`, try each candidate `i ≥ start` and recurse with the **same** `i` (so it can be reused) and the reduced target. Never going back to earlier candidates prevents reordered duplicates. Sort first and stop the loop once a candidate exceeds the remaining target.
:::

:::solution
The `start` index enforces non-decreasing order inside each combination, so every set is generated exactly once. Sorting plus `break` prunes every candidate that's too big in a single comparison. The running time depends on the number of answers; pruning keeps the search close to that.

:::code
```python
def combination_sum(candidates, target):
    candidates.sort()
    result, current = [], []

    def backtrack(start, remaining):
        if remaining == 0:
            result.append(current[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] > remaining:
                break
            current.append(candidates[i])
            backtrack(i, remaining - candidates[i])
            current.pop()

    backtrack(0, target)
    return result
```
```c
#include <stdlib.h>
#include <string.h>

typedef struct { int** rows; int* cols; int count, cap; } Result;

static int cmp(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}

static void backtrack(int* c, int n, int start, int remaining, int* cur, int depth, Result* res) {
    if (remaining == 0) {
        if (res->count == res->cap) {
            res->cap *= 2;
            res->rows = realloc(res->rows, res->cap * sizeof(int*));
            res->cols = realloc(res->cols, res->cap * sizeof(int));
        }
        res->rows[res->count] = malloc((depth ? depth : 1) * sizeof(int));
        memcpy(res->rows[res->count], cur, depth * sizeof(int));
        res->cols[res->count++] = depth;
        return;
    }
    for (int i = start; i < n && c[i] <= remaining; i++) {   /* sorted: stop once too big */
        cur[depth] = c[i];
        backtrack(c, n, i, remaining - c[i], cur, depth + 1, res);   /* i, not i + 1: reuse allowed */
    }
}

int** combination_sum(int* candidates, int candidatesSize, int target, int* returnSize, int** returnColumnSizes) {
    qsort(candidates, candidatesSize, sizeof(int), cmp);
    Result res = {malloc(16 * sizeof(int*)), malloc(16 * sizeof(int)), 0, 16};
    int cur[512];
    backtrack(candidates, candidatesSize, 0, target, cur, 0, &res);
    *returnSize = res.count;
    *returnColumnSizes = res.cols;
    return res.rows;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

void backtrack(const vector<int>& c, size_t start, int remaining, vector<int>& cur, vector<vector<int>>& out) {
    if (remaining == 0) { out.push_back(cur); return; }
    for (size_t i = start; i < c.size() && c[i] <= remaining; i++) {
        cur.push_back(c[i]);
        backtrack(c, i, remaining - c[i], cur, out);
        cur.pop_back();
    }
}

vector<vector<int>> combinationSum(vector<int> candidates, int target) {
    sort(candidates.begin(), candidates.end());
    vector<vector<int>> out;
    vector<int> cur;
    backtrack(candidates, 0, target, cur, out);
    return out;
}
```
```java
import java.util.*;

class Solution {
    static List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> out = new ArrayList<>();
        backtrack(candidates, 0, target, new ArrayList<>(), out);
        return out;
    }

    static void backtrack(int[] c, int start, int remaining, List<Integer> cur, List<List<Integer>> out) {
        if (remaining == 0) { out.add(new ArrayList<>(cur)); return; }
        for (int i = start; i < c.length && c[i] <= remaining; i++) {
            cur.add(c[i]);
            backtrack(c, i, remaining - c[i], cur, out);
            cur.remove(cur.size() - 1);
        }
    }
}
```
```javascript
function combinationSum(candidates, target) {
  candidates.sort((a, b) => a - b);
  const out = [], cur = [];
  const backtrack = (start, remaining) => {
    if (remaining === 0) { out.push([...cur]); return; }
    for (let i = start; i < candidates.length && candidates[i] <= remaining; i++) {
      cur.push(candidates[i]);
      backtrack(i, remaining - candidates[i]);
      cur.pop();
    }
  };
  backtrack(0, target);
  return out;
}
```
:::
:::
:::

:::hard Candy
*Like LeetCode 135.*

Children stand in a line with `ratings`. Every child gets at least one candy, and a child with a **higher rating than a neighbour** must get **more candies than that neighbour**. Return the minimum total number of candies.

**Example:** `[1, 0, 2]` → `5` (2, 1, 2); `[1, 2, 2]` → `4` (1, 2, 1)

```playground Candy
def candy(ratings):
    # Write your solution here
    pass

# ---- tests ----
tests = [([1, 0, 2], 5), ([1, 2, 2], 4), ([1, 3, 2, 2, 1], 7), ([5], 1), ([1, 2, 3, 4, 5], 15), ([5, 4, 3, 2, 1], 15), ([1, 3, 4, 5, 2], 11)]
for ratings, want in tests:
    got = candy(list(ratings))
    print("✅" if got == want else "❌", f"candy({ratings}) = {got}, expected {want}")
```



```judge
{"py":"candy","params":[["ratings","int[]"]],"returns":"int","cases":[{"args":[[1,0,2]],"expected":"5","label":"ratings=[1,0,2]"},{"args":[[1,2,2]],"expected":"4","label":"ratings=[1,2,2]"},{"args":[[1,3,2,2,1]],"expected":"7","label":"ratings=[1,3,2,2,1]"},{"args":[[5]],"expected":"1","label":"ratings=[5]"},{"args":[[1,2,3,4,5]],"expected":"15","label":"ratings=[1,2,3,4,5]"},{"args":[[5,4,3,2,1]],"expected":"15","label":"ratings=[5,4,3,2,1]"},{"args":[[1,3,4,5,2]],"expected":"11","label":"ratings=[1,3,4,5,2]"}]}
```
- [ ] I solved it

:::hint
Handle each direction separately. Left to right: if a child beats their left neighbour, give them one more than that neighbour. Right to left: if they beat their right neighbour, make sure they have at least one more than that neighbour. Each child takes the **maximum** of the two requirements.
:::

:::solution
Two greedy passes. The left pass satisfies every "beats the left neighbour" rule with the fewest candies; the right pass satisfies "beats the right neighbour" while keeping the left-pass value with `max`, so both rules hold and nobody gets more than they need. **Time** $O(n)$, **space** $O(n)$.

:::code
```python
def candy(ratings):
    n = len(ratings)
    candies = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            candies[i] = candies[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            candies[i] = max(candies[i], candies[i + 1] + 1)
    return sum(candies)
```
```c
#include <stdlib.h>

int candy(const int *ratings, int n) {
    int *c = malloc(n * sizeof(int)), total = 0;
    for (int i = 0; i < n; i++) c[i] = 1;
    for (int i = 1; i < n; i++)
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (ratings[i] > ratings[i + 1] && c[i] < c[i + 1] + 1) c[i] = c[i + 1] + 1;
    for (int i = 0; i < n; i++) total += c[i];
    free(c);
    return total;
}
```
```cpp
#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

int candy(const vector<int>& ratings) {
    int n = ratings.size();
    vector<int> c(n, 1);
    for (int i = 1; i < n; i++)
        if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (ratings[i] > ratings[i + 1]) c[i] = max(c[i], c[i + 1] + 1);
    return accumulate(c.begin(), c.end(), 0);
}
```
```java
import java.util.*;

class Solution {
    static int candy(int[] ratings) {
        int n = ratings.length;
        int[] c = new int[n];
        Arrays.fill(c, 1);
        for (int i = 1; i < n; i++)
            if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
        for (int i = n - 2; i >= 0; i--)
            if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
        return Arrays.stream(c).sum();
    }
}
```
```javascript
function candy(ratings) {
  const n = ratings.length, c = new Array(n).fill(1);
  for (let i = 1; i < n; i++) if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
  for (let i = n - 2; i >= 0; i--) if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  return c.reduce((a, b) => a + b, 0);
}
```
:::
:::
:::

:::hard Sudoku Solver
*Like LeetCode 37.*

Fill a 9 × 9 Sudoku grid (`"."` marks an empty cell) so that every row, column and 3 × 3 box contains the digits 1–9 exactly once. Modify the board in place. The puzzle has exactly one solution.

```playground Sudoku Solver
def solve_sudoku(board):
    # Modify board in place. Write your solution here
    pass

# ---- tests ----
def valid_solution(b, original):
    for r in range(9):
        for c in range(9):
            if original[r][c] != "." and b[r][c] != original[r][c]: return False
    groups = [[b[r][c] for c in range(9)] for r in range(9)] + [[b[r][c] for r in range(9)] for c in range(9)]
    groups += [[b[br + r][bc + c] for r in range(3) for c in range(3)] for br in (0, 3, 6) for bc in (0, 3, 6)]
    return all(sorted(g) == list("123456789") for g in groups)
puzzles = [
    ["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"],
    ["..9748...", "7........", ".2.1.9...", "..7...24.", ".64.1.59.", ".98...3..", "...8.3.2.", "........6", "...2759.."],
    ["8........", "..36.....", ".7..9.2..", ".5...7...", "....457..", "...1...3.", "..1....68", "..85...1.", ".9....4.."],   # a famously hard one
]
for p in puzzles:
    board = [list(row) for row in p]
    solve_sudoku(board)
    print("✅" if valid_solution(board, [list(row) for row in p]) else "❌", "solved:", "".join(board[0]))
```



```judge
{"py":"solve_sudoku","params":[["board","char[][]"]],"returns":"void","inplace":0,"cases":[{"args":[[["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]],"expected":"[[\"5\",\"3\",\"4\",\"6\",\"7\",\"8\",\"9\",\"1\",\"2\"],[\"6\",\"7\",\"2\",\"1\",\"9\",\"5\",\"3\",\"4\",\"8\"],[\"1\",\"9\",\"8\",\"3\",\"4\",\"2\",\"5\",\"6\",\"7\"],[\"8\",\"5\",\"9\",\"7\",\"6\",\"1\",\"4\",\"2\",\"3\"],[\"4\",\"2\",\"6\",\"8\",\"5\",\"3\",\"7\",\"9\",\"1\"],[\"7\",\"1\",\"3\",\"9\",\"2\",\"4\",\"8\",\"5\",\"6\"],[\"9\",\"6\",\"1\",\"5\",\"3\",\"7\",\"2\",\"8\",\"4\"],[\"2\",\"8\",\"7\",\"4\",\"1\",\"9\",\"6\",\"3\",\"5\"],[\"3\",\"4\",\"5\",\"2\",\"8\",\"6\",\"1\",\"7\",\"9\"]]","label":"board=[[\"5\",\"3\",\".\",\".\",\"7\",\".\",\".\",\".\",\".\"],[\"6\",\".\"…"},{"args":[[[".",".","9","7","4","8",".",".","."],["7",".",".",".",".",".",".",".","."],[".","2",".","1",".","9",".",".","."],[".",".","7",".",".",".","2","4","."],[".","6","4",".","1",".","5","9","."],[".","9","8",".",".",".","3",".","."],[".",".",".","8",".","3",".","2","."],[".",".",".",".",".",".",".",".","6"],[".",".",".","2","7","5","9",".","."]]],"expected":"[[\"5\",\"1\",\"9\",\"7\",\"4\",\"8\",\"6\",\"3\",\"2\"],[\"7\",\"8\",\"3\",\"6\",\"5\",\"2\",\"4\",\"1\",\"9\"],[\"4\",\"2\",\"6\",\"1\",\"3\",\"9\",\"8\",\"7\",\"5\"],[\"3\",\"5\",\"7\",\"9\",\"8\",\"6\",\"2\",\"4\",\"1\"],[\"2\",\"6\",\"4\",\"3\",\"1\",\"7\",\"5\",\"9\",\"8\"],[\"1\",\"9\",\"8\",\"5\",\"2\",\"4\",\"3\",\"6\",\"7\"],[\"9\",\"7\",\"5\",\"8\",\"6\",\"3\",\"1\",\"2\",\"4\"],[\"8\",\"3\",\"2\",\"4\",\"9\",\"1\",\"7\",\"5\",\"6\"],[\"6\",\"4\",\"1\",\"2\",\"7\",\"5\",\"9\",\"8\",\"3\"]]","label":"board=[[\".\",\".\",\"9\",\"7\",\"4\",\"8\",\".\",\".\",\".\"],[\"7\",\".\"…"},{"args":[[["8",".",".",".",".",".",".",".","."],[".",".","3","6",".",".",".",".","."],[".","7",".",".","9",".","2",".","."],[".","5",".",".",".","7",".",".","."],[".",".",".",".","4","5","7",".","."],[".",".",".","1",".",".",".","3","."],[".",".","1",".",".",".",".","6","8"],[".",".","8","5",".",".",".","1","."],[".","9",".",".",".",".","4",".","."]]],"expected":"[[\"8\",\"1\",\"2\",\"7\",\"5\",\"3\",\"6\",\"4\",\"9\"],[\"9\",\"4\",\"3\",\"6\",\"8\",\"2\",\"1\",\"7\",\"5\"],[\"6\",\"7\",\"5\",\"4\",\"9\",\"1\",\"2\",\"8\",\"3\"],[\"1\",\"5\",\"4\",\"2\",\"3\",\"7\",\"8\",\"9\",\"6\"],[\"3\",\"6\",\"9\",\"8\",\"4\",\"5\",\"7\",\"2\",\"1\"],[\"2\",\"8\",\"7\",\"1\",\"6\",\"9\",\"5\",\"3\",\"4\"],[\"5\",\"2\",\"1\",\"9\",\"7\",\"4\",\"3\",\"6\",\"8\"],[\"4\",\"3\",\"8\",\"5\",\"2\",\"6\",\"9\",\"1\",\"7\"],[\"7\",\"9\",\"6\",\"3\",\"1\",\"8\",\"4\",\"5\",\"2\"]]","label":"board=[[\"8\",\".\",\".\",\".\",\".\",\".\",\".\",\".\",\".\"],[\".\",\".\"…"}]}
```
- [ ] I solved it

:::hint
Keep sets (or bitmasks) of the digits already used in each row, column and box, so checking a digit is $O(1)$. Find an empty cell, try each digit that's still allowed, recurse, and undo on failure. A big speed-up: always fill the empty cell with the **fewest** allowed digits first.
:::

:::solution
Backtracking with constant-time constraint checks, plus the "most constrained cell first" heuristic, which makes the famously hard third puzzle solve quickly. The worst case is exponential, but pruning keeps real puzzles fast. Bitmasks (bit `d` set means digit `d` is used) make the bookkeeping cheap in every language.

:::code
```python
def solve_sudoku(board):
    rows, cols, boxes = [0] * 9, [0] * 9, [0] * 9          # bitmasks of used digits
    empty = []
    for r in range(9):
        for c in range(9):
            if board[r][c] == ".":
                empty.append((r, c))
            else:
                bit = 1 << int(board[r][c])
                rows[r] |= bit; cols[c] |= bit; boxes[r // 3 * 3 + c // 3] |= bit

    def solve():
        if not empty:
            return True
        # pick the empty cell with the fewest options
        best, best_opts = None, None
        for i, (r, c) in enumerate(empty):
            used = rows[r] | cols[c] | boxes[r // 3 * 3 + c // 3]
            opts = [d for d in range(1, 10) if not used >> d & 1]
            if best_opts is None or len(opts) < len(best_opts):
                best, best_opts = i, opts
                if len(opts) <= 1:
                    break
        r, c = empty.pop(best)
        b = r // 3 * 3 + c // 3
        for d in best_opts:
            bit = 1 << d
            rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit; board[r][c] = str(d)
            if solve():
                return True
            rows[r] ^= bit; cols[c] ^= bit; boxes[b] ^= bit; board[r][c] = "."
        empty.insert(best, (r, c))
        return False

    solve()
```
```c
#include <stdbool.h>

static int rows[9], cols[9], boxes[9];       /* bit d set = digit d already used */

static int popcount(int x) { int n = 0; for (; x; x &= x - 1) n++; return n; }

static bool solve(char** board) {
    int best_r = -1, best_c = -1, best_count = 10, best_free = 0;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++) {
            if (board[r][c] != '.') continue;
            int free_digits = ~(rows[r] | cols[c] | boxes[r / 3 * 3 + c / 3]) & 0x3FE;   /* bits 1..9 */
            int count = popcount(free_digits);
            if (count < best_count) { best_count = count; best_r = r; best_c = c; best_free = free_digits; }
        }
    if (best_r < 0) return true;                       /* no empty cells left */
    int b = best_r / 3 * 3 + best_c / 3;
    for (int d = 1; d <= 9; d++) {
        if (!(best_free >> d & 1)) continue;
        int bit = 1 << d;
        rows[best_r] |= bit; cols[best_c] |= bit; boxes[b] |= bit; board[best_r][best_c] = '0' + d;
        if (solve(board)) return true;
        rows[best_r] ^= bit; cols[best_c] ^= bit; boxes[b] ^= bit; board[best_r][best_c] = '.';
    }
    return false;
}

void solve_sudoku(char** board, int boardSize, int* boardColSize) {
    for (int i = 0; i < 9; i++) rows[i] = cols[i] = boxes[i] = 0;
    for (int r = 0; r < 9; r++)
        for (int c = 0; c < 9; c++)
            if (board[r][c] != '.') {
                int bit = 1 << (board[r][c] - '0');
                rows[r] |= bit; cols[c] |= bit; boxes[r / 3 * 3 + c / 3] |= bit;
            }
    solve(board);
}
```
```cpp
#include <bitset>
#include <vector>
using namespace std;

class SudokuSolver {
    int rows[9] = {}, cols[9] = {}, boxes[9] = {};
    bool solve(vector<vector<char>>& board) {
        int bestR = -1, bestC = -1, bestCount = 10, bestFree = 0;
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                if (board[r][c] != '.') continue;
                int freeDigits = ~(rows[r] | cols[c] | boxes[r / 3 * 3 + c / 3]) & 0x3FE;
                int count = bitset<16>(freeDigits).count();
                if (count < bestCount) { bestCount = count; bestR = r; bestC = c; bestFree = freeDigits; }
            }
        if (bestR < 0) return true;
        int b = bestR / 3 * 3 + bestC / 3;
        for (int d = 1; d <= 9; d++) {
            if (!(bestFree >> d & 1)) continue;
            int bit = 1 << d;
            rows[bestR] |= bit; cols[bestC] |= bit; boxes[b] |= bit; board[bestR][bestC] = '0' + d;
            if (solve(board)) return true;
            rows[bestR] ^= bit; cols[bestC] ^= bit; boxes[b] ^= bit; board[bestR][bestC] = '.';
        }
        return false;
    }
public:
    void solveSudoku(vector<vector<char>>& board) {
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++)
                if (board[r][c] != '.') {
                    int bit = 1 << (board[r][c] - '0');
                    rows[r] |= bit; cols[c] |= bit; boxes[r / 3 * 3 + c / 3] |= bit;
                }
        solve(board);
    }
};

void solveSudoku(vector<vector<char>>& board) { SudokuSolver().solveSudoku(board); }
```
```java
class Solution {
    private final int[] rows = new int[9], cols = new int[9], boxes = new int[9];

    public void solveSudoku(char[][] board) {
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++)
                if (board[r][c] != '.') {
                    int bit = 1 << (board[r][c] - '0');
                    rows[r] |= bit; cols[c] |= bit; boxes[r / 3 * 3 + c / 3] |= bit;
                }
        solve(board);
    }

    private boolean solve(char[][] board) {
        int bestR = -1, bestC = -1, bestCount = 10, bestFree = 0;
        for (int r = 0; r < 9; r++)
            for (int c = 0; c < 9; c++) {
                if (board[r][c] != '.') continue;
                int free = ~(rows[r] | cols[c] | boxes[r / 3 * 3 + c / 3]) & 0x3FE;
                int count = Integer.bitCount(free);
                if (count < bestCount) { bestCount = count; bestR = r; bestC = c; bestFree = free; }
            }
        if (bestR < 0) return true;
        int b = bestR / 3 * 3 + bestC / 3;
        for (int d = 1; d <= 9; d++) {
            if ((bestFree >> d & 1) == 0) continue;
            int bit = 1 << d;
            rows[bestR] |= bit; cols[bestC] |= bit; boxes[b] |= bit; board[bestR][bestC] = (char) ('0' + d);
            if (solve(board)) return true;
            rows[bestR] ^= bit; cols[bestC] ^= bit; boxes[b] ^= bit; board[bestR][bestC] = '.';
        }
        return false;
    }
}
```
```javascript
function solveSudoku(board) {
  const rows = new Array(9).fill(0), cols = new Array(9).fill(0), boxes = new Array(9).fill(0);
  const boxOf = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (board[r][c] !== ".") {
        const bit = 1 << Number(board[r][c]);
        rows[r] |= bit; cols[c] |= bit; boxes[boxOf(r, c)] |= bit;
      }
  const popcount = (x) => { let n = 0; for (; x; x &= x - 1) n++; return n; };
  const solve = () => {
    let bestR = -1, bestC = -1, bestCount = 10, bestFree = 0;
    for (let r = 0; r < 9; r++)
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== ".") continue;
        const free = ~(rows[r] | cols[c] | boxes[boxOf(r, c)]) & 0x3fe;
        const count = popcount(free);
        if (count < bestCount) { bestCount = count; bestR = r; bestC = c; bestFree = free; }
      }
    if (bestR < 0) return true;
    const b = boxOf(bestR, bestC);
    for (let d = 1; d <= 9; d++) {
      if (!((bestFree >> d) & 1)) continue;
      const bit = 1 << d;
      rows[bestR] |= bit; cols[bestC] |= bit; boxes[b] |= bit; board[bestR][bestC] = String(d);
      if (solve()) return true;
      rows[bestR] ^= bit; cols[bestC] ^= bit; boxes[b] ^= bit; board[bestR][bestC] = ".";
    }
    return false;
  };
  solve();
}
```
:::
:::
:::
