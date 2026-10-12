---
title: Problem Set: Arrays & Strings
minutes: 120
---

Every problem here falls to one of this module's patterns: **two pointers**, **sliding window** or **prefix sums**. Before coding, decide which one and why.

:::easy Best Time to Buy and Sell Stock
*Like LeetCode 121.*

`prices[i]` is a stock's price on day `i`. Choose one day to buy and a **later** day to sell. Return the maximum profit, or `0` if no profit is possible.

**Example:** `[7, 1, 5, 3, 6, 4]` → `5` (buy at 1, sell at 6)

```playground Best Time to Buy and Sell Stock
def max_profit(prices):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([7, 1, 5, 3, 6, 4], 5),
    ([7, 6, 4, 3, 1], 0),
    ([2, 4, 1], 2),
    ([1], 0),
    ([3, 3, 5, 0, 0, 3, 1, 4], 4),
]
for prices, want in tests:
    got = max_profit(list(prices))
    print("✅" if got == want else "❌", f"max_profit({prices}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
If you sell on day `i`, the best day to have bought is the **cheapest day before `i`**. Track the minimum price seen so far as you scan.
:::

:::solution
One pass: keep the lowest price so far, and at each day compute the profit of selling today. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def max_profit(prices):
    lowest, best = float("inf"), 0
    for p in prices:
        lowest = min(lowest, p)
        best = max(best, p - lowest)
    return best
```
```c
int max_profit(const int *prices, int n) {
    int lowest = prices[0], best = 0;
    for (int i = 1; i < n; i++) {
        if (prices[i] < lowest) lowest = prices[i];
        else if (prices[i] - lowest > best) best = prices[i] - lowest;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

int maxProfit(const vector<int>& prices) {
    int lowest = INT_MAX, best = 0;
    for (int p : prices) {
        lowest = min(lowest, p);
        best = max(best, p - lowest);
    }
    return best;
}
```
```java
class Solution {
    static int maxProfit(int[] prices) {
        int lowest = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            lowest = Math.min(lowest, p);
            best = Math.max(best, p - lowest);
        }
        return best;
    }
}
```
```javascript
function maxProfit(prices) {
  let lowest = Infinity, best = 0;
  for (const p of prices) {
    lowest = Math.min(lowest, p);
    best = Math.max(best, p - lowest);
  }
  return best;
}
```
:::
:::
:::

:::easy Move Zeroes
*Like LeetCode 283.*

Move every `0` in `nums` to the end **in place**, keeping the order of the non-zero elements.

**Example:** `[0, 1, 0, 3, 12]` → `[1, 3, 12, 0, 0]`

```playground Move Zeroes
def move_zeroes(nums):
    # Modify nums in place. Write your solution here
    pass

# ---- tests ----
tests = [
    ([0, 1, 0, 3, 12], [1, 3, 12, 0, 0]),
    ([0], [0]),
    ([1, 2, 3], [1, 2, 3]),
    ([0, 0, 1], [1, 0, 0]),
    ([4, 0, 5, 0, 0, 6], [4, 5, 6, 0, 0, 0]),
]
for nums, want in tests:
    got = list(nums)
    move_zeroes(got)
    print("✅" if got == want else "❌", f"move_zeroes({nums}) -> {got}, expected {want}")
```

- [ ] I solved it

:::hint
Read/write pointers: copy each non-zero element to position `write`, then fill everything after `write` with zeros. Or swap as you go.
:::

:::solution
Scan with `read`; every non-zero value is swapped into position `write`, which then advances. Zeros naturally collect behind. **Time** $O(n)$, **space** $O(1)$, and the relative order of non-zero values is preserved.

:::code
```python
def move_zeroes(nums):
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1
```
```c
void move_zeroes(int *nums, int n) {
    int write = 0;
    for (int read = 0; read < n; read++) {
        if (nums[read] != 0) {
            int t = nums[write];
            nums[write++] = nums[read];
            nums[read] = t;
        }
    }
}
```
```cpp
#include <utility>
#include <vector>
using namespace std;

void moveZeroes(vector<int>& nums) {
    int write = 0;
    for (size_t read = 0; read < nums.size(); read++)
        if (nums[read] != 0) swap(nums[write++], nums[read]);
}
```
```java
class Solution {
    static void moveZeroes(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != 0) {
                int t = nums[write];
                nums[write++] = nums[read];
                nums[read] = t;
            }
        }
    }
}
```
```javascript
function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
}
```
:::
:::
:::

:::medium Container With Most Water
*Like LeetCode 11.*

