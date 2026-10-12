---
title: Prefix Sums
minutes: 25
---

"What's the sum of `nums[i..j]`?" asked once costs $O(n)$. Asked a million times, that's too slow. **Prefix sums** do one $O(n)$ pass up front, then answer every range sum in $O(1)$.

## The idea

Let `prefix[i]` be the sum of the first `i` elements, with `prefix[0] = 0`:

```text
nums:    [ 3,  1,  4,  1,  5,  9]
prefix:  [0, 3,  4,  8,  9, 14, 23]
```

The sum of `nums[i..j]` (inclusive) is everything up to `j` minus everything before `i`:

$$\text{sum}(i, j) = \text{prefix}[j + 1] - \text{prefix}[i]$$

For `nums[2..4]` = 4 + 1 + 5 = 10: `prefix[5] - prefix[2]` = 14 - 4 = 10. ✓

:::code
```python
def build_prefix(nums):
    prefix = [0] * (len(nums) + 1)
    for i, x in enumerate(nums):
        prefix[i + 1] = prefix[i] + x
    return prefix

def range_sum(prefix, i, j):            # inclusive i..j, O(1)
    return prefix[j + 1] - prefix[i]

p = build_prefix([3, 1, 4, 1, 5, 9])
print(range_sum(p, 2, 4), range_sum(p, 0, 5))   # 10 23
```
```c
#include <stdio.h>

/* prefix must have room for n + 1 values. */
void build_prefix(const int *nums, int n, long long *prefix) {
    prefix[0] = 0;
    for (int i = 0; i < n; i++) prefix[i + 1] = prefix[i] + nums[i];
}

long long range_sum(const long long *prefix, int i, int j) { return prefix[j + 1] - prefix[i]; }

int main(void) {
    int nums[] = {3, 1, 4, 1, 5, 9};
    long long prefix[7];
    build_prefix(nums, 6, prefix);
    printf("%lld %lld\n", range_sum(prefix, 2, 4), range_sum(prefix, 0, 5));   /* 10 23 */
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

struct PrefixSums {
    vector<long long> prefix;
    explicit PrefixSums(const vector<int>& nums) : prefix(nums.size() + 1, 0) {
        for (size_t i = 0; i < nums.size(); i++) prefix[i + 1] = prefix[i] + nums[i];
    }
    long long sum(int i, int j) const { return prefix[j + 1] - prefix[i]; }   // inclusive
};

int main() {
    PrefixSums p({3, 1, 4, 1, 5, 9});
    cout << p.sum(2, 4) << " " << p.sum(0, 5) << "\n";   // 10 23
}
```
```java
public class Main {
    static long[] buildPrefix(int[] nums) {
        long[] prefix = new long[nums.length + 1];
        for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
        return prefix;
    }

    static long rangeSum(long[] prefix, int i, int j) { return prefix[j + 1] - prefix[i]; }

    public static void main(String[] args) {
        long[] p = buildPrefix(new int[]{3, 1, 4, 1, 5, 9});
        System.out.println(rangeSum(p, 2, 4) + " " + rangeSum(p, 0, 5));   // 10 23
    }
}
```
```javascript
function buildPrefix(nums) {
  const prefix = new Array(nums.length + 1).fill(0);
  nums.forEach((x, i) => (prefix[i + 1] = prefix[i] + x));
  return prefix;
}

const rangeSum = (prefix, i, j) => prefix[j + 1] - prefix[i];

const p = buildPrefix([3, 1, 4, 1, 5, 9]);
console.log(rangeSum(p, 2, 4), rangeSum(p, 0, 5));   // 10 23
```
:::

The extra leading 0 removes an annoying special case: the sum starting at index 0 is just `prefix[j + 1] - prefix[0]`.

## Prefix sums + hashing: counting subarrays

**How many subarrays sum to exactly `k`?** A subarray `nums[i..j]` sums to `k` exactly when `prefix[j + 1] - prefix[i] == k`, that is, when an **earlier prefix** equals `current - k`. Keep a hash map of how many times each prefix sum has occurred:

```playground Subarrays that sum to k
def subarray_sum_count(nums, k):
    seen = {0: 1}          # the empty prefix, so subarrays starting at index 0 count
    total = count = 0
    for x in nums:
        total += x
        count += seen.get(total - k, 0)      # earlier prefixes that make a sum of k
        seen[total] = seen.get(total, 0) + 1
    return count

print(subarray_sum_count([1, 1, 1], 2))         # 2
print(subarray_sum_count([1, 2, 3, -3, 3], 3))  # 5: [1,2], [1,2,3,-3], [3], [3,-3,3], [3]
```

$O(n)$ time, and unlike the sliding window, it works with **negative numbers**.

## 2D prefix sums

For a grid, let `P[r][c]` be the sum of the rectangle from `(0, 0)` to `(r - 1, c - 1)`. Then any rectangle sum takes four lookups:

$$\text{sum}(r_1, c_1, r_2, c_2) = P[r_2+1][c_2+1] - P[r_1][c_2+1] - P[r_2+1][c_1] + P[r_1][c_1]$$

Subtracting the strip above and the strip to the left removes the top-left corner twice, so it's added back once (inclusion–exclusion).

```playground 2D range sums
grid = [
    [3, 0, 1, 4],
    [5, 6, 3, 2],
    [1, 2, 0, 1],
]
R, C = len(grid), len(grid[0])
P = [[0] * (C + 1) for _ in range(R + 1)]
for r in range(R):
    for c in range(C):
        P[r + 1][c + 1] = grid[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]

def rect_sum(r1, c1, r2, c2):
    return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1]

print(rect_sum(1, 1, 2, 2))   # 6 + 3 + 2 + 0 = 11
print(rect_sum(0, 0, 2, 3))   # whole grid = 28
```

## Difference arrays: the reverse trick

To **add** a value to a whole range many times, record `+v` at the start and `-v` just after the end, then take a prefix sum once at the end. Each range update becomes $O(1)$:

```playground Range updates with a difference array
n = 8
diff = [0] * (n + 1)
updates = [(1, 4, 10), (3, 6, 5), (0, 7, 1)]   # add v to every index in [l, r]
for l, r, v in updates:
    diff[l] += v
    diff[r + 1] -= v

result, running = [], 0
for i in range(n):
    running += diff[i]
    result.append(running)
print(result)   # [1, 11, 11, 16, 16, 6, 6, 1]
```

```quiz
? With prefix = [0, 3, 4, 8, 9, 14, 23], what's the sum of nums[1..3]?
- 8
+ 6
- 9
> prefix[4] − prefix[1] = 9 − 3 = 6 (that's 1 + 4 + 1).

? Why does the "subarray sum equals k" method start with seen = {0: 1}?
+ So subarrays that start at index 0 are counted
- To avoid dividing by zero
- Because k is never 0
> A prefix equal to k means the whole prefix is a valid subarray; it pairs with the empty prefix 0.

? What's the cost of answering q range-sum queries on an array of n numbers with prefix sums?
- O(n × q)
+ O(n + q)
- O(q log n)
> O(n) to build, then O(1) per query.
```
