---
title: Problem Set: Graphs
minutes: 180
---

For every problem: what are the **nodes**, what are the **edges**, are they **weighted** or **directed**, and what is being asked: reachability, shortest path, ordering, or connectivity? Those answers pick the algorithm for you.

:::easy Flood Fill
*Like LeetCode 733.*

Starting from pixel `(sr, sc)`, recolour it and every pixel connected to it horizontally or vertically **with the same original colour** to `color`. Return the image.

**Example:** `[[1,1,1],[1,1,0],[1,0,1]]`, start `(1, 1)`, colour 2 → `[[2,2,2],[2,2,0],[2,0,1]]`

```playground Flood Fill
def flood_fill(image, sr, sc, color):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2, [[2, 2, 2], [2, 2, 0], [2, 0, 1]]),
    ([[0, 0, 0], [0, 0, 0]], 0, 0, 0, [[0, 0, 0], [0, 0, 0]]),
    ([[0, 1], [1, 0]], 0, 0, 3, [[3, 1], [1, 0]]),
]
for image, sr, sc, color, want in tests:
    got = flood_fill([row[:] for row in image], sr, sc, color)
    print("✅" if got == want else "❌", f"flood_fill({image}, {sr}, {sc}, {color}) = {got}")
```

- [ ] I solved it

:::hint
DFS or BFS from the start, only stepping onto cells of the original colour. Watch the second test: if the new colour equals the old one, a naive version loops forever.
:::

:::solution
If the colour doesn't change, return immediately. Otherwise BFS from the start, recolouring each cell when it's discovered, which also marks it visited. **Time** $O(R \cdot C)$, **space** $O(R \cdot C)$ for the queue.

:::code
```python
from collections import deque

def flood_fill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return image
    R, C = len(image), len(image[0])
    image[sr][sc] = color
    q = deque([(sr, sc)])
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and image[nr][nc] == old:
                image[nr][nc] = color
                q.append((nr, nc))
    return image
```
```c
static void fill(int **image, int rows, int cols, int r, int c, int old, int color) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || image[r][c] != old) return;
    image[r][c] = color;
    fill(image, rows, cols, r + 1, c, old, color);
    fill(image, rows, cols, r - 1, c, old, color);
    fill(image, rows, cols, r, c + 1, old, color);
    fill(image, rows, cols, r, c - 1, old, color);
}

void flood_fill(int **image, int rows, int cols, int sr, int sc, int color) {
    int old = image[sr][sc];
    if (old != color) fill(image, rows, cols, sr, sc, old, color);
}
```
```cpp
#include <vector>
using namespace std;

void fill(vector<vector<int>>& img, int r, int c, int old, int color) {
    if (r < 0 || r >= (int)img.size() || c < 0 || c >= (int)img[0].size() || img[r][c] != old) return;
    img[r][c] = color;
    fill(img, r + 1, c, old, color); fill(img, r - 1, c, old, color);
    fill(img, r, c + 1, old, color); fill(img, r, c - 1, old, color);
}

vector<vector<int>> floodFill(vector<vector<int>> image, int sr, int sc, int color) {
    if (image[sr][sc] != color) fill(image, sr, sc, image[sr][sc], color);
    return image;
}
```
```java
class Solution {
    static int[][] floodFill(int[][] image, int sr, int sc, int color) {
        if (image[sr][sc] != color) fill(image, sr, sc, image[sr][sc], color);
        return image;
    }

    static void fill(int[][] img, int r, int c, int old, int color) {
        if (r < 0 || r >= img.length || c < 0 || c >= img[0].length || img[r][c] != old) return;
        img[r][c] = color;
        fill(img, r + 1, c, old, color); fill(img, r - 1, c, old, color);
        fill(img, r, c + 1, old, color); fill(img, r, c - 1, old, color);
    }
}
```
```javascript
function floodFill(image, sr, sc, color) {
  const old = image[sr][sc];
  if (old === color) return image;
  const stack = [[sr, sc]];
  image[sr][sc] = color;
  while (stack.length) {
    const [r, c] = stack.pop();
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < image.length && nc >= 0 && nc < image[0].length && image[nr][nc] === old) {
        image[nr][nc] = color;
        stack.push([nr, nc]);
      }
    }
  }
  return image;
}
```
:::

The recursive C, C++ and Java versions are shortest; for very large images, use the explicit stack shown in the JavaScript version to avoid deep recursion.
:::
:::

:::easy Does a Path Exist?
*Like LeetCode 1971.*