`height[i]` is the height of a vertical line at position `i`. Choose two lines that, together with the x-axis, hold the most water. The water held by lines `i < j` is `min(height[i], height[j]) × (j - i)`. Return the maximum.

**Example:** `[1, 8, 6, 2, 5, 4, 8, 3, 7]` → `49` (lines at index 1 and 8: min(8, 7) × 7)

```playground Container With Most Water
def max_area(height):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(3)
big = [random.randint(0, 10_000) for _ in range(100_000)]
tests = [
    ([1, 8, 6, 2, 5, 4, 8, 3, 7], 49),
    ([1, 1], 1),
    ([4, 3, 2, 1, 4], 16),
    ([1, 2, 1], 2),
]
for h, want in tests:
    got = max_area(list(h))
    print("✅" if got == want else "❌", f"max_area({h}) = {got}, expected {want}")
got = max_area(big)
print("✅" if isinstance(got, int) and got > 0 else "❌", f"100,000 lines handled: {got}")
```

- [ ] I solved it

:::hint
Start with the widest container: pointers at both ends. Moving the **taller** line inward can never help: the width shrinks and the height is still limited by the shorter line. So which pointer should move?
:::

:::solution
Two pointers from both ends; compute the area, then move the pointer at the **shorter** line inward. Any container using the shorter line with a closer partner is narrower and no taller, so the shorter line has already given its best answer and can be discarded. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def max_area(height):
    lo, hi, best = 0, len(height) - 1, 0
    while lo < hi:
        best = max(best, min(height[lo], height[hi]) * (hi - lo))
        if height[lo] < height[hi]:
            lo += 1
        else:
            hi -= 1
    return best
