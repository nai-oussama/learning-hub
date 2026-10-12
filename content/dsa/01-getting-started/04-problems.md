---
title: Problem Set: Warm-Up
minutes: 60
---

Time to practise the six-step method. Each problem has a **Python playground with tests**: write your solution, press Run, and aim for all ✅. Then try it in your own language with your editor.

- Read the problem, then do steps 1–4 on paper before coding.
- Open the **hint** only after a real attempt, and the **solution** only after trying again.
- Tick **I solved it** when you can solve it from scratch without help.

:::easy Running Sum
*Like LeetCode 1480.*

Given an array `nums`, return a new array where element `i` is the sum of `nums[0]` through `nums[i]`.

**Example:** `[1, 2, 3, 4]` → `[1, 3, 6, 10]`

**Constraints:** $1 \le n \le 1000$, values between $-10^6$ and $10^6$.

```playground Running Sum
def running_sum(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 4], [1, 3, 6, 10]),
    ([1, 1, 1, 1, 1], [1, 2, 3, 4, 5]),
    ([3, -1, 2], [3, 2, 4]),
    ([5], [5]),
]
for nums, want in tests:
    got = running_sum(list(nums))
    print("✅" if got == want else "❌", f"running_sum({nums}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Each answer is the previous answer plus one new number. Keep a running total as you loop.
:::

:::solution
Keep a running `total`, add each number to it, and record the total after each step. One pass: **time** $O(n)$, **space** $O(n)$ for the output.

:::code
```python
def running_sum(nums):
    result, total = [], 0
    for x in nums:
        total += x
        result.append(total)
    return result
```
```c
/* Writes the running sums into out, which must have room for n ints. */
void running_sum(const int *nums, int n, int *out) {
    int total = 0;
    for (int i = 0; i < n; i++) {
        total += nums[i];
        out[i] = total;
    }
}
```
```cpp
#include <vector>
using namespace std;

vector<int> runningSum(const vector<int>& nums) {
    vector<int> result;
    int total = 0;
    for (int x : nums) {
        total += x;
        result.push_back(total);
    }
    return result;
}
```
```java
class Solution {
    static int[] runningSum(int[] nums) {
        int[] result = new int[nums.length];
        int total = 0;
        for (int i = 0; i < nums.length; i++) {
            total += nums[i];
            result[i] = total;
        }
        return result;
    }
}
```
```javascript
function runningSum(nums) {
  const result = [];
  let total = 0;
  for (const x of nums) {
    total += x;
    result.push(total);
  }
  return result;
}
```
:::
:::
:::

:::easy FizzBuzz
*Like LeetCode 412.*

Return a list of strings for the numbers 1 to `n`. For multiples of 3 use `"Fizz"`, for multiples of 5 use `"Buzz"`, for multiples of both use `"FizzBuzz"`, and otherwise the number itself as a string.

**Example:** `n = 5` → `["1", "2", "Fizz", "4", "Buzz"]`

```playground FizzBuzz
def fizz_buzz(n):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    (3, ["1", "2", "Fizz"]),
    (5, ["1", "2", "Fizz", "4", "Buzz"]),
    (15, ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]),
    (1, ["1"]),
]
for n, want in tests:
    got = fizz_buzz(n)
    print("✅" if got == want else "❌", f"fizz_buzz({n}) = {got}")
```

- [ ] I solved it

:::hint
Check "divisible by both" **first**. If you check 3 first, 15 will become "Fizz".
:::

:::solution
Test divisibility by 15 (both) before 3 and 5. **Time** $O(n)$.

:::code
```python
def fizz_buzz(n):
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            out.append("FizzBuzz")
        elif i % 3 == 0:
            out.append("Fizz")
        elif i % 5 == 0:
            out.append("Buzz")
        else:
            out.append(str(i))
    return out
```
```c
#include <stdio.h>

void fizz_buzz(int n) {
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) printf("FizzBuzz\n");
        else if (i % 3 == 0) printf("Fizz\n");
        else if (i % 5 == 0) printf("Buzz\n");
        else printf("%d\n", i);
    }
}
```
```cpp
#include <string>
#include <vector>
using namespace std;

vector<string> fizzBuzz(int n) {
    vector<string> out;
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) out.push_back("FizzBuzz");
        else if (i % 3 == 0) out.push_back("Fizz");
        else if (i % 5 == 0) out.push_back("Buzz");
        else out.push_back(to_string(i));
    }
    return out;
}
```
```java
import java.util.*;

