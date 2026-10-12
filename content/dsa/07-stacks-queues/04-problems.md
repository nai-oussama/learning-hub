---
title: Problem Set: Stacks & Queues
minutes: 120
---

Ask yourself for each problem: is the order **last in, first out**, **first in, first out**, or do I need the nearest **bigger or smaller** element? That points to a stack, a queue, or a monotonic structure.

:::easy Backspace String Compare
*Like LeetCode 844.*

In strings `s` and `t`, the character `#` means "backspace". Return whether the two strings are equal after both are typed into empty text editors. Backspacing an empty editor does nothing.

**Examples:** `"ab#c"` and `"ad#c"` → `True` (both become `"ac"`); `"a#c"` and `"b"` → `False`

```playground Backspace String Compare
def backspace_compare(s, t):
    # Write your solution here
    pass

# ---- tests ----
tests = [("ab#c", "ad#c", True), ("ab##", "c#d#", True), ("a#c", "b", False), ("###", "", True), ("a##b", "#b", True), ("abc#", "ab#", False)]
for s, t, want in tests:
    got = backspace_compare(s, t)
    print("✅" if got == want else "❌", f"backspace_compare({s!r}, {t!r}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Simulate typing with a stack: push normal characters, pop on `#` if the stack isn't empty. Then compare the two stacks.
:::

:::solution
Build each final string with a stack. **Time** $O(n + m)$, **space** $O(n + m)$. (A follow-up challenge: compare in $O(1)$ space by scanning both strings **backwards** and counting pending backspaces.)

:::code
```python
def backspace_compare(s, t):
    def typed(text):
        stack = []
        for ch in text:
            if ch == "#":
                if stack:
                    stack.pop()
            else:
                stack.append(ch)
        return stack
    return typed(s) == typed(t)
```
```c
#include <stdbool.h>
#include <string.h>

static int typed(const char *text, char *out) {    /* writes the result into out, returns its length */
    int len = 0;
    for (; *text; text++) {
        if (*text == '#') { if (len) len--; }
        else out[len++] = *text;
    }
    return len;
}

bool backspace_compare(const char *s, const char *t) {
    char a[1001], b[1001];                          /* strings up to 1000 characters */
    int la = typed(s, a), lb = typed(t, b);
    return la == lb && memcmp(a, b, la) == 0;
}
```
```cpp
#include <string>
using namespace std;

string typed(const string& text) {
    string out;                     // std::string works as a stack of chars
    for (char ch : text) {
        if (ch == '#') { if (!out.empty()) out.pop_back(); }
        else out.push_back(ch);
    }
    return out;
}

bool backspaceCompare(const string& s, const string& t) { return typed(s) == typed(t); }
```
```java
class Solution {
    static boolean backspaceCompare(String s, String t) { return typed(s).equals(typed(t)); }

    static String typed(String text) {
        StringBuilder out = new StringBuilder();
        for (char ch : text.toCharArray()) {
            if (ch == '#') { if (out.length() > 0) out.deleteCharAt(out.length() - 1); }
            else out.append(ch);
        }
        return out.toString();
    }
}
```
```javascript
function backspaceCompare(s, t) {
  const typed = (text) => {
    const stack = [];
    for (const ch of text) {
      if (ch === "#") stack.pop();     // pop on an empty array just returns undefined
      else stack.push(ch);
    }
    return stack.join("");
  };
  return typed(s) === typed(t);
}
```
:::
:::
:::

:::easy Queue Using Two Stacks
*Like LeetCode 232.*

Implement a FIFO queue using only two stacks (push to the top, pop from the top, peek at the top, check if empty). Each operation should be $O(1)$ **amortized**.

```playground Queue Using Two Stacks
class MyQueue:
    def __init__(self):
        pass

    def push(self, x):
        pass

    def pop(self):
        pass

    def peek(self):
        pass

    def empty(self):
        pass

# ---- tests ----
q = MyQueue()
q.push(1); q.push(2)
checks = [("peek()", q.peek(), 1), ("pop()", q.pop(), 1), ("empty()", q.empty(), False)]
q.push(3); q.push(4)
checks += [("pop()", q.pop(), 2), ("pop()", q.pop(), 3), ("peek()", q.peek(), 4), ("pop()", q.pop(), 4), ("empty()", q.empty(), True)]
big = MyQueue()
for i in range(100_000): big.push(i)
checks.append(("100,000 pushes then pops in order", all(big.pop() == i for i in range(100_000)), True))
for name, got, want in checks:
    print("✅" if got == want else "❌", f"{name} = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Push onto an `inbox` stack. To pop or peek, take from an `outbox` stack; only when `outbox` is empty, move **everything** from `inbox` to `outbox`, which reverses the order so the oldest item ends up on top.
:::

:::solution
Each element is moved from `inbox` to `outbox` at most once in its lifetime, so although a single `pop` can cost $O(n)$, any sequence of `n` operations costs $O(n)$ total: **$O(1)$ amortized** per operation.

:::code
```python
class MyQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []

    def push(self, x):
        self.inbox.append(x)

    def _shift(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())

    def pop(self):
        self._shift()
        return self.outbox.pop()

    def peek(self):
        self._shift()
        return self.outbox[-1]

    def empty(self):
        return not self.inbox and not self.outbox
