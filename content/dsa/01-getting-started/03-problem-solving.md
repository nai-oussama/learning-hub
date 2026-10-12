---
title: A Method for Solving Any Problem
minutes: 30
---

Strong problem solvers aren't magicians. They follow a process, and when they get stuck, the process tells them what to try next. Here's the one we'll use for every problem in this course.

## The six steps

1. **Understand.** Restate the problem in your own words. What exactly is the input? What exactly must you return?
2. **Examples.** Work through two or three examples by hand, including an edge case (empty input, one element, duplicates, negative numbers).
3. **Brute force.** Find *any* correct solution, however slow. Say its complexity out loud.
4. **Optimize.** Look for repeated work. Could a different data structure, sorting, or a clever observation remove it?
5. **Code.** Write it cleanly, with good names. Small helper functions beat one giant one.
6. **Test.** Run your examples, then the edge cases. Trace through the code by hand if anything fails.

Most beginners jump from step 1 to step 5. Steps 2 to 4 are where solutions come from.

## A worked example

> Given a list of integers, return the value that appears **most often**. If there's a tie, return the smallest one.

**Understand.** Input: a non-empty list of integers. Output: one integer.

**Examples.** `[3, 1, 3, 2, 1, 3]` → `3` (appears three times). `[5, 4, 4, 5]` → `4` (tie between 4 and 5; 4 is smaller). `[7]` → `7`.

**Brute force.** For each value, count how many times it appears by scanning the whole list. That's a loop inside a loop: about $n \times n$ steps, written $O(n^2)$.

**Optimize.** The repeated work is counting the same value again and again. Count everything **once** in a hash map: value → count. Then pick the best entry. That's $O(n)$.

```playground From brute force to optimized
def most_frequent_brute(nums):
    best, best_count = None, 0
    for x in nums:
        count = 0
        for y in nums:                 # scan everything again for every x: O(n^2)
            if y == x:
                count += 1
        if count > best_count or (count == best_count and x < best):
            best, best_count = x, count
    return best

def most_frequent(nums):
    counts = {}
    for x in nums:                     # one pass to count: O(n)
        counts[x] = counts.get(x, 0) + 1
    return min(counts, key=lambda x: (-counts[x], x))   # most frequent, then smallest

for nums in ([3, 1, 3, 2, 1, 3], [5, 4, 4, 5], [7]):
    print(nums, "->", most_frequent_brute(nums), most_frequent(nums))

import random, time
big = [random.randint(0, 1000) for _ in range(3000)]
for f in (most_frequent_brute, most_frequent):
    t = time.perf_counter(); f(big); print(f"{f.__name__:<20} {time.perf_counter() - t:.4f}s")
```

Here's the optimized version in every language:

:::code
```python
def most_frequent(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    best = None
    for x, c in counts.items():
        if best is None or c > counts[best] or (c == counts[best] and x < best):
            best = x
    return best
```
```c
#include <stdlib.h>

/* C has no built-in hash map. When values are in a known small range (here 0..max_value),
   a plain array of counters does the same job. Module 5 builds a real hash map. */
int most_frequent(const int *nums, int n, int max_value) {
    int *counts = calloc(max_value + 1, sizeof(int));
    for (int i = 0; i < n; i++) counts[nums[i]]++;
    int best = 0;
    for (int v = 1; v <= max_value; v++)
        if (counts[v] > counts[best]) best = v;   /* strict > keeps the smaller value on ties */
    free(counts);
    return best;
}
```
```cpp
#include <unordered_map>
#include <vector>
using namespace std;

int mostFrequent(const vector<int>& nums) {
    unordered_map<int, int> counts;
    for (int x : nums) counts[x]++;
    int best = nums[0];
    for (auto [x, c] : counts)
        if (c > counts[best] || (c == counts[best] && x < best)) best = x;
    return best;
}
```
```java
import java.util.*;

class Solution {
    static int mostFrequent(int[] nums) {
        Map<Integer, Integer> counts = new HashMap<>();
        for (int x : nums) counts.merge(x, 1, Integer::sum);
        int best = nums[0];
        for (var e : counts.entrySet()) {
            int x = e.getKey(), c = e.getValue();
            if (c > counts.get(best) || (c == counts.get(best) && x < best)) best = x;
        }
        return best;
    }
}
```
```javascript
function mostFrequent(nums) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  let best = nums[0];
  for (const [x, c] of counts) {
    if (c > counts.get(best) || (c === counts.get(best) && x < best)) best = x;
  }
  return best;
}
```
:::

## Let the constraints guide you

Problems usually state limits like "$1 \le n \le 10^5$". A typical computer does roughly $10^8$ simple operations per second, so the limit tells you which complexity you need:

| Input size $n$ | Target complexity | Typical approach |
|---|---|---|
| $\le 10$ | $O(n!)$ | Try every permutation |
| $\le 20$ | $O(2^n)$ | Try every subset, backtracking |
| $\le 500$ | $O(n^3)$ | Three nested loops, some DP |
| $\le 5{,}000$ | $O(n^2)$ | Two nested loops, 2D DP |
| $\le 10^6$ | $O(n \log n)$ | Sorting, heaps, binary search |
| $\le 10^8$ | $O(n)$ | One pass, hashing, two pointers |
| Larger | $O(\log n)$ or $O(1)$ | Binary search, math |

You'll learn what these mean in the next module. For now, the habit to build is: **read the constraints before you design anything.**

## Testing like a professional

Most wrong answers come from edge cases. Before you submit, check:

- [ ] Empty input, or a single element
- [ ] All elements the same
- [ ] Negative numbers and zero
- [ ] Very large values (overflow!)
- [ ] Already sorted, and reverse sorted
- [ ] The largest allowed input (is it fast enough?)

:::exercise Practise the method
Pick a problem from this module's problem set. Before writing any code, write steps 1–4 as comments: your restatement, three examples, the brute force with its complexity, and your idea for optimizing. Only then write the code.
:::

```quiz
? What should you do right after understanding the problem?
- Start coding the optimal solution
+ Work through examples by hand, including edge cases
- Look up the answer
> Examples reveal the pattern and catch misunderstandings early.

? A problem says n ≤ 100,000. Which complexity is usually fast enough?
- O(n²)
+ O(n log n)
- O(2ⁿ)
> 100,000² is 10 billion operations: too slow. n log n is about 1.7 million.

? Why write a brute-force solution first?
+ It proves you understand the problem and gives you something correct to optimize and test against
- Interviewers only want brute-force solutions
- It's always fast enough
> A correct slow solution is a great starting point, and a reference for testing the fast one.
```
