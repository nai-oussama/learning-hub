---
title: Monotonic Stacks and Queues
minutes: 35
---

Some of the trickiest-looking array problems become one-pass solutions with a stack or deque whose contents are kept **sorted** at all times. This is the **monotonic** pattern, and it's a favourite in interviews.

## The problem it solves: "next greater element"

For each element, find the next element to its **right** that is **larger**. Brute force checks everything to the right of each element: $O(n^2)$.

```text
nums:        [2, 1, 5, 3, 4]
next greater: 5  5 -1  4 -1
```

**Insight:** keep a stack of indexes still **waiting** for their answer. Their values are always decreasing from bottom to top (if a bigger value arrived, it would have answered the smaller ones beneath it). When a new value arrives, it is the answer for every waiting element smaller than it: pop them and record it.

:::code
```python
def next_greater(nums):
    result = [-1] * len(nums)
    stack = []                                # indexes waiting for a bigger value
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            result[stack.pop()] = x           # x is the next greater for that index
        stack.append(i)
    return result                             # anything left on the stack keeps -1

print(next_greater([2, 1, 5, 3, 4]))   # [5, 5, -1, 4, -1]
```
```c
#include <stdio.h>
#include <stdlib.h>

void next_greater(const int *nums, int n, int *result) {
    int *stack = malloc(n * sizeof(int)), top = 0;
    for (int i = 0; i < n; i++) {
        result[i] = -1;
        while (top > 0 && nums[stack[top - 1]] < nums[i]) result[stack[--top]] = nums[i];
        stack[top++] = i;
    }
    free(stack);
}

int main(void) {
    int nums[] = {2, 1, 5, 3, 4}, result[5];
    next_greater(nums, 5, result);
    for (int i = 0; i < 5; i++) printf("%d ", result[i]);   /* 5 5 -1 4 -1 */
    printf("\n");
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

vector<int> nextGreater(const vector<int>& nums) {
    vector<int> result(nums.size(), -1), stack;
    for (int i = 0; i < (int)nums.size(); i++) {
        while (!stack.empty() && nums[stack.back()] < nums[i]) {
            result[stack.back()] = nums[i];
            stack.pop_back();
        }
        stack.push_back(i);
    }
    return result;
}

int main() {
    for (int x : nextGreater({2, 1, 5, 3, 4})) cout << x << " ";   // 5 5 -1 4 -1
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    static int[] nextGreater(int[] nums) {
        int[] result = new int[nums.length];
        Arrays.fill(result, -1);
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < nums.length; i++) {
            while (!stack.isEmpty() && nums[stack.peek()] < nums[i]) result[stack.pop()] = nums[i];
            stack.push(i);
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(nextGreater(new int[]{2, 1, 5, 3, 4})));   // [5, 5, -1, 4, -1]
    }
}
```
```javascript
function nextGreater(nums) {
  const result = new Array(nums.length).fill(-1);
  const stack = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) result[stack.pop()] = nums[i];
    stack.push(i);
  }
  return result;
}

console.log(nextGreater([2, 1, 5, 3, 4]));   // [ 5, 5, -1, 4, -1 ]
```
:::

**Why $O(n)$?** Each index is pushed once and popped at most once, so the inner `while` runs at most $n$ times in **total** across the whole loop.

## Variations

| Question | Stack keeps values… | Pop when the new value is… |
|---|---|---|
| Next **greater** to the right | decreasing | greater than the top |
| Next **smaller** to the right | increasing | smaller than the top |
| Previous greater / smaller | same, but read the answer from the stack **top after popping** | |
| Days until a warmer temperature | decreasing | greater; the answer is `i - index` |

The "previous" versions are neat: after popping everything that the new element beats, whatever remains on top of the stack is the nearest element to its left that it **doesn't** beat.

```playground Previous smaller element
def previous_smaller(nums):
    result, stack = [], []        # stack holds values, increasing bottom to top
    for x in nums:
        while stack and stack[-1] >= x:
            stack.pop()
        result.append(stack[-1] if stack else -1)
        stack.append(x)
    return result

print(previous_smaller([3, 7, 8, 4, 6, 2]))   # [-1, 3, 7, 3, 4, -1]
```

## Monotonic deque: sliding window maximum

**What's the maximum of every window of size `k`?** Keep a deque of indexes whose values are **decreasing**. The front is always the current window's maximum.

For each new index `i`:

1. Pop from the **back** every index whose value is ≤ `nums[i]`; they can never be a maximum again, because `nums[i]` is bigger and will stay in the window longer.
2. Push `i` on the back.
3. If the front index has slid out of the window (`front <= i - k`), pop it from the **front**.
4. Once the first window is complete, `nums[front]` is the maximum.

```playground Sliding window maximum
from collections import deque

def window_max(nums, k):
    dq, out = deque(), []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()                        # smaller values behind x are useless now
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()                    # the maximum fell out of the window
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))   # [3, 3, 5, 5, 6, 7]
```

Again every index enters and leaves the deque once: $O(n)$ total, versus $O(nk)$ for recomputing each window's maximum. This module's hard problem asks you to implement it in full.

:::tip Recognizing the pattern
Reach for a monotonic stack when a problem asks about the **nearest** greater or smaller element to the left or right, or about spans and ranges bounded by bigger or smaller values ("largest rectangle", "stock span", "trapping rain water"). Reach for a monotonic deque for **min or max over a sliding window**.
:::

```quiz
? In the next-greater-element algorithm, what's true about the values on the stack?
+ They're decreasing from bottom to top
- They're increasing from bottom to top
- They're in random order
> Any bigger arrival pops the smaller values it answers.

? Why is the monotonic stack algorithm O(n) despite the inner while loop?
- The while loop runs at most once per element
+ Each index is pushed once and popped at most once overall
- It uses a hash map
> Total pops can't exceed total pushes, which is n.

? In the sliding window maximum, why can smaller values behind a new larger value be discarded?
+ The new value is larger and stays in the window longer, so they can never be the maximum
- They're duplicates
- The deque has a fixed size
> An older, smaller value is dominated for the rest of its life in the window.
```