```
```c
#include <stdbool.h>

#define CAP 100000

typedef struct { int in[CAP], out[CAP]; int in_top, out_top; } MyQueue;   /* zero-initialize it */

static void shift(MyQueue *q) {
    if (q->out_top == 0)
        while (q->in_top > 0) q->out[q->out_top++] = q->in[--q->in_top];
}

void queue_push(MyQueue *q, int x) { q->in[q->in_top++] = x; }
int queue_pop(MyQueue *q) { shift(q); return q->out[--q->out_top]; }
int queue_peek(MyQueue *q) { shift(q); return q->out[q->out_top - 1]; }
bool queue_empty(const MyQueue *q) { return q->in_top == 0 && q->out_top == 0; }
```
```cpp
#include <stack>
using namespace std;

class MyQueue {
    stack<int> in, out;
    void shift() {
        if (out.empty())
            while (!in.empty()) { out.push(in.top()); in.pop(); }
    }
public:
    void push(int x) { in.push(x); }
    int pop() { shift(); int x = out.top(); out.pop(); return x; }
    int peek() { shift(); return out.top(); }
    bool empty() const { return in.empty() && out.empty(); }
};
```
```java
import java.util.*;

class MyQueue {
    private final Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();

    private void shift() {
        if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());
    }

    public void push(int x) { in.push(x); }
    public int pop() { shift(); return out.pop(); }
    public int peek() { shift(); return out.peek(); }
    public boolean empty() { return in.isEmpty() && out.isEmpty(); }
}
```
```javascript
class MyQueue {
  constructor() { this.inbox = []; this.outbox = []; }
  push(x) { this.inbox.push(x); }
  shift() { if (!this.outbox.length) while (this.inbox.length) this.outbox.push(this.inbox.pop()); }
  pop() { this.shift(); return this.outbox.pop(); }
  peek() { this.shift(); return this.outbox[this.outbox.length - 1]; }
  empty() { return !this.inbox.length && !this.outbox.length; }
}
```
:::
:::
:::

:::medium Min Stack
*Like LeetCode 155.*

Design a stack that supports `push`, `pop`, `top`, and `get_min` (the smallest element currently in the stack), **all in $O(1)$**.

```playground Min Stack
class MinStack:
    def __init__(self):
        pass

    def push(self, x):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def get_min(self):
        pass

