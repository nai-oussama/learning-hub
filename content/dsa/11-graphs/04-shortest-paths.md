---
title: Shortest Paths with Dijkstra
minutes: 35
---

BFS finds shortest paths when every edge costs the same. Real graphs have **weights**: road lengths, travel times, prices. **Dijkstra's algorithm** finds the cheapest path from one source to every node, as long as no weight is negative. It powers navigation apps and network routing.

## The idea

Grow a set of nodes whose shortest distance is **final**. At each step, finalize the not-yet-final node with the **smallest** tentative distance, then **relax** its edges: if going through it gives a neighbour a shorter path, update that neighbour.

Why is the smallest tentative distance final? Every other route to it would have to leave the finalized set through some node that's already at least as far away, and with no negative edges, the rest of that route can't make it cheaper.

A **min-heap** makes "the smallest tentative distance" fast.

:::code
```python
import heapq

def dijkstra(adj, source):
    """adj[u] = list of (v, weight). Returns the shortest distance to every node."""
    INF = float("inf")
    dist = [INF] * len(adj)
    dist[source] = 0
    heap = [(0, source)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue                       # a stale entry: u was already finalized cheaper
        for v, w in adj[u]:
            if d + w < dist[v]:            # relax the edge u -> v
                dist[v] = d + w
                heapq.heappush(heap, (dist[v], v))
    return dist

adj = [[(1, 4), (2, 1)], [(3, 1)], [(1, 2), (3, 5)], []]
print(dijkstra(adj, 0))   # [0, 3, 1, 4]: 0 -> 2 -> 1 -> 3 is cheapest
```
```c
#include <limits.h>
#include <stdio.h>

#define N 4
#define INF INT_MAX

/* O(V^2) Dijkstra on an adjacency matrix (0 = no edge): simple and good for dense graphs. */
void dijkstra(int w[N][N], int source, int *dist) {
    int done[N] = {0};
    for (int i = 0; i < N; i++) dist[i] = INF;
    dist[source] = 0;
    for (int step = 0; step < N; step++) {
        int u = -1;
        for (int i = 0; i < N; i++)
            if (!done[i] && dist[i] != INF && (u == -1 || dist[i] < dist[u])) u = i;
        if (u == -1) break;                       /* the rest is unreachable */
        done[u] = 1;
        for (int v = 0; v < N; v++)
            if (w[u][v] && dist[u] + w[u][v] < dist[v]) dist[v] = dist[u] + w[u][v];
    }
}

int main(void) {
    int w[N][N] = {{0, 4, 1, 0}, {0, 0, 0, 1}, {0, 2, 0, 5}, {0, 0, 0, 0}};
    int dist[N];
    dijkstra(w, 0, dist);
    for (int i = 0; i < N; i++) printf("%d ", dist[i]);   /* 0 3 1 4 */
    printf("\n");
    return 0;
}
```
```cpp
#include <climits>
#include <functional>
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<long long> dijkstra(const vector<vector<pair<int, int>>>& adj, int source) {
    vector<long long> dist(adj.size(), LLONG_MAX);
    using Item = pair<long long, int>;                        // (distance, node)
    priority_queue<Item, vector<Item>, greater<Item>> heap;
    dist[source] = 0;
    heap.push({0, source});
    while (!heap.empty()) {
        auto [d, u] = heap.top(); heap.pop();
        if (d > dist[u]) continue;                            // stale entry
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; heap.push({dist[v], v}); }
    }
    return dist;
}

int main() {
    vector<vector<pair<int, int>>> adj = {{{1, 4}, {2, 1}}, {{3, 1}}, {{1, 2}, {3, 5}}, {}};
    for (long long d : dijkstra(adj, 0)) cout << d << " ";   // 0 3 1 4
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    static long[] dijkstra(List<List<int[]>> adj, int source) {   // adj entries: {neighbour, weight}
        long[] dist = new long[adj.size()];
        Arrays.fill(dist, Long.MAX_VALUE);
        dist[source] = 0;
        PriorityQueue<long[]> heap = new PriorityQueue<>(Comparator.comparingLong(a -> a[0]));
        heap.add(new long[]{0, source});
        while (!heap.isEmpty()) {
            long[] top = heap.poll();
            long d = top[0];
            int u = (int) top[1];
            if (d > dist[u]) continue;
            for (int[] e : adj.get(u)) {
                if (d + e[1] < dist[e[0]]) {
                    dist[e[0]] = d + e[1];
                    heap.add(new long[]{dist[e[0]], e[0]});
                }
            }
        }
        return dist;
    }

    public static void main(String[] args) {
        List<List<int[]>> adj = List.of(
            List.of(new int[]{1, 4}, new int[]{2, 1}), List.of(new int[]{3, 1}),
            List.of(new int[]{1, 2}, new int[]{3, 5}), List.of());
        System.out.println(Arrays.toString(dijkstra(adj, 0)));   // [0, 3, 1, 4]
    }
}
```
```javascript
class MinHeap {   // from module 10
  constructor(less = (x, y) => x < y) { this.a = []; this.less = less; }
  get size() { return this.a.length; }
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

function dijkstra(adj, source) {
  const dist = new Array(adj.length).fill(Infinity);
  dist[source] = 0;
  const heap = new MinHeap((x, y) => x[0] < y[0]);
  heap.push([0, source]);
  while (heap.size) {
    const [d, u] = heap.pop();
    if (d > dist[u]) continue;
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) { dist[v] = d + w; heap.push([dist[v], v]); }
    }
  }
  return dist;
}

console.log(dijkstra([[[1, 4], [2, 1]], [[3, 1]], [[1, 2], [3, 5]], []], 0).join(" "));   // 0 3 1 4
```
:::

