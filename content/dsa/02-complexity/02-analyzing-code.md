---
title: Analysing Code
minutes: 30
---

You don't need a formula sheet to find the complexity of most code. You need a handful of patterns, and the habit of asking "how many times does this line run?"

## Pattern 1: sequential steps add

```python
for x in nums:        # n steps
    print(x)
for x in nums:        # n more steps
    print(x * 2)
```

$n + n = 2n$, which is $O(n)$. Steps that happen one after another **add**, and then the biggest term wins: an $O(n)$ loop followed by an $O(n^2)$ loop is $O(n^2)$.

## Pattern 2: nested loops multiply

```python
for i in range(n):          # n times…
    for j in range(m):      # …m times each
        do_something()      # runs n × m times
```

That's $O(n \cdot m)$, or $O(n^2)$ when both are $n$. A triple nested loop over $n$ is $O(n^3)$.

**Careful:** the inner loop doesn't always run $n$ times.

```python
for i in range(n):
    for j in range(i + 1, n):     # n-1, n-2, …, 1, 0 times
        compare(i, j)
```

Total: $(n-1) + (n-2) + \dots + 1 = \frac{n(n-1)}{2}$, which is still $O(n^2)$. Half of $n^2$ is still quadratic.

## Pattern 3: halving gives log n

```python
i = n
while i > 1:
    i //= 2          # runs about log2(n) times
```

Anything that **multiplies or divides** the loop variable by a constant each step is $O(\log n)$. Combine it with an outer loop over $n$ and you get $O(n \log n)$.

## Pattern 4: loops that look nested but aren't

```python
j = 0
for i in range(n):
    while j < n and nums[j] < nums[i]:   # j only ever moves forward
        j += 1
```

The inner `while` looks like it could run $n$ times for every `i`. But `j` never goes backwards, so across the **whole** program it moves at most $n$ times. Total: $O(n)$. You'll see this in the two pointers and sliding window patterns. Always ask how many times the inner loop runs **in total**, not per outer iteration.

## Pattern 5: hidden loops in library calls

One innocent-looking line can hide a loop. These cost $O(n)$, not $O(1)$:

| Operation | Python | C++ | Java | JavaScript |
|---|---|---|---|---|
| Search an unsorted list | `x in lst` | `find(v.begin(), v.end(), x)` | `list.contains(x)` | `arr.includes(x)` |
| Insert or remove at the front | `lst.insert(0, x)`, `lst.pop(0)` | `v.insert(v.begin(), x)` | `list.add(0, x)` | `arr.unshift(x)`, `arr.shift()` |
| Copy or slice | `lst[:]`, `lst[a:b]` | `vector<int> c = v` | `list.subList(a, b)` copies only if you copy it | `arr.slice()` |
| Join strings in a loop | `s += t` (each `+=` copies) | `s = s + t` | `s += t` | usually optimized, but beware |

And sorting is $O(n \log n)$ in every language. A loop that sorts on every iteration is $O(n^2 \log n)$.

```playground A hidden O(n²)
import time

def build_list_front(n):
    out = []
    for i in range(n):
        out.insert(0, i)       # shifts every element: O(n) each time
    return out

def build_list_back(n):
    out = []
    for i in range(n):
        out.append(i)          # O(1) each time
    out.reverse()              # one O(n) pass at the end
    return out

for n in [10_000, 20_000, 40_000]:
    t = time.perf_counter(); build_list_front(n); a = time.perf_counter() - t
    t = time.perf_counter(); build_list_back(n); b = time.perf_counter() - t
    print(f"n={n:>6}  insert at front: {a:.3f}s   append + reverse: {b:.4f}s")
```

Doubling $n$ roughly quadruples the first column: the signature of $O(n^2)$.

## Pattern 6: recursion

For recursive functions, count **how many calls** happen and **how much work** each does.

```python
def countdown(n):          # one call per value of n: O(n)
    if n == 0:
        return
    countdown(n - 1)

def fib(n):                # two calls each time: about 2^n calls
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
```

