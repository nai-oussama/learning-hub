---
title: Binary Heaps
minutes: 35
---

Many problems only ever need the **smallest** (or largest) item: the next event in a simulation, the closest unvisited city, the most urgent task. A sorted array makes inserting slow; a BST is overkill. A **binary heap** does exactly this job: peek at the minimum in $O(1)$, and insert or remove it in $O(\log n)$, all inside a plain array.

## The heap property and the shape

A **min-heap** is a binary tree where:

1. **Heap property:** every node is ≤ its children. So the minimum is always at the root.
2. **Shape:** it's a **complete** tree: every level is full except perhaps the last, which fills from the left.

```text
            1
         /     \
        3       2
       / \     / \
      7   4   5   9
     /
    8
```

Notice it is **not** sorted: 3 and 2 are in either order, and 7 sits above 4's sibling. The heap only promises that parents beat children.

## Stored in an array

Because the tree is complete, it packs into an array level by level with no gaps:

```text
index:  0  1  2  3  4  5  6  7
value: [1, 3, 2, 7, 4, 5, 9, 8]
```

For the node at index `i`: its children are at `2i + 1` and `2i + 2`, and its parent is at `(i - 1) // 2`. No pointers needed.

## Push: add at the end, sift up

Put the new value in the next free slot, then swap it with its parent while it's smaller. At most one swap per level: $O(\log n)$.

## Pop: take the root, sift down

Remove the root (the minimum). Move the **last** element to the root, then swap it with its **smaller** child while it's bigger than that child. Again $O(\log n)$.

