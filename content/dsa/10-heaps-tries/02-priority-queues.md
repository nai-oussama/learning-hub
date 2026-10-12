---
title: Priority Queues in Practice
minutes: 30
---

A **priority queue** is the abstract idea: "always give me the most important item next". A heap is how it's built. This lesson covers each language's priority queue, and the four patterns that account for most heap problems.

## Each language's priority queue

| Language | Type | Min or max by default | Max-heap trick |
|---|---|---|---|
| Python | `heapq` functions on a list | Min | Push `-x` |
| C | none | n/a | Write one (lesson 1) |
| C++ | `priority_queue<T>` | **Max** | `priority_queue<T, vector<T>, greater<T>>` for a min-heap |
| Java | `PriorityQueue<T>` | Min | `new PriorityQueue<>(Comparator.reverseOrder())` |
| JavaScript | none | n/a | The `MinHeap` class from lesson 1 with a custom `less` |

:::code
```python
import heapq

tasks = []
heapq.heappush(tasks, (2, "write tests"))       # tuples compare by first element: priority
heapq.heappush(tasks, (1, "fix the bug"))
heapq.heappush(tasks, (3, "update docs"))
print(heapq.heappop(tasks))                     # (1, 'fix the bug')
print(tasks[0])                                 # (2, 'write tests'): peek

nums = [5, 1, 8, 3]
heapq.heapify(nums)                             # O(n), in place
print(heapq.nsmallest(2, [5, 1, 8, 3]), heapq.nlargest(2, [5, 1, 8, 3]))   # [1, 3] [8, 5]

max_heap = []
for x in [5, 1, 8]:
    heapq.heappush(max_heap, -x)                # store negatives for a max-heap
print(-heapq.heappop(max_heap))                 # 8
```
```c
#include <stdio.h>

/* C has no priority queue. Use the MinHeap from lesson 1; for a max-heap, push -x,
   or flip the comparisons. For structs, compare the field that holds the priority. */
typedef struct { int priority; const char *task; } Task;

int main(void) {
    Task tasks[] = {{2, "write tests"}, {1, "fix the bug"}, {3, "update docs"}};
    int best = 0;                                  /* with only a few items, a scan is fine */
    for (int i = 1; i < 3; i++) if (tasks[i].priority < tasks[best].priority) best = i;
    printf("%s\n", tasks[best].task);              /* fix the bug */
    return 0;
}
```
```cpp
#include <functional>
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>
using namespace std;

int main() {
    priority_queue<int> maxHeap;                                  // largest on top
    for (int x : {5, 1, 8}) maxHeap.push(x);
    cout << maxHeap.top() << "\n";                                // 8

    priority_queue<int, vector<int>, greater<int>> minHeap;       // smallest on top
    for (int x : {5, 1, 8}) minHeap.push(x);
    cout << minHeap.top() << "\n";                                // 1

    using Task = pair<int, string>;                               // (priority, name)
    priority_queue<Task, vector<Task>, greater<Task>> tasks;
    tasks.push({2, "write tests"});
    tasks.push({1, "fix the bug"});
    cout << tasks.top().second << "\n";                           // fix the bug
}
```
```java
import java.util.*;

public class Main {
    record Task(int priority, String name) {}

    public static void main(String[] args) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());
        for (int x : new int[]{5, 1, 8}) { minHeap.add(x); maxHeap.add(x); }
        System.out.println(minHeap.peek() + " " + maxHeap.peek());   // 1 8

        PriorityQueue<Task> tasks = new PriorityQueue<>(Comparator.comparingInt(Task::priority));
        tasks.add(new Task(2, "write tests"));
        tasks.add(new Task(1, "fix the bug"));
        System.out.println(tasks.poll().name());                      // fix the bug
    }
}
```
```javascript
class MinHeap {   // from lesson 1
  constructor(less = (x, y) => x < y) { this.a = []; this.less = less; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a; a.push(x);
    let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (!this.less(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      for (let i = 0; ;) {
        const l = 2 * i + 1, r = l + 1; let s = i;
        if (l < a.length && this.less(a[l], a[s])) s = l;
        if (r < a.length && this.less(a[r], a[s])) s = r;
        if (s === i) break;
        [a[i], a[s]] = [a[s], a[i]]; i = s;
      }
    }
    return top;
  }
}

const tasks = new MinHeap((x, y) => x.priority < y.priority);
tasks.push({ priority: 2, name: "write tests" });
tasks.push({ priority: 1, name: "fix the bug" });
console.log(tasks.pop().name);   // fix the bug
```
:::

:::warning Java's PriorityQueue isn't sorted when printed
Printing or iterating a `PriorityQueue` shows its internal array order, not sorted order. Only `poll()` gives elements in priority order. The same goes for Python's heap list.
:::

## Pattern 1: top k with a heap of size k

To find the `k` **largest** of $n$ items, keep a **min**-heap of the best `k` seen so far. Its root is the weakest of the champions; a new item only gets in if it beats that root. Cost: $O(n \log k)$ time and $O(k)$ space, much better than sorting when $k \ll n$, and it works on a stream you can't store.

```playground Top k largest with a size-k min-heap
import heapq, random

def top_k(stream, k):
    heap = []
    for x in stream:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)    # pop the weakest, push x
    return sorted(heap, reverse=True)

data = [random.randint(1, 1_000_000) for _ in range(100_000)]
print(top_k(data, 5) == sorted(data, reverse=True)[:5])   # True
print(top_k([3, 1, 4, 1, 5, 9, 2, 6], 3))                 # [9, 6, 5]
```

## Pattern 2: merge k sorted sequences

Put the first element of each sequence in a heap. Repeatedly pop the smallest and push the next element from the **same** sequence. $O(N \log k)$ for $N$ total elements: the heap version of module 6's Merge k Sorted Lists.

## Pattern 3: two heaps for a running median

Keep the smaller half of the numbers in a **max**-heap and the larger half in a **min**-heap, balanced so their sizes differ by at most one. The median is the top of one heap, or the average of both tops. Each insert is $O(\log n)$. This module's hard problem builds it.

## Pattern 4: "always process the cheapest next"

Simulations, schedulers and **Dijkstra's shortest-path algorithm** (module 11) all repeatedly take the item with the smallest time, cost or distance. When you see "repeatedly choose the minimum", think heap.

```quiz
? What's the default order of C++'s priority_queue<int>?
- Smallest on top
+ Largest on top
- Insertion order
> It's a max-heap; use greater<int> for a min-heap.

? To keep the k largest elements of a stream, which heap do you use?
+ A min-heap of size k
- A max-heap of size n
- A max-heap of size k
> The min-heap's root is the smallest champion: the one a new element must beat.

? What's the cost of finding the top k of n elements with a size-k heap?
- O(n log n)
+ O(n log k)
- O(k log n)
> Each of the n elements costs at most O(log k).
```
