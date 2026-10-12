---
title: Space Complexity and Amortized Cost
minutes: 25
---

Time isn't the only resource. Memory matters too, especially for large inputs, embedded systems and interviews that ask for "constant extra space". And some operations are cheap almost always but occasionally expensive; **amortized analysis** tells you what they cost on average.

## Space complexity

Space complexity counts the **extra memory** an algorithm uses as a function of $n$, not counting the input itself.

| Code | Extra space |
|---|---|
| A few counters and indexes | $O(1)$ |
| A copy of the array, a hash set of seen values | $O(n)$ |
| An $n \times n$ table | $O(n^2)$ |
| A recursive function that goes $d$ calls deep | $O(d)$ for the call stack |

That last row surprises people. Each pending function call keeps its local variables in a **stack frame**, so recursion uses memory even if you never create a list.

:::code
```python
def sum_iterative(nums):        # O(1) extra space
    total = 0
    for x in nums:
        total += x
    return total

def sum_recursive(nums, i=0):   # O(n) extra space: n frames on the call stack
    if i == len(nums):
        return 0
    return nums[i] + sum_recursive(nums, i + 1)
```
```c
long long sum_iterative(const int *nums, int n) {          /* O(1) extra space */
    long long total = 0;
    for (int i = 0; i < n; i++) total += nums[i];
    return total;
}

long long sum_recursive(const int *nums, int n, int i) {   /* O(n) stack frames */
    if (i == n) return 0;
    return nums[i] + sum_recursive(nums, n, i + 1);
}
```
```cpp
#include <vector>
using namespace std;

long long sumIterative(const vector<int>& nums) {            // O(1) extra space
    long long total = 0;
    for (int x : nums) total += x;
    return total;
}

long long sumRecursive(const vector<int>& nums, size_t i = 0) {   // O(n) stack frames
    if (i == nums.size()) return 0;
    return nums[i] + sumRecursive(nums, i + 1);
}
```
```java
class Solution {
    static long sumIterative(int[] nums) {             // O(1) extra space
        long total = 0;
        for (int x : nums) total += x;
        return total;
    }

    static long sumRecursive(int[] nums, int i) {      // O(n) stack frames
        if (i == nums.length) return 0;
        return nums[i] + sumRecursive(nums, i + 1);
    }
}
```
```javascript
function sumIterative(nums) {           // O(1) extra space
  let total = 0;
  for (const x of nums) total += x;
  return total;
}

function sumRecursive(nums, i = 0) {    // O(n) stack frames
  if (i === nums.length) return 0;
  return nums[i] + sumRecursive(nums, i + 1);
}
```
:::

:::warning Stack overflow is real
The call stack is small: typically a few megabytes. Python stops at about 1,000 nested calls by default; Java, JavaScript and C/C++ usually manage thousands to tens of thousands, depending on frame size. Recursing a million levels deep will crash in every language. For deep inputs, use a loop or an explicit stack.
:::

## The time–space trade-off

Many speed-ups work by spending memory:

- Checking for duplicates: $O(n^2)$ time and $O(1)$ space with nested loops, or $O(n)$ time and $O(n)$ space with a hash set.
- Fibonacci: $O(2^n)$ time with plain recursion, or $O(n)$ time by storing results you've already computed (memoization).

Neither side is always right. Interviewers often ask "can you do it with less memory?" once you have a fast solution.

## Amortized analysis: the dynamic array

Python's `list`, C++'s `vector`, Java's `ArrayList` and JavaScript's arrays all let you append forever. Underneath is a fixed-size block of memory. When it fills up, the structure allocates a bigger block (typically **double** the size) and copies everything over.

That copy costs $O(n)$. So is `append` $O(n)$? Watch what happens over many appends:

```playground Doubling makes append O(1) on average
capacity, size, copies = 1, 0, 0

for i in range(1, 1_000_001):
    if size == capacity:          # full: allocate double, copy everything
        copies += size
        capacity *= 2
    size += 1                     # the append itself

print("appends:", size)
print("total elements copied during resizes:", copies)
print("average copies per append:", round(copies / size, 3))
```

A million appends caused fewer than a million copies in total, about **one copy per append** on average. The resizes happen at sizes 1, 2, 4, 8, …, and $1 + 2 + 4 + \dots + n/2 < n$. So append is **amortized** $O(1)$: an occasional expensive step, paid for by many cheap ones.

:::tip Why doubling, not +10?
If the array grew by a fixed 10 slots each time, you'd copy after every 10 appends, for $10 + 20 + 30 + \dots$ copies in total, which is $O(n^2)$ overall. Growing by a **factor** (2×, or 1.5× in some libraries) is what makes the average constant.
:::

## Costs you should know by heart

| Operation | Dynamic array | Hash map/set | Balanced tree map | Heap |
|---|---|---|---|---|
| Access by index | $O(1)$ | n/a | n/a | n/a |
| Append / push | $O(1)$ amortized | n/a | n/a | $O(\log n)$ |
| Insert / delete in the middle | $O(n)$ | n/a | n/a | n/a |
| Search by value | $O(n)$ | $O(1)$ average | $O(\log n)$ | $O(n)$ |
| Insert / delete by key | n/a | $O(1)$ average | $O(\log n)$ | $O(\log n)$ for the top |
| Min / max | $O(n)$ | $O(n)$ | $O(\log n)$ | $O(1)$ |
| Iterate in sorted order | sort first, $O(n \log n)$ | no order | $O(n)$ | n/a |

Each of these structures gets its own module. Come back to this table as you go.

```quiz
? A recursive function calls itself n levels deep and uses no lists. What's its space complexity?
- O(1)
+ O(n)
- O(log n)
> Each pending call occupies a stack frame until it returns.

? Why is appending to a dynamic array O(1) amortized?
- It never needs to copy
+ It doubles its capacity when full, so the total copying over n appends is less than n
- The operating system copies in constant time
> Occasional O(n) copies are spread over many O(1) appends.

? What's the average time to look up a key in a hash map?
+ O(1)
- O(log n)
- O(n)
> On average a hash map finds a key in constant time; the worst case is O(n) when many keys collide.
```