**Complexity:** with a binary heap, $O((V + E) \log V)$. The C version uses the simpler $O(V^2)$ scan for the minimum, which is actually better for dense graphs.

The `if d > dist[u]: continue` line is the "lazy deletion" trick: instead of updating a node's priority inside the heap (which most heap libraries can't do), push a new entry and skip outdated ones when they surface.

## Negative weights and other algorithms

Dijkstra **fails with negative edges**: it may finalize a node before discovering that a negative edge later makes it cheaper.

| Situation | Algorithm | Time |
|---|---|---|
| All edges weight 1 | BFS | $O(V + E)$ |
| Weights 0 or 1 only | 0-1 BFS (deque: weight-0 edges to the front) | $O(V + E)$ |
| Non-negative weights | **Dijkstra** | $O((V + E) \log V)$ |
| Negative weights allowed | Bellman–Ford: relax every edge $V - 1$ times; a further improvement means a negative cycle | $O(V \cdot E)$ |
| All pairs, small graph | Floyd–Warshall: try every intermediate node | $O(V^3)$ |
| Any weights, but a DAG | Relax edges in topological order | $O(V + E)$ |
| One target, with a good distance estimate | A* search (Dijkstra plus a heuristic) | often much faster in practice |

```playground Floyd–Warshall for all pairs
INF = float("inf")
n = 4
dist = [[0 if i == j else INF for j in range(n)] for i in range(n)]
for u, v, w in [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 1), (2, 3, 5)]:
    dist[u][v] = w

for k in range(n):                       # allow k as an intermediate stop
    for i in range(n):
        for j in range(n):
            if dist[i][k] + dist[k][j] < dist[i][j]:
                dist[i][j] = dist[i][k] + dist[k][j]

for row in dist:
    print(["∞" if d == INF else d for d in row])
```

```quiz
? Why does Dijkstra need non-negative edge weights?
+ It finalizes the closest node, assuming nothing found later can make it cheaper
- Heaps can't store negative numbers
- Negative weights make the graph undirected
> A negative edge discovered later could undercut a "final" distance.

? What's the time complexity of Dijkstra with a binary heap?
- O(V + E)
+ O((V + E) log V)
- O(V · E)
> Each edge can push one heap entry, and each heap operation is O(log V).

? Which algorithm handles negative edge weights and detects negative cycles?
- Dijkstra
- BFS
+ Bellman–Ford
> It relaxes every edge V − 1 times; any further improvement reveals a negative cycle.
```