Given `n` nodes labelled `0..n-1` and a list of undirected edges, return whether there's a path from `source` to `destination`.

```playground Does a Path Exist
def valid_path(n, edges, source, destination):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    (3, [[0, 1], [1, 2], [2, 0]], 0, 2, True),
    (6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5, False),
    (1, [], 0, 0, True),
    (4, [[0, 1], [2, 3]], 1, 0, True),
]
chain = [[i, i + 1] for i in range(99_999)]
tests.append((100_000, chain, 0, 99_999, True))
for n, edges, s, d, want in tests:
    got = valid_path(n, edges, s, d)
    print("✅" if got == want else "❌", f"valid_path(n={n}, {len(edges)} edges, {s} -> {d}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Build an adjacency list and run BFS from `source`, or union every edge with union-find and check whether both ends share a root. Beware: the last test is a 100,000-node chain, too deep for naive recursion in Python.
:::

:::solution
Union-find: merge the endpoints of every edge, then compare roots. **Time** $O(E \cdot \alpha(n))$, **space** $O(n)$, and no recursion at all. BFS works equally well in $O(n + E)$.

:::code
```python
def valid_path(n, edges, source, destination):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in edges:
        parent[find(u)] = find(v)
    return find(source) == find(destination)
```
```c
#include <stdbool.h>
#include <stdlib.h>

static int find(int *parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

bool valid_path(int n, int edges[][2], int m, int source, int destination) {
    int *parent = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) parent[i] = i;
    for (int i = 0; i < m; i++) parent[find(parent, edges[i][0])] = find(parent, edges[i][1]);
    bool ok = find(parent, source) == find(parent, destination);
    free(parent);
    return ok;
}
```
```cpp
#include <numeric>
#include <vector>
using namespace std;

bool validPath(int n, const vector<vector<int>>& edges, int source, int destination) {
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    auto find = [&](int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    };
    for (auto& e : edges) parent[find(e[0])] = find(e[1]);
    return find(source) == find(destination);
}
```
```java
class Solution {
    static boolean validPath(int n, int[][] edges, int source, int destination) {
        int[] parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        for (int[] e : edges) parent[find(parent, e[0])] = find(parent, e[1]);
        return find(parent, source) == find(parent, destination);
    }

    static int find(int[] parent, int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
}
```
```javascript
function validPath(n, edges, source, destination) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  };
  for (const [u, v] of edges) parent[find(u)] = find(v);
  return find(source) === find(destination);
}
```
:::
:::
:::

:::medium Number of Islands
*Like LeetCode 200.*

A grid contains `"1"` (land) and `"0"` (water). An island is land connected horizontally or vertically. Count the islands.

```playground Number of Islands
def num_islands(grid):
    # Write your solution here
    pass

# ---- tests ----
g1 = ["11110", "11010", "11000", "00000"]
g2 = ["11000", "11000", "00100", "00011"]
g3 = ["1010101", "0101010", "1010101"]
tests = [(g1, 1), (g2, 3), (g3, 11), (["0"], 0), (["1"], 1)]
for g, want in tests:
    got = num_islands([list(row) for row in g])
    print("✅" if got == want else "❌", f"num_islands({g}) = {got}, expected {want}")
big = [list("1" * 300) for _ in range(300)]
print("✅" if num_islands(big) == 1 else "❌", "one 300×300 island (90,000 cells)")
```

- [ ] I solved it

:::hint
Scan every cell. Each time you find unvisited land, that's a new island: count it, then BFS or DFS to "sink" the whole island (turn its cells to `"0"`) so it isn't counted again. The big test is too deep for recursive DFS in Python; use BFS or an explicit stack.
:::

:::solution
Counting components in an implicit grid graph. Each cell is visited a constant number of times: **time** $O(R \cdot C)$, **space** $O(R \cdot C)$ in the worst case for the queue. Sinking cells in place avoids a separate visited array.

:::code
```python
from collections import deque

def num_islands(grid):
    R, C = len(grid), len(grid[0])
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] != "1":
                continue
            count += 1
            grid[r][c] = "0"
            q = deque([(r, c)])
            while q:
                cr, cc = q.popleft()
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = cr + dr, cc + dc
                    if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == "1":
                        grid[nr][nc] = "0"
                        q.append((nr, nc))
    return count
```
```c
#include <stdlib.h>

