---
title: Queues and Deques
minutes: 30
---

A **queue** is a line at a shop: join at the back, leave from the front. First in, first out: **FIFO**. A **deque** (double-ended queue, pronounced "deck") lets you add and remove at **both** ends. Both are workhorses: task scheduling, buffering, and above all breadth-first search.

## Operations

| Operation | Queue | Deque | Target cost |
|---|---|---|---|
| Add at the back | `enqueue(x)` | `push_back(x)` | $O(1)$ |
| Remove from the front | `dequeue()` | `pop_front()` | $O(1)$ |
| Add at the front | n/a | `push_front(x)` | $O(1)$ |
| Remove from the back | n/a | `pop_back()` | $O(1)$ |
| Look at either end | `peek()` | `front()`, `back()` | $O(1)$ |

## The trap: a plain array is a bad queue

Removing from the front of a dynamic array shifts every other element: $O(n)$. A loop that dequeues `n` items becomes $O(n^2)$. Python's `list.pop(0)` and JavaScript's `array.shift()` both have this cost.

## The fix: a circular buffer

Keep a fixed array plus a `head` index and a `size`. The back is at `(head + size) % capacity`. Indexes **wrap around** the end of the array, so nothing ever shifts:

```text
capacity 6, head = 4, size = 3
index:  0    1    2    3    4    5
      [ c ][   ][   ][   ][ a ][ b ]
                          head      → back wraps to index 0
```

When it fills up, copy into an array twice the size (just like a dynamic array). Every operation is $O(1)$ amortized.

:::code
```python
from collections import deque     # Python's deque is a fast double-ended queue

q = deque()
q.append(1); q.append(2); q.append(3)   # enqueue at the back
print(q.popleft())                      # 1: dequeue from the front, O(1)
q.appendleft(0)                         # deque: add at the front
print(q.pop())                          # 3: remove from the back
print(list(q), q[0])                    # [0, 2] 0
```
```c
#include <stdio.h>
#include <stdlib.h>

typedef struct { int *data; int head, size, cap; } Queue;   /* circular buffer */

void q_init(Queue *q) { q->cap = 4; q->head = q->size = 0; q->data = malloc(q->cap * sizeof(int)); }

void q_push(Queue *q, int x) {
    if (q->size == q->cap) {                              /* full: double, unwrapping in order */
        int *bigger = malloc(2 * q->cap * sizeof(int));
        for (int i = 0; i < q->size; i++) bigger[i] = q->data[(q->head + i) % q->cap];
        free(q->data);
        q->data = bigger; q->head = 0; q->cap *= 2;
    }
    q->data[(q->head + q->size++) % q->cap] = x;
}

int q_pop(Queue *q) {                                     /* caller checks size > 0 */
    int x = q->data[q->head];
    q->head = (q->head + 1) % q->cap;
    q->size--;
    return x;
}

int main(void) {
    Queue q;
    q_init(&q);
    for (int i = 1; i <= 6; i++) q_push(&q, i);           /* grows past the initial 4 */
    printf("%d ", q_pop(&q));
    printf("%d\n", q_pop(&q));                            /* 1 2 */
    q_push(&q, 7);
    while (q.size) printf("%d ", q_pop(&q));              /* 3 4 5 6 7 */
    printf("\n");
    free(q.data);
    return 0;
}
```
```cpp
#include <deque>
#include <iostream>
#include <queue>
using namespace std;

int main() {
    queue<int> q;                 // FIFO adapter (built on deque)
    q.push(1); q.push(2); q.push(3);
    cout << q.front() << "\n";    // 1
    q.pop();                      // removes 1 (returns nothing)

    deque<int> d = {1, 2, 3};
    d.push_front(0);
    d.pop_back();
    for (int x : d) cout << x << " ";   // 0 1 2
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Deque<Integer> q = new ArrayDeque<>();   // circular buffer inside: use it for queues AND stacks
        q.offerLast(1); q.offerLast(2); q.offerLast(3);
        System.out.println(q.pollFirst());       // 1: dequeue
        q.offerFirst(0);                         // add at the front
        System.out.println(q.pollLast());        // 3
        System.out.println(q);                   // [0, 2]
    }
}
```
```javascript
// JavaScript has no built-in queue, and array.shift() is O(n).
// Keep a head index instead, and compact occasionally.
class Queue {
  constructor() { this.items = []; this.head = 0; }
  push(x) { this.items.push(x); }
  pop() {
    const x = this.items[this.head++];
    if (this.head > 1024 && this.head * 2 > this.items.length) {   // reclaim space now and then
      this.items = this.items.slice(this.head);
      this.head = 0;
    }
    return x;
  }
  get size() { return this.items.length - this.head; }
}

const q = new Queue();
q.push(1); q.push(2); q.push(3);
console.log(q.pop(), q.pop(), q.size);   // 1 2 1
```
:::

## Queues and breadth-first search

The most important use of a queue is **BFS**: exploring things in order of distance. Start from a node, visit all its neighbours, then their neighbours, and so on. The queue guarantees you finish each "ring" before starting the next. Here's BFS on a grid, finding the fewest steps from the top-left to the bottom-right:

```playground Shortest path in a grid with BFS
from collections import deque

grid = [
    "..#....",
    ".##.##.",
    "...#...",
    "#.....#",
    "...##..",
]
R, C = len(grid), len(grid[0])

def shortest_path(start, goal):
    dist = {start: 0}
    q = deque([start])
    while q:
        r, c = q.popleft()
        if (r, c) == goal:
            return dist[(r, c)]
        for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == "." and (nr, nc) not in dist:
                dist[(nr, nc)] = dist[(r, c)] + 1
                q.append((nr, nc))
    return -1

print(shortest_path((0, 0), (R - 1, C - 1)))   # 10
```

The graphs module covers BFS properly. For now, notice the shape: a queue, a "seen" record, and a loop.

## Which to use

| You need… | Use |
|---|---|
| LIFO (undo, DFS, matching) | Stack |
| FIFO (scheduling, BFS, buffering) | Queue |
| Both ends, or a sliding window of candidates | Deque |
| "Always take the smallest/largest next" | Priority queue (module 10) |

```quiz
? Why is `list.pop(0)` in Python a poor way to dequeue?
+ It shifts every remaining element, costing O(n)
- It removes from the back instead
- Lists can't hold more than a few thousand items
> Use collections.deque, whose popleft is O(1).

? In a circular buffer of capacity 8, head = 6 and size = 4. At which index is the next element added?
- 10
+ 2
- 7
> (6 + 4) % 8 = 2: the index wraps around.

? Which structure makes breadth-first search visit nodes in order of distance?
- A stack
+ A queue
- A hash set
> FIFO order finishes each distance level before the next.
```
