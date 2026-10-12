---
title: The Sliding Window Pattern
minutes: 30
---

Many problems ask about **contiguous** subarrays or substrings: the longest one with some property, the best sum of length `k`, the shortest one containing something. Checking every subarray is $O(n^2)$ or worse. A **sliding window** keeps a range `[left, right]` and updates it incrementally, usually in $O(n)$.

## Fixed-size windows

**Maximum sum of any `k` consecutive elements.** Recomputing each window's sum costs $O(k)$, for $O(nk)$ total. Instead, slide: add the element entering on the right, subtract the one leaving on the left.

:::code
```python
def max_window_sum(nums, k):
    window = sum(nums[:k])
    best = window
    for right in range(k, len(nums)):
        window += nums[right] - nums[right - k]   # one in, one out
        best = max(best, window)
    return best

print(max_window_sum([2, 1, 5, 1, 3, 2], 3))   # 9: [5, 1, 3]
```
```c
#include <stdio.h>

long long max_window_sum(const int *nums, int n, int k) {
    long long window = 0;
    for (int i = 0; i < k; i++) window += nums[i];
    long long best = window;
    for (int right = k; right < n; right++) {
        window += nums[right] - nums[right - k];
        if (window > best) best = window;
    }
    return best;
}

int main(void) {
    int nums[] = {2, 1, 5, 1, 3, 2};
    printf("%lld\n", max_window_sum(nums, 6, 3));   /* 9 */
    return 0;
}
```
```cpp
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

long long maxWindowSum(const vector<int>& nums, int k) {
    long long window = 0;
    for (int i = 0; i < k; i++) window += nums[i];
    long long best = window;
    for (size_t right = k; right < nums.size(); right++) {
        window += nums[right] - nums[right - k];
        best = max(best, window);
    }
    return best;
}

int main() { cout << maxWindowSum({2, 1, 5, 1, 3, 2}, 3) << "\n"; }   // 9
```
```java
public class Main {
    static long maxWindowSum(int[] nums, int k) {
        long window = 0;
        for (int i = 0; i < k; i++) window += nums[i];
        long best = window;
        for (int right = k; right < nums.length; right++) {
            window += nums[right] - nums[right - k];
            best = Math.max(best, window);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(maxWindowSum(new int[]{2, 1, 5, 1, 3, 2}, 3));   // 9
    }
}
```
```javascript
function maxWindowSum(nums, k) {
  let window = 0;
  for (let i = 0; i < k; i++) window += nums[i];
  let best = window;
  for (let right = k; right < nums.length; right++) {
    window += nums[right] - nums[right - k];
    best = Math.max(best, window);
  }
  return best;
}

console.log(maxWindowSum([2, 1, 5, 1, 3, 2], 3));   // 9
```
:::

## Variable-size windows

Here the window **grows** on the right until it breaks a rule, then **shrinks** from the left until the rule holds again. The template:

```text
left = 0
for right in range(n):
    add nums[right] to the window
    while the window is invalid:
        remove nums[left] from the window
        left += 1
    the window [left, right] is valid: update the answer
```

`right` moves $n$ times and `left` moves at most $n$ times **in total** (it never goes back), so the whole thing is $O(n)$, even though there's a loop inside a loop.

**Longest substring with at most `k` distinct characters:**

:::code
```python
def longest_k_distinct(s, k):
    counts = {}
    left = best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1        # grow
        while len(counts) > k:                    # invalid: too many distinct
            out = s[left]
            counts[out] -= 1
            if counts[out] == 0:
                del counts[out]
            left += 1                             # shrink
        best = max(best, right - left + 1)
    return best

print(longest_k_distinct("eceba", 2))      # 3: "ece"
print(longest_k_distinct("aabbcc", 1))     # 2
```
```c
#include <stdio.h>
#include <string.h>

/* Assumes ASCII text: a 128-entry array replaces the hash map. */
int longest_k_distinct(const char *s, int k) {
    int counts[128] = {0}, distinct = 0, left = 0, best = 0, n = (int)strlen(s);
    for (int right = 0; right < n; right++) {
        if (counts[(int)s[right]]++ == 0) distinct++;
        while (distinct > k)
            if (--counts[(int)s[left++]] == 0) distinct--;
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}

int main(void) {
    printf("%d %d\n", longest_k_distinct("eceba", 2), longest_k_distinct("aabbcc", 1));   /* 3 2 */
    return 0;
}
```
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

int longestKDistinct(const string& s, int k) {
    unordered_map<char, int> counts;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        counts[s[right]]++;
        while ((int)counts.size() > k) {
            if (--counts[s[left]] == 0) counts.erase(s[left]);
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}

int main() { cout << longestKDistinct("eceba", 2) << " " << longestKDistinct("aabbcc", 1) << "\n"; }
```
```java
import java.util.*;

public class Main {
    static int longestKDistinct(String s, int k) {
        Map<Character, Integer> counts = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            counts.merge(s.charAt(right), 1, Integer::sum);
            while (counts.size() > k) {
                char out = s.charAt(left++);
                if (counts.merge(out, -1, Integer::sum) == 0) counts.remove(out);
            }
            best = Math.max(best, right - left + 1);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(longestKDistinct("eceba", 2) + " " + longestKDistinct("aabbcc", 1));   // 3 2
    }
}
```
```javascript
function longestKDistinct(s, k) {
  const counts = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    counts.set(s[right], (counts.get(s[right]) ?? 0) + 1);
    while (counts.size > k) {
      const out = s[left++];
      counts.set(out, counts.get(out) - 1);
      if (counts.get(out) === 0) counts.delete(out);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

console.log(longestKDistinct("eceba", 2), longestKDistinct("aabbcc", 1));   // 3 2
```
:::

## Longest vs shortest

- **Longest valid window:** update the answer **after** shrinking (the window is valid there).
- **Shortest window that satisfies something** (for example, "sum at least `target`"): shrink **while** it's still satisfied, and update the answer **inside** the shrinking loop.

```playground Shortest subarray with sum ≥ target
def min_len_sum_at_least(nums, target):
    left = total = 0
    best = float("inf")
    for right, x in enumerate(nums):
        total += x
        while total >= target:                 # still satisfied: record, then try smaller
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float("inf") else best

print(min_len_sum_at_least([2, 3, 1, 2, 4, 3], 7))   # 2: [4, 3]
print(min_len_sum_at_least([1, 1, 1], 10))           # 0: impossible
```

:::warning Windows need monotonic rules
Shrinking only works if removing elements from the left can't make an invalid window valid again, and adding elements can't make a "too big" window smaller. Sums of **positive** numbers and counts of distinct characters behave this way. Sums with **negative** numbers don't; those need prefix sums (next lesson) instead.
:::

```quiz
? Why is the variable sliding window O(n) despite the inner while loop?
- The inner loop runs at most once
+ left only moves forward, so it moves at most n times in total
- Hash maps make it O(1)
> Total pointer movement is at most 2n.

? For "longest window satisfying X", when do you update the answer?
+ After shrinking, when the window is valid again
- Before adding the new element
- Only at the very end
> After shrinking, [left, right] is the longest valid window ending at right.

? Which problem can't use a simple sliding window?
- Max sum of k consecutive elements
+ Shortest subarray with sum ≥ k when the array has negative numbers
- Longest substring with at most 2 distinct characters
> With negatives, shrinking can increase the sum, so the window rule isn't monotonic.
```