int num_islands(char **grid, int rows, int cols) {
    int *queue = malloc(rows * cols * sizeof(int)), count = 0;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] != '1') continue;
            count++;
            int head = 0, tail = 0;
            grid[r][c] = '0';
            queue[tail++] = r * cols + c;
            while (head < tail) {
                int cell = queue[head++], cr = cell / cols, cc = cell % cols;
                for (int d = 0; d < 4; d++) {
                    int nr = cr + dr[d], nc = cc + dc[d];
                    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] == '1') {
                        grid[nr][nc] = '0';
                        queue[tail++] = nr * cols + nc;
                    }
                }
            }
        }
    free(queue);
    return count;
}
```
```cpp
#include <queue>
#include <utility>
#include <vector>
using namespace std;

int numIslands(vector<vector<char>>& grid) {
    int R = grid.size(), C = grid[0].size(), count = 0;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (grid[r][c] != '1') continue;
            count++;
            grid[r][c] = '0';
            queue<pair<int, int>> q;
            q.push({r, c});
            while (!q.empty()) {
                auto [cr, cc] = q.front(); q.pop();
                for (int d = 0; d < 4; d++) {
                    int nr = cr + dr[d], nc = cc + dc[d];
                    if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == '1') {
                        grid[nr][nc] = '0';
                        q.push({nr, nc});
                    }
                }
            }
        }
    return count;
}
```
```java
import java.util.*;

class Solution {
    static int numIslands(char[][] grid) {
        int R = grid.length, C = grid[0].length, count = 0;
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        for (int r = 0; r < R; r++)
            for (int c = 0; c < C; c++) {
                if (grid[r][c] != '1') continue;
                count++;
                grid[r][c] = '0';
                Deque<int[]> q = new ArrayDeque<>();
                q.offer(new int[]{r, c});
                while (!q.isEmpty()) {
                    int[] cell = q.poll();
                    for (int[] d : dirs) {
                        int nr = cell[0] + d[0], nc = cell[1] + d[1];
                        if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] == '1') {
                            grid[nr][nc] = '0';
                            q.offer(new int[]{nr, nc});
                        }
                    }
                }
            }
        return count;
    }
}
```
```javascript
function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  let count = 0;
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {
      if (grid[r][c] !== "1") continue;
      count++;
      grid[r][c] = "0";
      const stack = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop();
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = cr + dr, nc = cc + dc;
          if (nr >= 0 && nr < R && nc >= 0 && nc < C && grid[nr][nc] === "1") {
            grid[nr][nc] = "0";
            stack.push([nr, nc]);
          }
        }
      }
    }
  return count;
}
```
:::
:::
:::

:::medium Course Schedule
*Like LeetCode 210.*

There are `n` courses. `prerequisites` contains pairs `[a, b]`, meaning you must take `b` before `a`. Return **any** order in which you can take all courses, or an empty list if it's impossible.

```playground Course Schedule
def find_order(n, prerequisites):
    # Write your solution here
    pass

# ---- tests ----
def valid(n, prereqs, order):
    if order is None or sorted(order) != list(range(n)): return False
    pos = {c: i for i, c in enumerate(order)}
    return all(pos[b] < pos[a] for a, b in prereqs)
tests = [
    (2, [[1, 0]], True),
    (4, [[1, 0], [2, 0], [3, 1], [3, 2]], True),
    (1, [], True),
    (2, [[1, 0], [0, 1]], False),
    (3, [[0, 1], [1, 2], [2, 0]], False),
]
for n, prereqs, possible in tests:
    got = find_order(n, prereqs)
    ok = valid(n, prereqs, got) if possible else got == []
    print("✅" if ok else "❌", f"find_order({n}, {prereqs}) = {got}")
```

- [ ] I solved it

:::hint
Courses are nodes; `[a, b]` is a directed edge `b → a`. You need a topological order: use Kahn's algorithm, and if it can't place every course, there's a cycle.
:::

:::solution
Kahn's algorithm from lesson 3. If fewer than `n` courses come out, the remaining ones sit on a cycle, so return `[]`. **Time** $O(n + E)$, **space** $O(n + E)$.

:::code
```python
from collections import deque

def find_order(n, prerequisites):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in prerequisites:
        adj[b].append(a)
        indeg[a] += 1
    q = deque(c for c in range(n) if indeg[c] == 0)
    order = []
    while q:
        c = q.popleft()
        order.append(c)
        for nxt in adj[c]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
    return order if len(order) == n else []
```
```c
#include <stdlib.h>