class Solution {
    static List<String> fizzBuzz(int n) {
        List<String> out = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            if (i % 15 == 0) out.add("FizzBuzz");
            else if (i % 3 == 0) out.add("Fizz");
            else if (i % 5 == 0) out.add("Buzz");
            else out.add(String.valueOf(i));
        }
        return out;
    }
}
```
```javascript
function fizzBuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push("FizzBuzz");
    else if (i % 3 === 0) out.push("Fizz");
    else if (i % 5 === 0) out.push("Buzz");
    else out.push(String(i));
  }
  return out;
}
```
:::
:::
:::

:::medium Product of Array Except Self
*Like LeetCode 238.*

Given `nums`, return an array `answer` where `answer[i]` is the product of every element **except** `nums[i]`. Do it in $O(n)$ time and **without using division**.

**Example:** `[1, 2, 3, 4]` → `[24, 12, 8, 6]`

**Constraints:** $2 \le n \le 10^5$. The product of any prefix or suffix fits in a 32-bit integer.

```playground Product of Array Except Self
def product_except_self(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 4], [24, 12, 8, 6]),
    ([-1, 1, 0, -3, 3], [0, 0, 9, 0, 0]),
    ([2, 3], [3, 2]),
    ([0, 0], [0, 0]),
]
for nums, want in tests:
    got = product_except_self(list(nums))
    print("✅" if got == want else "❌", f"product_except_self({nums}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
`answer[i]` = (product of everything **left** of `i`) × (product of everything **right** of `i`). Can you compute all the left products in one pass, and all the right products in another?
:::

:::solution
First pass, left to right: store in `answer[i]` the product of everything before `i`. Second pass, right to left: keep a running product of everything after `i` and multiply it in. No division needed, so zeros are handled naturally. **Time** $O(n)$, **space** $O(1)$ besides the output.

:::code
```python
def product_except_self(nums):
    n = len(nums)
    answer = [1] * n
    left = 1
    for i in range(n):
        answer[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= right
        right *= nums[i]
    return answer
```
```c
void product_except_self(const int *nums, int n, int *answer) {
    int left = 1;
    for (int i = 0; i < n; i++) {
        answer[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        answer[i] *= right;
        right *= nums[i];
    }
}
```
```cpp
#include <vector>
using namespace std;

vector<int> productExceptSelf(const vector<int>& nums) {
    int n = nums.size();
    vector<int> answer(n, 1);
    int left = 1;
    for (int i = 0; i < n; i++) {
        answer[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        answer[i] *= right;
        right *= nums[i];
    }
    return answer;
}
```
```java
class Solution {
    static int[] productExceptSelf(int[] nums) {
        int n = nums.length;
        int[] answer = new int[n];
        int left = 1;
        for (int i = 0; i < n; i++) {
            answer[i] = left;
            left *= nums[i];
        }
        int right = 1;
        for (int i = n - 1; i >= 0; i--) {
            answer[i] *= right;
            right *= nums[i];
        }
        return answer;
    }
}
```
```javascript
function productExceptSelf(nums) {
  const n = nums.length;
  const answer = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) {
    answer[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) {
    answer[i] *= right;
    right *= nums[i];
  }
  return answer;
}
```
:::
:::
:::

:::medium Rotate Array
*Like LeetCode 189.*

Rotate `nums` to the right by `k` steps, **in place** (change the list itself, don't return a new one). `k` may be larger than the length.

**Example:** `nums = [1, 2, 3, 4, 5, 6, 7], k = 3` → `[5, 6, 7, 1, 2, 3, 4]`

```playground Rotate Array
def rotate(nums, k):
    # Modify nums in place. Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3, 4, 5, 6, 7], 3, [5, 6, 7, 1, 2, 3, 4]),
    ([-1, -100, 3, 99], 2, [3, 99, -1, -100]),
    ([1, 2], 5, [2, 1]),
    ([1], 0, [1]),
]
for nums, k, want in tests:
    got = list(nums)
    rotate(got, k)
    print("✅" if got == want else "❌", f"rotate({nums}, {k}) -> {got}, expected {want}")
```

- [ ] I solved it

:::hint
First, `k = k % n`. Then a neat trick: reverse the **whole** array, then reverse the first `k` elements, then reverse the rest. Try it on paper with `[1..7]` and `k = 3`.
:::

:::solution
Reversing everything puts the last `k` elements at the front, but backwards; reversing each part fixes their order. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def rotate(nums, k):
    n = len(nums)
    k %= n

    def reverse(lo, hi):
        while lo < hi:
            nums[lo], nums[hi] = nums[hi], nums[lo]
            lo, hi = lo + 1, hi - 1

    reverse(0, n - 1)
    reverse(0, k - 1)
    reverse(k, n - 1)
```
```c
static void reverse(int *a, int lo, int hi) {
    while (lo < hi) {
        int t = a[lo];
        a[lo++] = a[hi];
        a[hi--] = t;
    }
}

void rotate(int *nums, int n, int k) {
    k %= n;
    reverse(nums, 0, n - 1);
    reverse(nums, 0, k - 1);
    reverse(nums, k, n - 1);
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

void rotate(vector<int>& nums, int k) {
    int n = nums.size();
    k %= n;
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
}
```
```java
class Solution {
    static void rotate(int[] nums, int k) {
        int n = nums.length;
        k %= n;
        reverse(nums, 0, n - 1);
        reverse(nums, 0, k - 1);
        reverse(nums, k, n - 1);
    }

    static void reverse(int[] a, int lo, int hi) {
        while (lo < hi) {
            int t = a[lo];
            a[lo++] = a[hi];
            a[hi--] = t;
        }
    }
}
```
```javascript
function rotate(nums, k) {
  const n = nums.length;
  k %= n;
  const reverse = (lo, hi) => {
    while (lo < hi) {
      [nums[lo], nums[hi]] = [nums[hi], nums[lo]];
      lo++;
      hi--;
    }
  };
  reverse(0, n - 1);
  reverse(0, k - 1);
  reverse(k, n - 1);
}
```
:::
:::
:::

:::hard First Missing Positive
*Like LeetCode 41.*

Given an unsorted array of integers, return the **smallest positive integer** that does not appear in it. You must use $O(n)$ time and $O(1)$ extra space (you may modify the array).

**Examples:** `[1, 2, 0]` → `3`, `[3, 4, -1, 1]` → `2`, `[7, 8, 9, 11, 12]` → `1`

```playground First Missing Positive
def first_missing_positive(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 0], 3),
    ([3, 4, -1, 1], 2),
    ([7, 8, 9, 11, 12], 1),
    ([1], 2),
    ([2, 2, 1, 1], 3),
    ([], 1),
]
for nums, want in tests:
    got = first_missing_positive(list(nums))
    print("✅" if got == want else "❌", f"first_missing_positive({nums}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
The answer is always between 1 and `n + 1`. So you only care about values `1..n`, and there are exactly `n` slots in the array. What if value `v` lived at index `v - 1`?
:::

:::solution
Treat the array as its own hash table: swap each value `v` in `1..n` into index `v - 1`, until every slot holds its "own" value or something useless. Then the first index `i` where `nums[i] != i + 1` gives the answer `i + 1`. If all slots are correct, the answer is `n + 1`.

Each swap puts at least one value in its final place, so there are at most `n` swaps in total: **time** $O(n)$, **space** $O(1)$. The check `nums[v - 1] != v` also stops infinite loops on duplicates.

:::code
```python
def first_missing_positive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            v = nums[i]
            nums[i], nums[v - 1] = nums[v - 1], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1
```
```c
int first_missing_positive(int *nums, int n) {
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int v = nums[i];
            nums[i] = nums[v - 1];
            nums[v - 1] = v;
        }
    }
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return i + 1;
    return n + 1;
}
```
```cpp
#include <utility>
#include <vector>
using namespace std;

int firstMissingPositive(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++)
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
            swap(nums[i], nums[nums[i] - 1]);
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return i + 1;
    return n + 1;
}
```
```java
class Solution {
    static int firstMissingPositive(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                int v = nums[i];
                nums[i] = nums[v - 1];
                nums[v - 1] = v;
            }
        }
        for (int i = 0; i < n; i++)
            if (nums[i] != i + 1) return i + 1;
        return n + 1;
    }
}
```
```javascript
function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const v = nums[i];
      [nums[i], nums[v - 1]] = [nums[v - 1], v];
    }
  }
  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}
```
:::

:::warning A classic C++ trap
`swap(nums[i], nums[nums[i] - 1])` is safe in C++ because both references are computed before swapping. In Python and JavaScript, the tuple swap `nums[i], nums[nums[i] - 1] = …` assigns `nums[i]` **first**, which changes the index used on the right. That's why the Python and JavaScript versions save `v` first.
:::
:::
:::
