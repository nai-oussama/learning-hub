---
title: BFS and DFS
minutes: 40
---

Two traversals power most graph algorithms. **Breadth-first search** spreads out in rings from the start and finds **shortest paths** in unweighted graphs. **Depth-first search** dives as deep as it can before backtracking, and is the tool for **connectivity, cycles and ordering**. Both visit every node and edge once: $O(V + E)$.

## The one rule: mark nodes visited

Unlike trees, graphs can have cycles. Without a record of visited nodes, a traversal would loop forever. Mark a node when you **first discover** it (when it's added to the queue or stack), so it's never added twice.

## BFS: shortest paths in unweighted graphs

Use a queue. Everything at distance 1 is processed before anything at distance 2, and so on, so the first time you reach a node is via a shortest path.

:::code
```python
from collections import deque

def bfs_distances(adj, start):
    dist = [-1] * len(adj)               # -1 = not reached yet
    dist[start] = 0
    q = deque([start])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == -1:            # first discovery = shortest distance
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

adj = [[1, 2], [0, 2, 3], [0, 1], [1, 4], [3], []]   # node 5 is isolated
print(bfs_distances(adj, 0))   # [0, 1, 1, 2, 3, -1]
```
```c
#include <stdio.h>
#include <stdlib.h>

/* adj as arrays: deg[u] neighbours of u in adj[u][0..deg[u]). */
void bfs_distances(int n, int adj[][4], const int *deg, int start, int *dist) {
    int *queue = malloc(n * sizeof(int)), head = 0, tail = 0;
    for (int i = 0; i < n; i++) dist[i] = -1;
    dist[start] = 0;
    queue[tail++] = start;
    while (head < tail) {
        int u = queue[head++];
        for (int i = 0; i < deg[u]; i++) {
            int v = adj[u][i];
            if (dist[v] == -1) { dist[v] = dist[u] + 1; queue[tail++] = v; }
        }
    }
    free(queue);
}

int main(void) {
    int adj[6][4] = {{1, 2}, {0, 2, 3}, {0, 1}, {1, 4}, {3}, {0}};
    int deg[6] = {2, 3, 2, 2, 1, 0}, dist[6];
    bfs_distances(6, adj, deg, 0, dist);
    for (int i = 0; i < 6; i++) printf("%d ", dist[i]);   /* 0 1 1 2 3 -1 */
    printf("\n");
    return 0;
}
```
```cpp
#include <iostream>
#include <queue>
#include <vector>
using namespace std;

vector<int> bfsDistances(const vector<vector<int>>& adj, int start) {
    vector<int> dist(adj.size(), -1);
    dist[start] = 0;
    queue<int> q;
    q.push(start);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u])
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }
    }
    return dist;
}

int main() {
    vector<vector<int>> adj = {{1, 2}, {0, 2, 3}, {0, 1}, {1, 4}, {3}, {}};
    for (int d : bfsDistances(adj, 0)) cout << d << " ";   // 0 1 1 2 3 -1
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    static int[] bfsDistances(List<List<Integer>> adj, int start) {
        int[] dist = new int[adj.size()];
        Arrays.fill(dist, -1);
        dist[start] = 0;
        Deque<Integer> q = new ArrayDeque<>();
        q.offer(start);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : adj.get(u))
                if (dist[v] == -1) { dist[v] = dist[u] + 1; q.offer(v); }
        }
        return dist;
    }

    public static void main(String[] args) {
        List<List<Integer>> adj = List.of(List.of(1, 2), List.of(0, 2, 3), List.of(0, 1), List.of(1, 4), List.of(3), List.of());
        System.out.println(Arrays.toString(bfsDistances(adj, 0)));   // [0, 1, 1, 2, 3, -1]
    }
}
```
```javascript
function bfsDistances(adj, start) {
  const dist = new Array(adj.length).fill(-1);
  dist[start] = 0;
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {   // head index instead of shift()
    const u = queue[head];
    for (const v of adj[u]) {
      if (dist[v] === -1) { dist[v] = dist[u] + 1; queue.push(v); }
    }
  }
  return dist;
}

console.log(bfsDistances([[1, 2], [0, 2, 3], [0, 1], [1, 4], [3], []], 0).join(" "));   // 0 1 1 2 3 -1
```
:::

To recover the actual path, store each node's **parent** when you discover it, then walk back from the target.

:::tip Multi-source BFS
Need the distance from every cell to the **nearest** of several sources (the nearest hospital, the first rotten orange)? Put **all** the sources in the queue at distance 0 before starting. One BFS answers it in $O(V + E)$.
:::

## DFS: explore, then backtrack

Use recursion (or an explicit stack). DFS is perfect for "visit everything reachable", counting **connected components**, and as the engine of topological sort and cycle detection.

```playground Count connected components with DFS
import sys
sys.setrecursionlimit(10_000)

def count_components(n, edges):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v); adj[v].append(u)
    seen = [False] * n

    def dfs(u):
        seen[u] = True
        for v in adj[u]:
            if not seen[v]:
                dfs(v)

    components = 0
    for u in range(n):
        if not seen[u]:
            components += 1        # u starts a new component
            dfs(u)                 # mark everything reachable from it
    return components

print(count_components(5, [(0, 1), (1, 2), (3, 4)]))   # 2
print(count_components(4, []))                         # 4
```

## Grids: BFS and DFS without building a graph

For grids, the neighbours come from directions, and "visited" can be a 2D array, or you can overwrite cells in place:

```playground Flood fill a grid with BFS
from collections import deque

grid = [list(row) for row in [
    "..##.",
    ".#...",
    "...#.",
    "##.#.",
]]

def fill(grid, sr, sc, mark):
    R, C = len(grid), len(grid[0])
    q = deque([(sr, sc)])
    grid[sr][sc] = mark
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == ".":
                grid[nr][nc] = mark       # mark on discovery
                q.append((nr, nc))

fill(grid, 0, 0, "~")
print("\n".join("".join(row) for row in grid))
```

## BFS or DFS?

| Problem | Use |
|---|---|
| Shortest path, fewest moves, minimum steps (unweighted) | **BFS** |
| Nearest of several sources | **Multi-source BFS** |
| Is there any path? Count components, flood fill | Either (DFS is shorter to write) |
| Detect cycles, topological order, find bridges | **DFS** |
| Very deep graphs | BFS, or DFS with an explicit stack (avoid recursion limits) |

```quiz
? Why does BFS find shortest paths in an unweighted graph?
+ It processes nodes in order of distance, so a node is first reached by a shortest path
- It always goes deeper first
- It sorts the edges
> The queue finishes each distance level before the next.

? When should a node be marked visited in BFS?
+ When it's first added to the queue
- When it's removed from the queue
- Never; BFS doesn't need it
> Marking on discovery prevents the same node being queued many times.

? How do you count connected components?
- One BFS from node 0
+ Start a DFS or BFS from every node not yet visited, counting how many you start
- Count the edges
> Each new start discovers one whole component.
```
