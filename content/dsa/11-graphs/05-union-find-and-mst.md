---
title: Union-Find and Minimum Spanning Trees
minutes: 35
---

Some graph questions are about **connectivity** as edges arrive over time: "are these two computers on the same network yet?", "does adding this cable create a loop?". The **union-find** structure (also called disjoint set union, DSU) answers them in nearly $O(1)$ time each. It's also the key to **Kruskal's algorithm** for minimum spanning trees.

## Union-find

Keep a forest: each set is a tree, and its **root** is the set's representative.

- `find(x)`: follow parent pointers up to the root.
- `union(a, b)`: find both roots; if different, attach one root under the other.

Two optimizations make it extraordinarily fast:

1. **Union by size:** attach the smaller tree under the larger, so trees stay shallow.
2. **Path compression:** during `find`, point every node on the path directly at the root.

Together, each operation costs $O(\alpha(n))$, where $\alpha$ is the inverse Ackermann function: at most 4 for any input that fits in the universe. Treat it as constant.

:::code
```python
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path halving: a simple form of compression
            x = self.parent[x]
        return x

    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                  # already connected: this edge would form a cycle
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra              # smaller tree under the larger
        self.size[ra] += self.size[rb]
        return True

d = DSU(6)
d.union(0, 1); d.union(1, 2); d.union(3, 4)
print(d.find(0) == d.find(2), d.find(0) == d.find(3))   # True False
print(d.union(2, 0))                                    # False: 2 and 0 already connected
```
```c
#include <stdio.h>

#define N 6
int parent[N], size_[N];

void dsu_init(void) { for (int i = 0; i < N; i++) { parent[i] = i; size_[i] = 1; } }

int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

int unite(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return 0;
    if (size_[ra] < size_[rb]) { int t = ra; ra = rb; rb = t; }
    parent[rb] = ra;
    size_[ra] += size_[rb];
    return 1;
}

int main(void) {
    dsu_init();
    unite(0, 1); unite(1, 2); unite(3, 4);
    printf("%d %d\n", find(0) == find(2), find(0) == find(3));   /* 1 0 */
    printf("%d\n", unite(2, 0));                                 /* 0 */
    return 0;
}
```
```cpp
#include <iostream>
#include <numeric>
#include <utility>
#include <vector>
using namespace std;

struct DSU {
    vector<int> parent, size;
    explicit DSU(int n) : parent(n), size(n, 1) { iota(parent.begin(), parent.end(), 0); }
    int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) swap(a, b);
        parent[b] = a;
        size[a] += size[b];
        return true;
    }
};

int main() {
    DSU d(6);
    d.unite(0, 1); d.unite(1, 2); d.unite(3, 4);
    cout << (d.find(0) == d.find(2)) << " " << (d.find(0) == d.find(3)) << "\n";   // 1 0
    cout << d.unite(2, 0) << "\n";                                                 // 0
}
```
```java
public class Main {
    static class DSU {
        int[] parent, size;
        DSU(int n) {
            parent = new int[n]; size = new int[n];
            for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
        }
        int find(int x) {
            while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
            return x;
        }
        boolean union(int a, int b) {
            a = find(a); b = find(b);
            if (a == b) return false;
            if (size[a] < size[b]) { int t = a; a = b; b = t; }
            parent[b] = a;
            size[a] += size[b];
            return true;
        }
    }

    public static void main(String[] args) {
        DSU d = new DSU(6);
        d.union(0, 1); d.union(1, 2); d.union(3, 4);
        System.out.println((d.find(0) == d.find(2)) + " " + (d.find(0) == d.find(3)));   // true false
        System.out.println(d.union(2, 0));                                               // false
    }
}
```
```javascript
class DSU {
  constructor(n) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = new Array(n).fill(1);
  }
  find(x) {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }
  union(a, b) {
    a = this.find(a); b = this.find(b);
    if (a === b) return false;
    if (this.size[a] < this.size[b]) [a, b] = [b, a];
    this.parent[b] = a;
    this.size[a] += this.size[b];
    return true;
  }
}

const d = new DSU(6);
d.union(0, 1); d.union(1, 2); d.union(3, 4);
console.log(d.find(0) === d.find(2), d.find(0) === d.find(3));   // true false
console.log(d.union(2, 0));                                      // false
```
:::

## Minimum spanning tree

A **spanning tree** of a connected, weighted, undirected graph is a subset of edges that connects every node with no cycles (exactly $V - 1$ edges). A **minimum spanning tree (MST)** has the smallest total weight. Think: the cheapest way to cable every building on a campus.

**Kruskal's algorithm:** sort the edges by weight and add each one **unless it would create a cycle**. Union-find checks that in near-constant time. Sorting dominates: $O(E \log E)$.

```playground Kruskal's MST
class DSU:
    def __init__(self, n): self.p = list(range(n))
    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]; x = self.p[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b: return False
        self.p[b] = a
        return True

def kruskal(n, edges):                 # edges: (weight, u, v)
    dsu, total, chosen = DSU(n), 0, []
    for w, u, v in sorted(edges):
        if dsu.union(u, v):            # skip edges that would close a cycle
            total += w
            chosen.append((u, v, w))
    return total, chosen

edges = [(4, 0, 1), (1, 0, 2), (2, 1, 2), (5, 1, 3), (8, 2, 3), (3, 3, 4), (7, 2, 4)]
print(kruskal(5, edges))   # (11, [(0, 2, 1), (1, 2, 2), (3, 4, 3), (1, 3, 5)])
```

**Prim's algorithm** is the alternative: grow one tree from a start node, always adding the cheapest edge leaving it (with a min-heap, like Dijkstra). Prefer Prim for dense graphs and Kruskal when the edges are already a list.

## Where union-find shows up

- Counting connected components as edges arrive (or in a grid of islands)
- Detecting the edge that creates a cycle in an undirected graph
- Grouping equivalent items: accounts sharing an email, equations like `a == b`
- Kruskal's MST, and image segmentation

```quiz
? What do union by size and path compression achieve together?
- O(log n) per operation
+ Nearly O(1) per operation: O(α(n)), at most about 4 in practice
- O(n) per operation
> The inverse Ackermann function grows so slowly it's effectively constant.

? In Kruskal's algorithm, when is an edge skipped?
+ When its two endpoints are already connected, so adding it would create a cycle
- When it's the heaviest edge so far
- When it touches a node with degree 3
> union() returning false means the endpoints share a set.

? How many edges does a spanning tree of a connected graph with V nodes have?
- V
+ V − 1
- E
> A tree on V nodes always has exactly V − 1 edges.
```