`countdown` makes $n$ calls doing $O(1)$ work each: $O(n)$. `fib` branches into two calls each time, so the number of calls roughly doubles with every level: $O(2^n)$. The recursion module shows how to draw these as trees, and how memoization turns `fib` into $O(n)$.

## Worked examples

:::code
```python
def mystery_a(nums):                 # O(n): one pass
    best = nums[0]
    for x in nums:
        best = max(best, x)
    return best

def mystery_b(n):                    # O(n log n): n iterations × log n halvings
    count = 0
    for i in range(n):
        j = n
        while j > 1:
            j //= 2
            count += 1
    return count

def mystery_c(nums):                 # O(n^2): pairs
    count = 0
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] > nums[i]:
                count += 1
    return count
```
```c
int mystery_a(const int *nums, int n) {          /* O(n) */
    int best = nums[0];
    for (int i = 0; i < n; i++) if (nums[i] > best) best = nums[i];
    return best;
}

long long mystery_b(int n) {                     /* O(n log n) */
    long long count = 0;
    for (int i = 0; i < n; i++)
        for (int j = n; j > 1; j /= 2) count++;
    return count;
}

long long mystery_c(const int *nums, int n) {    /* O(n^2) */
    long long count = 0;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < i; j++)
            if (nums[j] > nums[i]) count++;
    return count;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

int mysteryA(const vector<int>& nums) {          // O(n)
    return *max_element(nums.begin(), nums.end());
}

long long mysteryB(int n) {                      // O(n log n)
    long long count = 0;
    for (int i = 0; i < n; i++)
        for (int j = n; j > 1; j /= 2) count++;
    return count;
}

long long mysteryC(const vector<int>& nums) {    // O(n^2)
    long long count = 0;
    for (size_t i = 0; i < nums.size(); i++)
        for (size_t j = 0; j < i; j++)
            if (nums[j] > nums[i]) count++;
    return count;
}
```
```java
class Solution {
    static int mysteryA(int[] nums) {            // O(n)
        int best = nums[0];
        for (int x : nums) best = Math.max(best, x);
        return best;
    }

    static long mysteryB(int n) {                // O(n log n)
        long count = 0;
        for (int i = 0; i < n; i++)
            for (int j = n; j > 1; j /= 2) count++;
        return count;
    }

    static long mysteryC(int[] nums) {           // O(n^2)
        long count = 0;
        for (int i = 0; i < nums.length; i++)
            for (int j = 0; j < i; j++)
                if (nums[j] > nums[i]) count++;
        return count;
    }
}
```
```javascript
function mysteryA(nums) {           // O(n)
  let best = nums[0];
  for (const x of nums) best = Math.max(best, x);
  return best;
}

function mysteryB(n) {              // O(n log n)
  let count = 0;
  for (let i = 0; i < n; i++)
    for (let j = n; j > 1; j = Math.floor(j / 2)) count++;
  return count;
}

function mysteryC(nums) {           // O(n^2)
  let count = 0;
  for (let i = 0; i < nums.length; i++)
    for (let j = 0; j < i; j++)
      if (nums[j] > nums[i]) count++;
  return count;
}
```
:::

`mystery_c` counts **inversions**: pairs that are out of order. This module's hard problem asks you to count them in $O(n \log n)$ instead.

:::exercise Analyse these
Give the Big O of each, then check by timing them with growing `n`:
1. A loop from 1 to `n` where the loop variable doubles each time (`i *= 2`).
2. Two nested loops, where the inner one runs from `i` to `i + 5`.
3. A loop over `n` items that calls `lst.index(x)` on each.
:::

```quiz
? What's the complexity of a loop over n items followed by a separate nested loop over the same n items?
- O(n)
+ O(n²)
- O(n³)
> O(n) + O(n²) = O(n²). Sequential steps add, then the biggest term wins.

? In a two-pointer loop, the inner `while` advances `j` and `j` never moves backwards. Over the whole loop, how many times can `j` move?
+ At most n times in total, so the whole thing is O(n)
- n times per outer iteration, so O(n²)
- log n times
> Count the total movement, not the movement per outer iteration.

? Which Python operation is O(n)?
- lst.append(x)
- lst[i]
+ lst.insert(0, x)
> Inserting at the front shifts every other element one place.
```
