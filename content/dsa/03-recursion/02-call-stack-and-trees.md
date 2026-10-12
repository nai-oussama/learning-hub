---
title: The Call Stack and Recursion Trees
minutes: 30
---

To analyse recursive code, and to debug it, you need to see what the computer actually does: it keeps a **stack** of pending calls. And when a function calls itself more than once, those calls form a **tree**.

## The call stack

Every function call gets a **stack frame** holding its parameters, local variables and where to return to. Calls push frames; returns pop them. Here's `factorial(3)`:

```text
call factorial(3)            stack: [f(3)]
  call factorial(2)          stack: [f(3), f(2)]
    call factorial(1)        stack: [f(3), f(2), f(1)]
      call factorial(0)      stack: [f(3), f(2), f(1), f(0)]
      return 1               stack: [f(3), f(2), f(1)]
    return 1 * 1 = 1         stack: [f(3), f(2)]
  return 2 * 1 = 2           stack: [f(3)]
return 3 * 2 = 6             stack: []
```

The maximum depth of the stack is the recursion's **space complexity**: $O(n)$ here.

```playground Watch the stack grow and shrink
def factorial(n, depth=0):
    print("  " * depth + f"factorial({n}) called")
    if n == 0:
        result = 1
    else:
        result = n * factorial(n - 1, depth + 1)
    print("  " * depth + f"factorial({n}) returns {result}")
    return result

factorial(4)
```

## Recursion trees

When a function makes **more than one** recursive call, draw each call as a node with its calls as children. Fibonacci makes two:

```text
                    fib(5)
              /               \
          fib(4)              fib(3)
         /      \            /      \
     fib(3)    fib(2)    fib(2)    fib(1)
     /    \    /    \    /    \
 fib(2) fib(1) ...
```

Two things to read off a recursion tree:

- **Time** = number of nodes × work per node. Fibonacci's tree roughly doubles at each level, so it has about $2^n$ nodes: $O(2^n)$.
- **Space** = the height of the tree (the longest root-to-leaf path), because only one path is on the stack at a time: $O(n)$.

```playground Count the calls
calls = 0

def fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

for n in [10, 20, 25, 30]:
    calls = 0
    value = fib(n)
    print(f"fib({n}) = {value:>7}  took {calls:>9,} calls")
```

`fib(30)` takes over a million calls, mostly recomputing the same values: `fib(3)` alone is computed hundreds of thousands of times. The next lesson fixes that with memoization.

## A shortcut for divide and conquer

Many recursive algorithms split the input into $a$ pieces of size $n/b$ and do $f(n)$ extra work to split or combine. Reading the tree level by level gives the answer:

| Recurrence | Example | Complexity |
|---|---|---|
| $T(n) = T(n-1) + O(1)$ | factorial, sum of a list | $O(n)$ |
| $T(n) = T(n/2) + O(1)$ | binary search | $O(\log n)$ |
| $T(n) = 2T(n/2) + O(n)$ | merge sort | $O(n \log n)$ |
| $T(n) = 2T(n/2) + O(1)$ | max of an array by halves | $O(n)$ |
| $T(n) = 2T(n-1) + O(1)$ | naive Fibonacci, Tower of Hanoi | $O(2^n)$ |

For merge sort: each level of the tree does $O(n)$ total work, and halving gives $\log n$ levels, so $O(n \log n)$. (The general version of this reasoning is called the **Master Theorem**.)

## Recursion to iteration

Any recursion can be turned into a loop with an **explicit stack**: push the work you'd have recursed on, and loop until the stack is empty. You do this when inputs could be deep enough to overflow the call stack. Here's counting the nodes of a tree iteratively:

:::code
```python
def count_nodes(children, root):
    """Count the nodes of a tree stored as child lists, using an explicit stack."""
    count, stack = 0, [root]
    while stack:
        node = stack.pop()
        count += 1
        stack.extend(children[node])   # instead of a recursive call per child
    return count

children = [[1, 2], [3], [], []]       # node 0 has children 1 and 2; node 1 has child 3
print(count_nodes(children, 0))        # 4
```
```c
#include <stdio.h>

#define MAX_NODES 100

/* child_count[v] children of v are stored in child[v][0..child_count[v]) */
int count_nodes(int child[][4], const int *child_count, int root) {
    int stack[MAX_NODES], top = 0, count = 0;
    stack[top++] = root;
    while (top > 0) {
        int node = stack[--top];
        count++;
        for (int i = 0; i < child_count[node]; i++)
            stack[top++] = child[node][i];   /* instead of a recursive call */
    }
    return count;
}

int main(void) {
    int child[4][4] = {{1, 2}, {3}, {0}, {0}};
    int child_count[4] = {2, 1, 0, 0};
    printf("%d\n", count_nodes(child, child_count, 0));   /* 4 */
    return 0;
}
```
```cpp
#include <iostream>
#include <stack>
#include <vector>
using namespace std;

// Visit every node of a tree stored as child lists, using an explicit stack.
int countNodes(const vector<vector<int>>& children, int root) {
    int count = 0;
    stack<int> st;
    st.push(root);
    while (!st.empty()) {
        int node = st.top(); st.pop();
        count++;
        for (int c : children[node]) st.push(c);   // instead of a recursive call
    }
    return count;
}

int main() {
    vector<vector<int>> children = {{1, 2}, {3}, {}, {}};
    cout << countNodes(children, 0) << "\n";       // 4
}
```
```java
import java.util.*;

public class Main {
    // Visit every node of a tree stored as child lists, using an explicit stack.
    static int countNodes(List<List<Integer>> children, int root) {
        int count = 0;
        Deque<Integer> stack = new ArrayDeque<>();
        stack.push(root);
        while (!stack.isEmpty()) {
            int node = stack.pop();
            count++;
            for (int c : children.get(node)) stack.push(c);
        }
        return count;
    }

    public static void main(String[] args) {
        List<List<Integer>> children = List.of(List.of(1, 2), List.of(3), List.of(), List.of());
        System.out.println(countNodes(children, 0));   // 4
    }
}
```
```javascript
function countNodes(children, root) {
  let count = 0;
  const stack = [root];
  while (stack.length) {
    const node = stack.pop();
    count++;
    stack.push(...children[node]);   // instead of a recursive call per child
  }
  return count;
}

console.log(countNodes([[1, 2], [3], [], []], 0));   // 4
```
:::

:::tip Tail recursion
A call is a **tail call** if it's the very last thing the function does (`return f(n - 1, acc * n)`). Some languages (Scheme, and C/C++ compilers with optimization on) reuse the frame, so tail recursion uses $O(1)$ stack. Python, Java and JavaScript (in practice) **don't**, so don't rely on it there.
:::

```quiz
? What determines the space complexity of a recursive function?
- The total number of calls
+ The maximum depth of the call stack
- The number of base cases
> Only one root-to-leaf path is on the stack at a time.

? Naive recursive Fibonacci makes how many calls, roughly?
- About n
- About n²
+ About 2ⁿ
> Each call makes two more, so the tree doubles at each level.

? Which recurrence describes merge sort?
- T(n) = T(n−1) + O(n)
+ T(n) = 2T(n/2) + O(n)
- T(n) = T(n/2) + O(1)
> Two halves, plus linear work to merge them.
```