:::code
```python
class MinHeap:
    def __init__(self):
        self.a = []

    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        while i > 0 and a[(i - 1) // 2] > a[i]:          # sift up
            p = (i - 1) // 2
            a[i], a[p] = a[p], a[i]
            i = p

    def pop(self):
        a = self.a
        top = a[0]
        last = a.pop()
        if a:
            a[0] = last
            i = 0
            while True:                                  # sift down
                smallest, l, r = i, 2 * i + 1, 2 * i + 2
                if l < len(a) and a[l] < a[smallest]: smallest = l
                if r < len(a) and a[r] < a[smallest]: smallest = r
                if smallest == i:
                    break
                a[i], a[smallest] = a[smallest], a[i]
                i = smallest
        return top

    def peek(self):
        return self.a[0]

    def __len__(self):
        return len(self.a)

h = MinHeap()
for x in [5, 3, 8, 1, 9, 2]:
    h.push(x)
print([h.pop() for _ in range(len(h))])   # [1, 2, 3, 5, 8, 9]
```
```c
#include <stdio.h>

#define CAP 1000

typedef struct { int a[CAP]; int size; } MinHeap;

static void swap(int *x, int *y) { int t = *x; *x = *y; *y = t; }

void heap_push(MinHeap *h, int x) {
    int i = h->size++;
    h->a[i] = x;
    while (i > 0 && h->a[(i - 1) / 2] > h->a[i]) {
        swap(&h->a[i], &h->a[(i - 1) / 2]);
        i = (i - 1) / 2;
    }
}

int heap_pop(MinHeap *h) {
    int top = h->a[0];
    h->a[0] = h->a[--h->size];
    int i = 0;
    for (;;) {
        int smallest = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < h->size && h->a[l] < h->a[smallest]) smallest = l;
        if (r < h->size && h->a[r] < h->a[smallest]) smallest = r;
        if (smallest == i) break;
        swap(&h->a[i], &h->a[smallest]);
        i = smallest;
    }
    return top;
}

int main(void) {
    MinHeap h = {.size = 0};
    int values[] = {5, 3, 8, 1, 9, 2};
    for (int i = 0; i < 6; i++) heap_push(&h, values[i]);
    while (h.size) printf("%d ", heap_pop(&h));   /* 1 2 3 5 8 9 */
    printf("\n");
    return 0;
}
```
```cpp
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

class MinHeap {
    vector<int> a;
public:
    void push(int x) {
        a.push_back(x);
        int i = a.size() - 1;
        while (i > 0 && a[(i - 1) / 2] > a[i]) { swap(a[i], a[(i - 1) / 2]); i = (i - 1) / 2; }
    }
    int pop() {
        int top = a[0];
        a[0] = a.back();
        a.pop_back();
        size_t i = 0;
        while (true) {
            size_t smallest = i, l = 2 * i + 1, r = 2 * i + 2;
            if (l < a.size() && a[l] < a[smallest]) smallest = l;
            if (r < a.size() && a[r] < a[smallest]) smallest = r;
            if (smallest == i) break;
            swap(a[i], a[smallest]);
            i = smallest;
        }
        return top;
    }
    bool empty() const { return a.empty(); }
};

int main() {
    MinHeap h;
    for (int x : {5, 3, 8, 1, 9, 2}) h.push(x);
    while (!h.empty()) cout << h.pop() << " ";   // 1 2 3 5 8 9
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    static class MinHeap {
        private int[] a = new int[16];
        private int size = 0;

        void push(int x) {
            if (size == a.length) a = Arrays.copyOf(a, 2 * size);
            int i = size++;
            a[i] = x;
            while (i > 0 && a[(i - 1) / 2] > a[i]) { swap(i, (i - 1) / 2); i = (i - 1) / 2; }
        }

        int pop() {
            int top = a[0];
            a[0] = a[--size];
            int i = 0;
            while (true) {
                int smallest = i, l = 2 * i + 1, r = 2 * i + 2;
                if (l < size && a[l] < a[smallest]) smallest = l;
                if (r < size && a[r] < a[smallest]) smallest = r;
                if (smallest == i) break;
                swap(i, smallest);
                i = smallest;
            }
            return top;
        }

        boolean isEmpty() { return size == 0; }
        private void swap(int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
    }

    public static void main(String[] args) {
        MinHeap h = new MinHeap();
        for (int x : new int[]{5, 3, 8, 1, 9, 2}) h.push(x);
        StringBuilder sb = new StringBuilder();
        while (!h.isEmpty()) sb.append(h.pop()).append(' ');
        System.out.println(sb.toString().trim());   // 1 2 3 5 8 9
    }
}
```
```javascript
// JavaScript has no built-in heap, so this class (or one like it) appears in later solutions.
class MinHeap {
  constructor(less = (x, y) => x < y) { this.a = []; this.less = less; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      while (true) {
        const l = 2 * i + 1, r = l + 1;
        let s = i;
        if (l < a.length && this.less(a[l], a[s])) s = l;
        if (r < a.length && this.less(a[r], a[s])) s = r;
        if (s === i) break;
        [a[i], a[s]] = [a[s], a[i]];
        i = s;
      }
    }
    return top;
  }
}

const h = new MinHeap();
for (const x of [5, 3, 8, 1, 9, 2]) h.push(x);
const out = [];
while (h.size) out.push(h.pop());
console.log(out.join(" "));   // 1 2 3 5 8 9
```
:::

The JavaScript class takes a `less(x, y)` function, so the same code works as a max-heap (`(x, y) => x > y`) or on objects (`(x, y) => x.dist < y.dist`).

## Building a heap in O(n)

Pushing $n$ items one by one costs $O(n \log n)$. **Heapify** does better: start from the last parent and sift each node **down**, moving toward the root. Most nodes are near the bottom and can only sift a short distance, so the total is $O(n)$. Python's `heapq.heapify(list)` and C++'s `make_heap` do this.

## Heap sort

Heapify the array into a **max**-heap, then repeatedly swap the root (the largest) to the end and sift down the shrunken heap. That's an $O(n \log n)$, in-place sort with no worst case to fear, though it's usually slower than quicksort in practice because it jumps around in memory.

```quiz
? In a min-heap stored in an array, where are the children of index i?
- i + 1 and i + 2
+ 2i + 1 and 2i + 2
- i / 2 and i / 2 + 1
> Level-by-level packing puts node i's children at 2i + 1 and 2i + 2.

? Is a min-heap's array sorted?
- Yes, always
+ No; it only guarantees each parent is ≤ its children
- Only after heapify
> [1, 3, 2, 7, 4, 5, 9, 8] is a valid min-heap and isn't sorted.

? How long does it take to build a heap from n items with heapify?
+ O(n)
- O(n log n)
- O(log n)
> Most nodes sit near the bottom and sift down only a little.
```