# ---- tests ----
s = MinStack()
s.push(-2); s.push(0); s.push(-3)
checks = [("get_min()", s.get_min(), -3)]
s.pop()
checks += [("top()", s.top(), 0), ("get_min()", s.get_min(), -2)]
s.push(-2); s.push(-2); s.pop()
checks += [("get_min() with duplicates", s.get_min(), -2)]
s.pop()
checks += [("get_min()", s.get_min(), -2)]
s.pop()
checks += [("get_min() after popping 0", s.get_min(), -2), ("top()", s.top(), -2)]
for name, got, want in checks:
    print("✅" if got == want else "❌", f"{name} = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Alongside each value, store the minimum of the stack **at the moment it was pushed**: `min(x, previous minimum)`. Popping then automatically restores the previous minimum.
:::

:::solution
Each stack entry is a pair `(value, minimum so far)`. The current minimum is always the top entry's second field. Every operation is **$O(1)$**; space is $O(n)$.

:::code
```python
class MinStack:
    def __init__(self):
        self.stack = []                      # (value, min at this point)

    def push(self, x):
        current_min = min(x, self.stack[-1][1]) if self.stack else x
        self.stack.append((x, current_min))

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1][0]

    def get_min(self):
        return self.stack[-1][1]
```
```c
#define CAP 100000

typedef struct { int val[CAP], min[CAP]; int top; } MinStack;   /* zero-initialize it */

void ms_push(MinStack *s, int x) {
    s->val[s->top] = x;
    s->min[s->top] = (s->top > 0 && s->min[s->top - 1] < x) ? s->min[s->top - 1] : x;
    s->top++;
}
void ms_pop(MinStack *s) { s->top--; }
int ms_top(const MinStack *s) { return s->val[s->top - 1]; }
int ms_get_min(const MinStack *s) { return s->min[s->top - 1]; }
```
```cpp
#include <algorithm>
#include <utility>
#include <vector>
using namespace std;

class MinStack {
    vector<pair<int, int>> st;   // (value, min so far)
public:
    void push(int x) { st.push_back({x, st.empty() ? x : min(x, st.back().second)}); }
    void pop() { st.pop_back(); }
    int top() const { return st.back().first; }
    int getMin() const { return st.back().second; }
};
```
```java
import java.util.*;

class MinStack {
    private final Deque<int[]> stack = new ArrayDeque<>();   // {value, min so far}

    public void push(int x) {
        int min = stack.isEmpty() ? x : Math.min(x, stack.peek()[1]);
        stack.push(new int[]{x, min});
    }
    public void pop() { stack.pop(); }
    public int top() { return stack.peek()[0]; }
    public int getMin() { return stack.peek()[1]; }
}
```
```javascript
class MinStack {
  constructor() { this.stack = []; }   // [value, min so far]
  push(x) {
    const min = this.stack.length ? Math.min(x, this.stack[this.stack.length - 1][1]) : x;
    this.stack.push([x, min]);
  }
  pop() { this.stack.pop(); }
  top() { return this.stack[this.stack.length - 1][0]; }
  getMin() { return this.stack[this.stack.length - 1][1]; }
}
```
:::
:::
:::

:::medium Daily Temperatures
*Like LeetCode 739.*

Given daily temperatures, return for each day how many days you must wait for a **warmer** temperature, or `0` if none comes.

**Example:** `[73, 74, 75, 71, 69, 72, 76, 73]` → `[1, 1, 4, 2, 1, 1, 0, 0]`

```playground Daily Temperatures
def daily_temperatures(temps):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([73, 74, 75, 71, 69, 72, 76, 73], [1, 1, 4, 2, 1, 1, 0, 0]),
    ([30, 40, 50, 60], [1, 1, 1, 0]),
    ([30, 60, 90], [1, 1, 0]),
    ([90, 80, 70], [0, 0, 0]),
    ([50, 50, 51], [2, 1, 0]),
]
for temps, want in tests:
    got = daily_temperatures(list(temps))
    print("✅" if got == want else "❌", f"daily_temperatures({temps}) = {got}, expected {want}")
big = list(range(100_000, 0, -1)) + [10**6]
got = daily_temperatures(big)
print("✅" if got is not None and got[0] == 100_000 and got[-1] == 0 else "❌", "100,001 days handled")
```

- [ ] I solved it

:::hint
This is "next greater element", but the answer is a **distance**. Keep a stack of indexes of days still waiting for a warmer day; a warmer day answers all the cooler days on top of the stack.
:::

:::solution
Monotonic stack of indexes with decreasing temperatures. When day `i` is warmer than the day on top, that day's answer is `i - index`. Each index is pushed and popped once: **time** $O(n)$, **space** $O(n)$.

:::code
```python
def daily_temperatures(temps):
    answer = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            answer[j] = i - j
        stack.append(i)
    return answer
```
```c
#include <stdlib.h>

void daily_temperatures(const int *temps, int n, int *answer) {
    int *stack = malloc(n * sizeof(int)), top = 0;
    for (int i = 0; i < n; i++) {
        answer[i] = 0;
        while (top > 0 && temps[stack[top - 1]] < temps[i]) {
            int j = stack[--top];
            answer[j] = i - j;
        }
        stack[top++] = i;
    }
    free(stack);
}
```
```cpp
#include <vector>
using namespace std;

vector<int> dailyTemperatures(const vector<int>& temps) {
    vector<int> answer(temps.size(), 0), stack;
    for (int i = 0; i < (int)temps.size(); i++) {
        while (!stack.empty() && temps[stack.back()] < temps[i]) {
            answer[stack.back()] = i - stack.back();
            stack.pop_back();
        }
        stack.push_back(i);
    }
    return answer;
}
```
```java
import java.util.*;

class Solution {
    static int[] dailyTemperatures(int[] temps) {
        int[] answer = new int[temps.length];
        Deque<Integer> stack = new ArrayDeque<>();
        for (int i = 0; i < temps.length; i++) {
            while (!stack.isEmpty() && temps[stack.peek()] < temps[i]) {
                int j = stack.pop();
                answer[j] = i - j;
            }
            stack.push(i);
        }
        return answer;
    }
}
```
```javascript
function dailyTemperatures(temps) {
  const answer = new Array(temps.length).fill(0), stack = [];
  for (let i = 0; i < temps.length; i++) {
    while (stack.length && temps[stack[stack.length - 1]] < temps[i]) {
      const j = stack.pop();
      answer[j] = i - j;
    }
    stack.push(i);
  }
  return answer;
}
```
:::
:::
:::

:::hard Largest Rectangle in Histogram
*Like LeetCode 84.*

Given bar heights of a histogram (each bar has width 1), return the area of the largest rectangle that fits entirely inside it.

**Example:** `[2, 1, 5, 6, 2, 3]` → `10` (the bars of height 5 and 6, at height 5 × width 2)

```playground Largest Rectangle in Histogram
def largest_rectangle(heights):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(4)
def brute(h):
    best = 0
    for i in range(len(h)):
        low = h[i]
        for j in range(i, len(h)):
            low = min(low, h[j]); best = max(best, low * (j - i + 1))
    return best
small = [random.randint(0, 20) for _ in range(300)]
tests = [
    ([2, 1, 5, 6, 2, 3], 10),
    ([2, 4], 4),
    ([1], 1),
    ([], 0),
    ([3, 3, 3], 9),
    ([6, 2, 5, 4, 5, 1, 6], 12),
    (small, brute(small)),
]
for h, want in tests:
    got = largest_rectangle(list(h))
    label = h if len(h) < 20 else f"[{len(h)} bars]"
    print("✅" if got == want else "❌", f"largest_rectangle({label}) = {got}, expected {want}")
big = list(range(1, 100_001))
got = largest_rectangle(big)
print("✅" if got == 2500050000 else "❌", f"100,000 increasing bars: {got}, expected 2500050000")
```

- [ ] I solved it

:::hint
The largest rectangle using bar `i` as its **shortest** bar stretches left and right until it meets a bar **shorter** than `heights[i]`. So you need, for every bar, the previous smaller and next smaller bar: a monotonic stack gives both in one pass.
:::

:::solution
Keep a stack of indexes with increasing heights. When bar `i` is shorter than the bar on top, that top bar has found its **next smaller** (`i`), and its **previous smaller** is the new top of the stack after popping. Its rectangle has width `i - new_top - 1`. Appending a height-0 bar at the end flushes everything left on the stack. Each index is pushed and popped once: **time** $O(n)$, **space** $O(n)$. Areas can exceed 32 bits ($10^5 \times 10^5$), so use 64-bit integers.

:::code
```python
def largest_rectangle(heights):
    stack, best = [], 0                     # indexes, heights increasing
    for i, h in enumerate(heights + [0]):   # the sentinel 0 flushes the stack
        while stack and heights[stack[-1]] > h:
            height = heights[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1))
        stack.append(i)
    return best
```
```c
#include <stdlib.h>

long long largest_rectangle(const int *heights, int n) {
    int *stack = malloc((n + 1) * sizeof(int)), top = 0;
    long long best = 0;
    for (int i = 0; i <= n; i++) {
        int h = (i == n) ? 0 : heights[i];
        while (top > 0 && heights[stack[top - 1]] > h) {
            long long height = heights[stack[--top]];
            int left = top > 0 ? stack[top - 1] : -1;
            if (height * (i - left - 1) > best) best = height * (i - left - 1);
        }
        stack[top++] = i;
    }
    free(stack);
    return best;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

long long largestRectangleArea(const vector<int>& heights) {
    vector<int> stack;
    long long best = 0;
    int n = heights.size();
    for (int i = 0; i <= n; i++) {
        int h = (i == n) ? 0 : heights[i];
        while (!stack.empty() && heights[stack.back()] > h) {
            long long height = heights[stack.back()];
            stack.pop_back();
            int left = stack.empty() ? -1 : stack.back();
            best = max(best, height * (i - left - 1));
        }
        stack.push_back(i);
    }
    return best;
}
```
```java
import java.util.*;

class Solution {
    static long largestRectangleArea(int[] heights) {
        Deque<Integer> stack = new ArrayDeque<>();
        long best = 0;
        int n = heights.length;
        for (int i = 0; i <= n; i++) {
            int h = (i == n) ? 0 : heights[i];
            while (!stack.isEmpty() && heights[stack.peek()] > h) {
                long height = heights[stack.pop()];
                int left = stack.isEmpty() ? -1 : stack.peek();
                best = Math.max(best, height * (i - left - 1));
            }
            stack.push(i);
        }
        return best;
    }
}
```
```javascript
function largestRectangleArea(heights) {
  const stack = [];
  let best = 0;
  const n = heights.length;
  for (let i = 0; i <= n; i++) {
    const h = i === n ? 0 : heights[i];
    while (stack.length && heights[stack[stack.length - 1]] > h) {
      const height = heights[stack.pop()];
      const left = stack.length ? stack[stack.length - 1] : -1;
      best = Math.max(best, height * (i - left - 1));
    }
    stack.push(i);
  }
  return best;
}
```
:::
:::
:::

:::hard Sliding Window Maximum
*Like LeetCode 239.*

Return the maximum of every contiguous window of size `k` as the window slides from left to right. Do it in $O(n)$.

**Example:** `nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3` → `[3, 3, 5, 5, 6, 7]`

```playground Sliding Window Maximum
def max_sliding_window(nums, k):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(8)
big = [random.randint(-10**4, 10**4) for _ in range(100_000)]
def brute_check(nums, k, got):
    import random as r
    for _ in range(200):
        i = r.randrange(len(nums) - k + 1)
        if got[i] != max(nums[i:i + k]): return False
    return len(got) == len(nums) - k + 1
tests = [
    ([1, 3, -1, -3, 5, 3, 6, 7], 3, [3, 3, 5, 5, 6, 7]),
    ([1], 1, [1]),
    ([9, 8, 7, 6], 2, [9, 8, 7]),
    ([1, 2, 3, 4], 4, [4]),
    ([4, 4, 4, 1], 2, [4, 4, 4]),
]
for nums, k, want in tests:
    got = max_sliding_window(list(nums), k)
    print("✅" if got == want else "❌", f"max_sliding_window({nums}, {k}) = {got}, expected {want}")
got = max_sliding_window(big, 1000)
print("✅" if got is not None and brute_check(big, 1000, got) else "❌", "100,000 numbers, k = 1000")
```

- [ ] I solved it

:::hint
Use the monotonic deque from the lesson: indexes whose values decrease from front to back. Drop smaller values from the back when a new value arrives, and drop the front when it leaves the window.
:::

:::solution
The deque's front always holds the index of the current window's maximum. Each index is added once and removed at most once: **time** $O(n)$, **space** $O(k)$. In C, a plain array with `head` and `tail` indexes works as the deque, since each index enters it only once.

:::code
```python
from collections import deque

def max_sliding_window(nums, k):
    dq, out = deque(), []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
```
```c
#include <stdlib.h>

/* out must have room for n - k + 1 values. */
void max_sliding_window(const int *nums, int n, int k, int *out) {
    int *dq = malloc(n * sizeof(int)), head = 0, tail = 0, w = 0;
    for (int i = 0; i < n; i++) {
        while (tail > head && nums[dq[tail - 1]] <= nums[i]) tail--;
        dq[tail++] = i;
        if (dq[head] <= i - k) head++;
        if (i >= k - 1) out[w++] = nums[dq[head]];
    }
    free(dq);
}
```
```cpp
#include <deque>
#include <vector>
using namespace std;

vector<int> maxSlidingWindow(const vector<int>& nums, int k) {
    deque<int> dq;
    vector<int> out;
    for (int i = 0; i < (int)nums.size(); i++) {
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (dq.front() <= i - k) dq.pop_front();
        if (i >= k - 1) out.push_back(nums[dq.front()]);
    }
    return out;
}
```
```java
import java.util.*;

class Solution {
    static int[] maxSlidingWindow(int[] nums, int k) {
        Deque<Integer> dq = new ArrayDeque<>();
        int[] out = new int[nums.length - k + 1];
        for (int i = 0; i < nums.length; i++) {
            while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
            dq.offerLast(i);
            if (dq.peekFirst() <= i - k) dq.pollFirst();
            if (i >= k - 1) out[i - k + 1] = nums[dq.peekFirst()];
        }
        return out;
    }
}
```
```javascript
function maxSlidingWindow(nums, k) {
  const dq = new Array(nums.length);   // array + head/tail indexes: O(1) at both ends
  let head = 0, tail = 0;
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    while (tail > head && nums[dq[tail - 1]] <= nums[i]) tail--;
    dq[tail++] = i;
    if (dq[head] <= i - k) head++;
    if (i >= k - 1) out.push(nums[dq[head]]);
  }
  return out;
}
```
:::
:::
:::