/* Writes the order into out and returns its length (0 if impossible). */
int find_order(int n, int prereq[][2], int m, int *out) {
    int *indeg = calloc(n, sizeof(int)), *start = calloc(n + 1, sizeof(int)), *adj = malloc(m * sizeof(int));
    for (int i = 0; i < m; i++) { indeg[prereq[i][0]]++; start[prereq[i][1] + 1]++; }
    for (int i = 0; i < n; i++) start[i + 1] += start[i];
    int *fill = calloc(n, sizeof(int));
    for (int i = 0; i < m; i++) { int b = prereq[i][1]; adj[start[b] + fill[b]++] = prereq[i][0]; }
    int head = 0, tail = 0;
    for (int c = 0; c < n; c++) if (indeg[c] == 0) out[tail++] = c;   /* out doubles as the queue */
    while (head < tail) {
        int c = out[head++];
        for (int i = start[c]; i < start[c + 1]; i++) if (--indeg[adj[i]] == 0) out[tail++] = adj[i];
    }
    free(indeg); free(start); free(adj); free(fill);
    return tail == n ? n : 0;
}
```
```cpp
#include <queue>
#include <vector>
using namespace std;

vector<int> findOrder(int n, const vector<vector<int>>& prerequisites) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0), order;
    for (auto& p : prerequisites) { adj[p[1]].push_back(p[0]); indeg[p[0]]++; }
    queue<int> q;
    for (int c = 0; c < n; c++) if (indeg[c] == 0) q.push(c);
    while (!q.empty()) {
        int c = q.front(); q.pop();
        order.push_back(c);
        for (int nxt : adj[c]) if (--indeg[nxt] == 0) q.push(nxt);
    }
    if ((int)order.size() < n) return {};
    return order;
}
```
```java
import java.util.*;