```
```c
int max_area(const int *height, int n) {
    int lo = 0, hi = n - 1, best = 0;
    while (lo < hi) {
        int h = height[lo] < height[hi] ? height[lo] : height[hi];
        if (h * (hi - lo) > best) best = h * (hi - lo);
        if (height[lo] < height[hi]) lo++;
        else hi--;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

int maxArea(const vector<int>& height) {
    int lo = 0, hi = (int)height.size() - 1, best = 0;
    while (lo < hi) {
        best = max(best, min(height[lo], height[hi]) * (hi - lo));
        if (height[lo] < height[hi]) lo++;
        else hi--;
    }
    return best;
}
```
```java
class Solution {
    static int maxArea(int[] height) {
        int lo = 0, hi = height.length - 1, best = 0;
        while (lo < hi) {
            best = Math.max(best, Math.min(height[lo], height[hi]) * (hi - lo));
            if (height[lo] < height[hi]) lo++;
            else hi--;
        }
        return best;
    }
}
```
```javascript
function maxArea(height) {
  let lo = 0, hi = height.length - 1, best = 0;
  while (lo < hi) {
    best = Math.max(best, Math.min(height[lo], height[hi]) * (hi - lo));
    if (height[lo] < height[hi]) lo++;
    else hi--;
  }
  return best;
}
```
:::
:::
:::

:::medium Longest Substring Without Repeating Characters
*Like LeetCode 3.*

Return the length of the longest substring of `s` with no repeated characters.

**Examples:** `"abcabcbb"` → `3` (`"abc"`), `"bbbbb"` → `1`, `"pwwkew"` → `3` (`"wke"`)

```playground Longest Substring Without Repeating Characters
def length_of_longest_substring(s):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ("abcabcbb", 3),
    ("bbbbb", 1),
    ("pwwkew", 3),
    ("", 0),
    ("dvdf", 3),
    ("abba", 2),
    ("abcdefghijklmnopqrstuvwxyz" * 1000, 26),
]
for s, want in tests:
    got = length_of_longest_substring(s)
    label = s if len(s) < 30 else f"<{len(s)} chars>"
    print("✅" if got == want else "❌", f"length_of_longest_substring({label!r}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Sliding window. Remember the **last index** where each character was seen. When `s[right]` was last seen inside the current window, jump `left` to just after that position.
:::

:::solution
Keep `last[ch]` = the most recent index of each character. When the new character was seen at or after `left`, the window must start after that occurrence. `left` never moves backwards (the `"abba"` test catches that bug). **Time** $O(n)$, **space** $O(\text{alphabet size})$.

:::code
```python
def length_of_longest_substring(s):
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
```
```c
#include <string.h>

int length_of_longest_substring(const char *s) {
    int last[256];
    for (int i = 0; i < 256; i++) last[i] = -1;
    int left = 0, best = 0, n = (int)strlen(s);
    for (int right = 0; right < n; right++) {
        unsigned char ch = (unsigned char)s[right];
        if (last[ch] >= left) left = last[ch] + 1;
        last[ch] = right;
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <string>
#include <vector>
using namespace std;

int lengthOfLongestSubstring(const string& s) {
    vector<int> last(256, -1);
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        unsigned char ch = s[right];
        if (last[ch] >= left) left = last[ch] + 1;
        last[ch] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
```
```java
import java.util.*;

class Solution {
    static int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            Integer prev = last.get(ch);
            if (prev != null && prev >= left) left = prev + 1;
            last.put(ch, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
```
```javascript
function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const prev = last.get(s[right]);
    if (prev !== undefined && prev >= left) left = prev + 1;
    last.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```
:::
:::
:::

:::hard Trapping Rain Water
*Like LeetCode 42.*

`height[i]` is the height of a bar of width 1. After it rains, how much water is trapped between the bars?

**Example:** `[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]` → `6`

```playground Trapping Rain Water
def trap(height):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(11)
big = [random.randint(0, 1000) for _ in range(100_000)]
def reference(h):   # O(n) with prefix and suffix maxima
    n = len(h)
    if n == 0: return 0
    lm, rm = [0] * n, [0] * n
    lm[0], rm[-1] = h[0], h[-1]
    for i in range(1, n): lm[i] = max(lm[i - 1], h[i])
    for i in range(n - 2, -1, -1): rm[i] = max(rm[i + 1], h[i])
    return sum(min(lm[i], rm[i]) - h[i] for i in range(n))
tests = [
    ([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], 6),
    ([4, 2, 0, 3, 2, 5], 9),
    ([], 0),
    ([3, 0, 3], 3),
    ([1, 2, 3, 4], 0),
    (big, reference(big)),
]
for h, want in tests:
    got = trap(list(h))
    label = h if len(h) < 20 else f"[{len(h)} bars]"
    print("✅" if got == want else "❌", f"trap({label}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
The water above bar `i` is `min(tallest bar to its left, tallest bar to its right) - height[i]`. You could precompute both maxima in two arrays. For $O(1)$ space: with pointers at both ends, the side with the **smaller** running maximum is the one whose water level you already know for sure.
:::

:::solution
Two pointers with `left_max` and `right_max`. If `left_max < right_max`, the water at `lo` is limited by `left_max`: there's definitely a taller bar somewhere on the right, so `left_max - height[lo]` is exact. Add it and move `lo`. Otherwise do the same on the right. **Time** $O(n)$, **space** $O(1)$. (The test's `reference` function shows the simpler $O(n)$-space version with prefix and suffix maxima.)

:::code
```python
def trap(height):
    lo, hi = 0, len(height) - 1
    left_max = right_max = water = 0
    while lo < hi:
        left_max = max(left_max, height[lo])
        right_max = max(right_max, height[hi])
        if left_max < right_max:
            water += left_max - height[lo]
            lo += 1
        else:
            water += right_max - height[hi]
            hi -= 1
    return water
```
```c
long long trap(const int *height, int n) {
    int lo = 0, hi = n - 1, left_max = 0, right_max = 0;
    long long water = 0;
    while (lo < hi) {
        if (height[lo] > left_max) left_max = height[lo];
        if (height[hi] > right_max) right_max = height[hi];
        if (left_max < right_max) water += left_max - height[lo++];
        else water += right_max - height[hi--];
    }
    return water;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

long long trap(const vector<int>& height) {
    int lo = 0, hi = (int)height.size() - 1, leftMax = 0, rightMax = 0;
    long long water = 0;
    while (lo < hi) {
        leftMax = max(leftMax, height[lo]);
        rightMax = max(rightMax, height[hi]);
        if (leftMax < rightMax) water += leftMax - height[lo++];
        else water += rightMax - height[hi--];
    }
    return water;
}
```
```java
class Solution {
    static long trap(int[] height) {
        int lo = 0, hi = height.length - 1, leftMax = 0, rightMax = 0;
        long water = 0;
        while (lo < hi) {
            leftMax = Math.max(leftMax, height[lo]);
            rightMax = Math.max(rightMax, height[hi]);
            if (leftMax < rightMax) water += leftMax - height[lo++];
            else water += rightMax - height[hi--];
        }
        return water;
    }
}
```
```javascript
function trap(height) {
  let lo = 0, hi = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (lo < hi) {
    leftMax = Math.max(leftMax, height[lo]);
    rightMax = Math.max(rightMax, height[hi]);
    if (leftMax < rightMax) water += leftMax - height[lo++];
    else water += rightMax - height[hi--];
  }
  return water;
}
```
:::
:::
:::

:::hard Minimum Window Substring
*Like LeetCode 76.*

Given strings `s` and `t`, return the **shortest substring of `s`** that contains every character of `t` (including duplicates). Return `""` if there's none. If several are equally short, return the leftmost.

**Example:** `s = "ADOBECODEBANC", t = "ABC"` → `"BANC"`

```playground Minimum Window Substring
def min_window(s, t):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ("ADOBECODEBANC", "ABC", "BANC"),
    ("a", "a", "a"),
    ("a", "aa", ""),
    ("aa", "aa", "aa"),
    ("ab", "b", "b"),
    ("cabwefgewcwaefgcf", "cae", "cwae"),
    ("x" * 50_000 + "abc" + "y" * 50_000, "cba", "abc"),
]
for s, t, want in tests:
    got = min_window(s, t)
    label = s if len(s) < 30 else f"<{len(s)} chars>"
    print("✅" if got == want else "❌", f"min_window({label!r}, {t!r}) = {got!r}, expected {want!r}")
```

- [ ] I solved it

:::hint
Count what `t` needs. Grow the window on the right; keep a counter `missing` of how many required characters are still not covered. When `missing` hits 0, the window is valid: shrink from the left as far as possible while it stays valid, recording the best window.
:::

:::solution
`need[ch]` holds how many more of `ch` the window needs (it goes negative for extras). `missing` starts at `len(t)`. Adding a character that was still needed decreases `missing`. When `missing == 0`, record the window, then remove `s[left]`: if that makes it needed again, `missing` goes back up and we resume growing. Each index enters and leaves the window once: **time** $O(|s| + |t|)$, **space** $O(\text{alphabet})$.

:::code
```python
def min_window(s, t):
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    missing = len(t)
    left = 0
    best_start, best_len = 0, float("inf")
    for right, ch in enumerate(s):
        if need.get(ch, 0) > 0:
            missing -= 1
        need[ch] = need.get(ch, 0) - 1
        while missing == 0:
            if right - left + 1 < best_len:
                best_start, best_len = left, right - left + 1
            out = s[left]
            need[out] += 1
            if need[out] > 0:
                missing += 1
            left += 1
    return "" if best_len == float("inf") else s[best_start:best_start + best_len]
```
```c
#include <stdlib.h>
#include <string.h>

/* Returns a newly allocated string; the caller must free() it. */
char *min_window(const char *s, const char *t) {
    int need[256] = {0};
    int missing = (int)strlen(t), n = (int)strlen(s);
    for (const char *p = t; *p; p++) need[(unsigned char)*p]++;
    int left = 0, best_start = 0, best_len = n + 1;
    for (int right = 0; right < n; right++) {
        if (need[(unsigned char)s[right]]-- > 0) missing--;
        while (missing == 0) {
            if (right - left + 1 < best_len) { best_start = left; best_len = right - left + 1; }
            if (++need[(unsigned char)s[left++]] > 0) missing++;
        }
    }
    if (best_len > n) best_len = 0;
    char *out = malloc(best_len + 1);
    memcpy(out, s + best_start, best_len);
    out[best_len] = '\0';
    return out;
}
```
```cpp
#include <cstdint>
#include <string>
#include <vector>
using namespace std;

string minWindow(const string& s, const string& t) {
    vector<int> need(256, 0);
    for (unsigned char ch : t) need[ch]++;
    int missing = t.size(), left = 0, bestStart = 0, bestLen = INT32_MAX;
    for (int right = 0; right < (int)s.size(); right++) {
        if (need[(unsigned char)s[right]]-- > 0) missing--;
        while (missing == 0) {
            if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
            if (++need[(unsigned char)s[left++]] > 0) missing++;
        }
    }
    return bestLen == INT32_MAX ? "" : s.substr(bestStart, bestLen);
}
```
```java
class Solution {
    static String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char ch : t.toCharArray()) need[ch]++;
        int missing = t.length(), left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            if (need[s.charAt(right)]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
                if (++need[s.charAt(left++)] > 0) missing++;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}
```
```javascript
function minWindow(s, t) {
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  let missing = t.length, left = 0, bestStart = 0, bestLen = Infinity;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if ((need.get(ch) ?? 0) > 0) missing--;
    need.set(ch, (need.get(ch) ?? 0) - 1);
    while (missing === 0) {
      if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
      const out = s[left++];
      need.set(out, need.get(out) + 1);
      if (need.get(out) > 0) missing++;
    }
  }
  return bestLen === Infinity ? "" : s.slice(bestStart, bestStart + bestLen);
}
```
:::
:::
:::
