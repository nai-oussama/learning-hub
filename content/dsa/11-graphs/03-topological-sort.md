---
title: Topological Sort and Cycles
minutes: 30
---

Getting dressed, building software, taking university courses: some things must happen before others. Model "A must come before B" as a directed edge `A → B`. A **topological order** lists every node so that all edges point forward. It exists exactly when the graph has **no directed cycle**: it's a DAG.

```text
socks ─► shoes ◄─ trousers ◄─ underwear
                     ▲
shirt ─► tie ─► jacket
  └───────────►┘ (shirt before jacket too)
```

One valid order: underwear, socks, trousers, shoes, shirt, tie, jacket. There are usually many valid orders.

## Kahn's algorithm (BFS-style)

A node with **in-degree 0** (no prerequisites left) can go next.

1. Compute every node's in-degree.
2. Put all in-degree-0 nodes in a queue.
3. Repeatedly take one, append it to the order, and "remove" its outgoing edges: decrement each neighbour's in-degree, enqueuing any that reach 0.
4. If the order contains every node, it's valid. If some nodes never reached in-degree 0, they're stuck on a **cycle**.

:::code
```python
from collections import deque

def topo_order(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:                 # u must come before v
        adj[u].append(v)
        indeg[v] += 1
    q = deque(u for u in range(n) if indeg[u] == 0)
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order if len(order) == n else None    # None: there's a cycle

print(topo_order(4, [(0, 1), (0, 2), (1, 3), (2, 3)]))   # [0, 1, 2, 3]
print(topo_order(3, [(0, 1), (1, 2), (2, 0)]))           # None
```
```c
#include <stdio.h>
#include <stdlib.h>

/* Returns how many nodes were ordered (n means success; less means a cycle). */
int topo_order(int n, int edges[][2], int m, int *order) {
    int *indeg = calloc(n, sizeof(int)), *queue = malloc(n * sizeof(int)), head = 0, tail = 0, count = 0;
    for (int i = 0; i < m; i++) indeg[edges[i][1]]++;
    for (int u = 0; u < n; u++) if (indeg[u] == 0) queue[tail++] = u;
    while (head < tail) {
        int u = queue[head++];
        order[count++] = u;
        for (int i = 0; i < m; i++)                       /* edge list scan: O(V·E), fine for small graphs */
            if (edges[i][0] == u && --indeg[edges[i][1]] == 0) queue[tail++] = edges[i][1];
    }
    free(indeg); free(queue);
    return count;
}

int main(void) {
    int edges[][2] = {{0, 1}, {0, 2}, {1, 3}, {2, 3}}, order[4];
    int count = topo_order(4, edges, 4, order);
    for (int i = 0; i < count; i++) printf("%d ", order[i]);   /* 0 1 2 3 */
    printf("\n");
    return 0;
}
```
```cpp
#include <iostream>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<int> topoOrder(int n, const vector<pair<int, int>>& edges) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0), order;
    for (auto [u, v] : edges) { adj[u].push_back(v); indeg[v]++; }
    queue<int> q;
    for (int u = 0; u < n; u++) if (indeg[u] == 0) q.push(u);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);
    }
    if ((int)order.size() < n) return {};   // cycle
    return order;
}

int main() {
    for (int u : topoOrder(4, {{0, 1}, {0, 2}, {1, 3}, {2, 3}})) cout << u << " ";   // 0 1 2 3
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    static List<Integer> topoOrder(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); indeg[e[1]]++; }
        Deque<Integer> q = new ArrayDeque<>();
        for (int u = 0; u < n; u++) if (indeg[u] == 0) q.offer(u);
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
        }
        return order.size() == n ? order : null;
    }

    public static void main(String[] args) {
        System.out.println(topoOrder(4, new int[][]{{0, 1}, {0, 2}, {1, 3}, {2, 3}}));   // [0, 1, 2, 3]
        System.out.println(topoOrder(3, new int[][]{{0, 1}, {1, 2}, {2, 0}}));           // null
    }
}
```
```javascript
function topoOrder(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (const [u, v] of edges) { adj[u].push(v); indeg[v]++; }
  const queue = [];
  for (let u = 0; u < n; u++) if (indeg[u] === 0) queue.push(u);
  for (let head = 0; head < queue.length; head++) {
    for (const v of adj[queue[head]]) if (--indeg[v] === 0) queue.push(v);
  }
  return queue.length === n ? queue : null;   // the queue itself is the order
}

console.log(topoOrder(4, [[0, 1], [0, 2], [1, 3], [2, 3]]).join(" "));   // 0 1 2 3
console.log(topoOrder(3, [[0, 1], [1, 2], [2, 0]]));                     // null
```
:::

$O(V + E)$: every node is enqueued once and every edge is "removed" once. (The C version scans the edge list for brevity, which is $O(V \cdot E)$; build adjacency lists for real use.)

## DFS-based topological sort and cycle detection

DFS gives another method: a node is **finished** when all its descendants are finished. Listing nodes in **reverse finishing order** gives a topological order.

To detect a cycle in a **directed** graph, colour nodes: **white** (unvisited), **grey** (on the current DFS path), **black** (finished). Reaching a **grey** node means you've found an edge back into the current path: a cycle.

```playground Cycle detection with three colours
def has_cycle(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
    WHITE, GREY, BLACK = 0, 1, 2
    color = [WHITE] * n

    def dfs(u):
        color[u] = GREY
        for v in adj[u]:
            if color[v] == GREY:          # back edge into the current path
                return True
            if color[v] == WHITE and dfs(v):
                return True
        color[u] = BLACK
        return False

    return any(color[u] == WHITE and dfs(u) for u in range(n))

print(has_cycle(4, [(0, 1), (1, 2), (2, 3)]))          # False
print(has_cycle(4, [(0, 1), (1, 2), (2, 0), (2, 3)]))  # True
print(has_cycle(3, [(0, 1), (0, 2), (1, 2)]))          # False: a diamond isn't a cycle
```

:::warning Undirected graphs are different
In an undirected graph every edge goes both ways, so "visiting a visited neighbour" happens trivially via the edge you just came along. Track each node's **parent** and ignore it, or use union-find (lesson 5) to detect cycles.
:::

## Where topological order is used

- Build systems (Make, Bazel), package managers, and spreadsheet recalculation
- Course schedules and project plans
- Instruction scheduling in compilers
- Dynamic programming on DAGs: process nodes in topological order so every dependency is computed first

```quiz
? When does a directed graph have a topological order?
+ Exactly when it has no directed cycle
- Always
- Only when it's connected
> A cycle means some node must come before itself.

? In Kahn's algorithm, which nodes can be placed next?
- Those with the most edges
+ Those with in-degree 0 among the nodes not yet placed
- Any node adjacent to the last one placed
> In-degree 0 means all its prerequisites are already placed.

? In three-colour DFS, what does reaching a grey node mean?
+ A directed cycle: an edge back into the current path
- The node is finished
- The graph is disconnected
> Grey nodes are on the current recursion path.
```