class Solution {
    static int[] findOrder(int n, int[][] prerequisites) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        int[] indeg = new int[n];
        for (int[] p : prerequisites) { adj.get(p[1]).add(p[0]); indeg[p[0]]++; }
        Deque<Integer> q = new ArrayDeque<>();
        for (int c = 0; c < n; c++) if (indeg[c] == 0) q.offer(c);
        int[] order = new int[n];
        int k = 0;
        while (!q.isEmpty()) {
            int c = q.poll();
            order[k++] = c;
            for (int nxt : adj.get(c)) if (--indeg[nxt] == 0) q.offer(nxt);
        }
        return k == n ? order : new int[0];
    }
}
```
```javascript
function findOrder(n, prerequisites) {
  const adj = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (const [a, b] of prerequisites) { adj[b].push(a); indeg[a]++; }
  const order = [];
  for (let c = 0; c < n; c++) if (indeg[c] === 0) order.push(c);
  for (let head = 0; head < order.length; head++)
    for (const nxt of adj[order[head]]) if (--indeg[nxt] === 0) order.push(nxt);
  return order.length === n ? order : [];
}
```
:::
:::
:::

:::medium Network Delay Time
*Like LeetCode 743.*

`times[i] = [u, v, w]` means a signal takes `w` time to travel from node `u` to node `v` (directed). Nodes are labelled `1..n`. A signal is sent from node `k`. Return how long until **all** nodes have received it, or `-1` if some never do.

**Example:** `times = [[2,1,1],[2,3,1],[3,4,1]], n = 4, k = 2` → `2`

```playground Network Delay Time
def network_delay_time(times, n, k):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2, 2),
    ([[1, 2, 1]], 2, 1, 1),
    ([[1, 2, 1]], 2, 2, -1),
    ([[1, 2, 5], [1, 3, 1], [3, 2, 1]], 3, 1, 2),
    ([[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1, 3),
]
for times, n, k, want in tests:
    got = network_delay_time(times, n, k)
    print("✅" if got == want else "❌", f"network_delay_time({times}, {n}, {k}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Shortest path from `k` to every node with non-negative weights: Dijkstra. The answer is the **largest** of those shortest distances, or `-1` if any node is unreachable.
:::

:::solution
Run Dijkstra from `k`; take the maximum distance. **Time** $O((n + E) \log n)$, **space** $O(n + E)$. The C version uses the $O(n^2)$ matrix variant, which is fine for $n \le 100$.

:::code
```python
import heapq

def network_delay_time(times, n, k):
    adj = [[] for _ in range(n + 1)]
    for u, v, w in times:
        adj[u].append((v, w))
    dist = [float("inf")] * (n + 1)
    dist[k] = 0
    heap = [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(heap, (dist[v], v))
    worst = max(dist[1:])
    return -1 if worst == float("inf") else worst
```
```c
#include <limits.h>

#define MAXN 101

int network_delay_time(int times[][3], int m, int n, int k) {
    static int w[MAXN][MAXN];
    int dist[MAXN], done[MAXN] = {0};
    for (int i = 1; i <= n; i++) { dist[i] = INT_MAX; for (int j = 1; j <= n; j++) w[i][j] = -1; }
    for (int i = 0; i < m; i++) w[times[i][0]][times[i][1]] = times[i][2];
    dist[k] = 0;
    for (int step = 0; step < n; step++) {
        int u = -1;
        for (int i = 1; i <= n; i++)
            if (!done[i] && dist[i] != INT_MAX && (u == -1 || dist[i] < dist[u])) u = i;
        if (u == -1) return -1;                           /* some node is unreachable */
        done[u] = 1;
        for (int v = 1; v <= n; v++)
            if (w[u][v] >= 0 && dist[u] + w[u][v] < dist[v]) dist[v] = dist[u] + w[u][v];
    }
    int worst = 0;
    for (int i = 1; i <= n; i++) if (dist[i] > worst) worst = dist[i];
    return worst;
}
```
```cpp
#include <climits>
#include <functional>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

int networkDelayTime(const vector<vector<int>>& times, int n, int k) {
    vector<vector<pair<int, int>>> adj(n + 1);
    for (auto& t : times) adj[t[0]].push_back({t[1], t[2]});
    vector<int> dist(n + 1, INT_MAX);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> heap;
    dist[k] = 0;
    heap.push({0, k});
    while (!heap.empty()) {
        auto [d, u] = heap.top(); heap.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; heap.push({dist[v], v}); }
    }
    int worst = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == INT_MAX) return -1;
        worst = max(worst, dist[i]);
    }
    return worst;
}
```
```java
import java.util.*;

class Solution {
    static int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] t : times) adj.get(t[0]).add(new int[]{t[1], t[2]});
        int[] dist = new int[n + 1];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[k] = 0;
        PriorityQueue<int[]> heap = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        heap.add(new int[]{0, k});
        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int d = top[0], u = top[1];
            if (d > dist[u]) continue;
            for (int[] e : adj.get(u))
                if (d + e[1] < dist[e[0]]) { dist[e[0]] = d + e[1]; heap.add(new int[]{dist[e[0]], e[0]}); }
        }
        int worst = 0;
        for (int i = 1; i <= n; i++) {
            if (dist[i] == Integer.MAX_VALUE) return -1;
            worst = Math.max(worst, dist[i]);
        }
        return worst;
    }
}
```
```javascript
function networkDelayTime(times, n, k) {
  // With n ≤ 100, the O(n^2) Dijkstra needs no heap.
  const adj = Array.from({ length: n + 1 }, () => []);
  for (const [u, v, w] of times) adj[u].push([v, w]);
  const dist = new Array(n + 1).fill(Infinity), done = new Array(n + 1).fill(false);
  dist[k] = 0;
  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let i = 1; i <= n; i++) if (!done[i] && dist[i] < Infinity && (u === -1 || dist[i] < dist[u])) u = i;
    if (u === -1) return -1;
    done[u] = true;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return Math.max(...dist.slice(1));
}
```
:::
:::
:::

:::medium Redundant Connection
*Like LeetCode 684.*

A tree with `n` nodes (labelled `1..n`) had **one extra edge** added, creating exactly one cycle. Given the edges in order, return the edge that can be removed to make it a tree again. If several qualify, return the one that appears **last** in the input.

**Example:** `[[1,2],[1,3],[2,3]]` → `[2, 3]`

```playground Redundant Connection
def find_redundant_connection(edges):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([[1, 2], [1, 3], [2, 3]], [2, 3]),
    ([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]], [1, 4]),
    ([[3, 4], [1, 2], [2, 4], [3, 5], [2, 5]], [2, 5]),
]
for edges, want in tests:
    got = find_redundant_connection(edges)
    print("✅" if got == want else "❌", f"find_redundant_connection({edges}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Add edges one at a time with union-find. The first edge whose two ends are **already connected** closes the cycle. Since there's only one cycle, that's also the last such edge in the input.
:::

:::solution
Union each edge; the first `union` that fails is the answer. **Time** $O(n \cdot \alpha(n))$, **space** $O(n)$. This is exactly how Kruskal's algorithm rejects edges.

:::code
```python
def find_redundant_connection(edges):
    parent = list(range(len(edges) + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for u, v in edges:
        ru, rv = find(u), find(v)
        if ru == rv:
            return [u, v]
        parent[ru] = rv
    return []
```
```c
static int find(int *parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

/* Returns the index of the redundant edge in edges. */
int find_redundant_connection(int edges[][2], int m) {
    int parent[1001];
    for (int i = 0; i <= m; i++) parent[i] = i;
    for (int i = 0; i < m; i++) {
        int ru = find(parent, edges[i][0]), rv = find(parent, edges[i][1]);
        if (ru == rv) return i;
        parent[ru] = rv;
    }
    return -1;
}
```
```cpp
#include <numeric>
#include <vector>
using namespace std;

vector<int> findRedundantConnection(const vector<vector<int>>& edges) {
    vector<int> parent(edges.size() + 1);
    iota(parent.begin(), parent.end(), 0);
    auto find = [&](int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    };
    for (auto& e : edges) {
        int ru = find(e[0]), rv = find(e[1]);
        if (ru == rv) return e;
        parent[ru] = rv;
    }
    return {};
}
```
```java
class Solution {
    static int[] findRedundantConnection(int[][] edges) {
        int[] parent = new int[edges.length + 1];
        for (int i = 0; i < parent.length; i++) parent[i] = i;
        for (int[] e : edges) {
            int ru = find(parent, e[0]), rv = find(parent, e[1]);
            if (ru == rv) return e;
            parent[ru] = rv;
        }
        return new int[0];
    }

    static int find(int[] parent, int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
}
```
```javascript
function findRedundantConnection(edges) {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  };
  for (const [u, v] of edges) {
    const ru = find(u), rv = find(v);
    if (ru === rv) return [u, v];
    parent[ru] = rv;
  }
  return [];
}
```
:::
:::
:::

:::hard Word Ladder
*Like LeetCode 127.*

Transform `begin_word` into `end_word` by changing **one letter at a time**, where every intermediate word must be in `word_list`. Return the number of words in the **shortest** such sequence (counting both ends), or `0` if it's impossible.

**Example:** `"hit"` → `"cog"` with `["hot","dot","dog","lot","log","cog"]` → `5` (hit, hot, dot, dog, cog)

```playground Word Ladder
def ladder_length(begin_word, end_word, word_list):
    # Write your solution here
    pass

# ---- tests ----
words = ["hot", "dot", "dog", "lot", "log", "cog"]
tests = [
    ("hit", "cog", words, 5),
    ("hit", "cog", ["hot", "dot", "dog", "lot", "log"], 0),
    ("a", "c", ["a", "b", "c"], 2),
    ("hot", "dog", ["hot", "dog"], 0),
    ("lost", "cost", ["most", "fist", "lost", "cost", "fish"], 2),
]
for b, e, wl, want in tests:
    got = ladder_length(b, e, list(wl))
    print("✅" if got == want else "❌", f"ladder_length({b!r}, {e!r}) = {got}, expected {want}")
import itertools, string
big = ["".join(p) for p in itertools.product("abcdefghij", repeat=4)]   # 10,000 words
got = ladder_length("aaaa", "jjjj", big)
print("✅" if got == 5 else "❌", f"10,000-word dictionary: {got}, expected 5")
```

- [ ] I solved it

:::hint
Words are nodes; words one letter apart are neighbours. Shortest path in an unweighted graph means BFS. Don't compare every pair of words. Instead, for a word of length $L$, generate its $25L$ possible one-letter changes and check each against a set of the dictionary words.
:::

:::solution
BFS from `begin_word`, generating neighbours by trying every letter in every position and keeping those in the word set. Remove words from the set when they're first reached, which doubles as the visited marker. **Time** $O(N \cdot L \cdot 26)$ set lookups (each costing $O(L)$ to hash) for $N$ words of length $L$, **space** $O(N \cdot L)$. The C version instead compares pairs of words ($O(N^2 \cdot L)$), which is simpler without a hash set.

:::code
```python
from collections import deque
import string

def ladder_length(begin_word, end_word, word_list):
    remaining = set(word_list)
    if end_word not in remaining:
        return 0
    q = deque([(begin_word, 1)])
    while q:
        word, steps = q.popleft()
        if word == end_word:
            return steps
        for i in range(len(word)):
            for ch in string.ascii_lowercase:
                nxt = word[:i] + ch + word[i + 1:]
                if nxt in remaining:
                    remaining.remove(nxt)          # visited
                    q.append((nxt, steps + 1))
    return 0
```
```c
#include <stdlib.h>
#include <string.h>

static int one_apart(const char *a, const char *b) {
    int diff = 0;
    for (; *a; a++, b++) if (*a != *b && ++diff > 1) return 0;
    return diff == 1;
}

int ladder_length(const char *begin, const char *end, const char **words, int n) {
    int target = -1;
    for (int i = 0; i < n; i++) if (strcmp(words[i], end) == 0) target = i;
    if (target < 0) return 0;
    int *dist = calloc(n, sizeof(int)), *queue = malloc(n * sizeof(int)), head = 0, tail = 0;
    for (int i = 0; i < n; i++)                       /* words reachable from begin in one step */
        if (one_apart(begin, words[i])) { dist[i] = 2; queue[tail++] = i; }
    while (head < tail) {
        int u = queue[head++];
        if (u == target) { int d = dist[u]; free(dist); free(queue); return d; }
        for (int v = 0; v < n; v++)
            if (!dist[v] && one_apart(words[u], words[v])) { dist[v] = dist[u] + 1; queue[tail++] = v; }
    }
    free(dist); free(queue);
    return 0;
}
```
```cpp
#include <queue>
#include <string>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;

int ladderLength(const string& begin, const string& end, const vector<string>& wordList) {
    unordered_set<string> remaining(wordList.begin(), wordList.end());
    if (!remaining.count(end)) return 0;
    queue<pair<string, int>> q;
    q.push({begin, 1});
    while (!q.empty()) {
        auto [word, steps] = q.front(); q.pop();
        if (word == end) return steps;
        for (size_t i = 0; i < word.size(); i++) {
            string next = word;
            for (char ch = 'a'; ch <= 'z'; ch++) {
                next[i] = ch;
                if (remaining.erase(next)) q.push({next, steps + 1});
            }
        }
    }
    return 0;
}
```
```java
import java.util.*;

class Solution {
    static int ladderLength(String begin, String end, List<String> wordList) {
        Set<String> remaining = new HashSet<>(wordList);
        if (!remaining.contains(end)) return 0;
        Deque<String> q = new ArrayDeque<>();
        q.offer(begin);
        for (int steps = 1; !q.isEmpty(); steps++) {
            for (int size = q.size(); size > 0; size--) {
                String word = q.poll();
                if (word.equals(end)) return steps;
                char[] chars = word.toCharArray();
                for (int i = 0; i < chars.length; i++) {
                    char original = chars[i];
                    for (char ch = 'a'; ch <= 'z'; ch++) {
                        chars[i] = ch;
                        String next = new String(chars);
                        if (remaining.remove(next)) q.offer(next);
                    }
                    chars[i] = original;
                }
            }
        }
        return 0;
    }
}
```
```javascript
function ladderLength(begin, end, wordList) {
  const remaining = new Set(wordList);
  if (!remaining.has(end)) return 0;
  let level = [begin];
  for (let steps = 1; level.length; steps++) {
    const next = [];
    for (const word of level) {
      if (word === end) return steps;
      for (let i = 0; i < word.length; i++) {
        for (let c = 97; c <= 122; c++) {
          const cand = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1);
          if (remaining.delete(cand)) next.push(cand);
        }
      }
    }
    level = next;
  }
  return 0;
}
```
:::
:::
:::

:::hard Swim in Rising Water
*Like LeetCode 778.*

`grid[r][c]` is the elevation of each cell in an `n × n` grid. At time `t`, water everywhere is at depth `t`, and you can swim between adjacent cells only if **both** elevations are at most `t`. Starting at the top-left, what's the least time at which you can reach the bottom-right?

**Example:** `[[0,2],[1,3]]` → `3`

```playground Swim in Rising Water
def swim_in_water(grid):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(15)
spiral = [[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]
tests = [([[0, 2], [1, 3]], 3), (spiral, 16), ([[0]], 0), ([[3, 2], [0, 1]], 3)]
for grid, want in tests:
    got = swim_in_water([row[:] for row in grid])
    print("✅" if got == want else "❌", f"swim_in_water({grid}) = {got}, expected {want}")
n = 150
cells = random.sample(range(n * n), n * n)
big = [cells[i * n:(i + 1) * n] for i in range(n)]
got = swim_in_water(big)
print("✅" if isinstance(got, int) and got >= max(big[0][0], big[-1][-1]) else "❌", f"150×150 grid finished: {got}")
```

- [ ] I solved it

:::hint
The "cost" of a path isn't a sum: it's the **largest** elevation on it. Dijkstra still works if you replace `distance + weight` with `max(time so far, elevation of the next cell)`: always expand the cell reachable at the lowest time.
:::

:::solution
Dijkstra on the grid with path cost = maximum elevation along the path. Pop the cell with the smallest required time; the first time the bottom-right cell is popped, its time is the answer. This works because "max" never decreases along a path, just as sums of non-negative weights don't. **Time** $O(n^2 \log n)$, **space** $O(n^2)$. (Alternatives: binary search on `t` with a BFS check, or add cells to union-find in order of elevation until the corners connect.)

:::code
```python
import heapq

def swim_in_water(grid):
    n = len(grid)
    seen = [[False] * n for _ in range(n)]
    heap = [(grid[0][0], 0, 0)]
    seen[0][0] = True
    while heap:
        t, r, c = heapq.heappop(heap)
        if (r, c) == (n - 1, n - 1):
            return t
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < n and not seen[nr][nc]:
                seen[nr][nc] = True
                heapq.heappush(heap, (max(t, grid[nr][nc]), nr, nc))
```
```c
#include <stdlib.h>

/* Binary search on t with a flood-fill check: simpler than a heap in C. O(n^2 log(n^2)). */
static int reachable(int **grid, int n, int t, char *seen, int *stack) {
    if (grid[0][0] > t) return 0;
    int top = 0;
    for (int i = 0; i < n * n; i++) seen[i] = 0;
    seen[0] = 1;
    stack[top++] = 0;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (top) {
        int cell = stack[--top], r = cell / n, c = cell % n;
        if (cell == n * n - 1) return 1;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && !seen[nr * n + nc] && grid[nr][nc] <= t) {
                seen[nr * n + nc] = 1;
                stack[top++] = nr * n + nc;
            }
        }
    }
    return 0;
}

int swim_in_water(int **grid, int n) {
    char *seen = malloc(n * n);
    int *stack = malloc(n * n * sizeof(int));
    int lo = 0, hi = n * n - 1;                       /* elevations are a permutation of 0..n*n-1 */
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (reachable(grid, n, mid, seen, stack)) hi = mid;
        else lo = mid + 1;
    }
    free(seen); free(stack);
    return lo;
}
```
```cpp
#include <algorithm>
#include <functional>
#include <queue>
#include <tuple>
#include <vector>
using namespace std;

int swimInWater(const vector<vector<int>>& grid) {
    int n = grid.size();
    vector<vector<bool>> seen(n, vector<bool>(n, false));
    priority_queue<tuple<int, int, int>, vector<tuple<int, int, int>>, greater<>> heap;
    heap.push({grid[0][0], 0, 0});
    seen[0][0] = true;
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (!heap.empty()) {
        auto [t, r, c] = heap.top(); heap.pop();
        if (r == n - 1 && c == n - 1) return t;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < n && nc >= 0 && nc < n && !seen[nr][nc]) {
                seen[nr][nc] = true;
                heap.push({max(t, grid[nr][nc]), nr, nc});
            }
        }
    }
    return -1;
}
```
```java
import java.util.*;

class Solution {
    static int swimInWater(int[][] grid) {
        int n = grid.length;
        boolean[][] seen = new boolean[n][n];
        PriorityQueue<int[]> heap = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        heap.add(new int[]{grid[0][0], 0, 0});
        seen[0][0] = true;
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int t = top[0], r = top[1], c = top[2];
            if (r == n - 1 && c == n - 1) return t;
            for (int[] d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < n && nc >= 0 && nc < n && !seen[nr][nc]) {
                    seen[nr][nc] = true;
                    heap.add(new int[]{Math.max(t, grid[nr][nc]), nr, nc});
                }
            }
        }
        return -1;
    }
}
```
```javascript
function swimInWater(grid) {
  // Union-find: add cells in order of elevation until the two corners are connected.
  const n = grid.length;
  const parent = Array.from({ length: n * n }, (_, i) => i);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push([grid[r][c], r, c]);
  cells.sort((a, b) => a[0] - b[0]);
  const open = new Array(n * n).fill(false);
  for (const [t, r, c] of cells) {
    open[r * n + c] = true;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && open[nr * n + nc]) parent[find(r * n + c)] = find(nr * n + nc);
    }
    if (open[0] && open[n * n - 1] && find(0) === find(n * n - 1)) return t;
  }
  return -1;
}
```
:::

Three different correct approaches appear here: Dijkstra (Python, C++, Java), binary search on the answer (C), and union-find by elevation (JavaScript). Try implementing the other two in your own language.
:::
:::
