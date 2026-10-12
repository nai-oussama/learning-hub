---
title: Graphs and How to Store Them
minutes: 30
---

A **graph** is a set of **nodes** (also called vertices) connected by **edges**. It's the most general structure in this course: lists and trees are special graphs. Road maps, social networks, the web, package dependencies, airline routes and circuit boards are all graphs, and a huge number of problems become easy once you see the graph inside them.

## Vocabulary

| Term | Meaning | Example |
|---|---|---|
| **Undirected** | Edges go both ways | Friendship |
| **Directed** | Edges have a direction | "follows" on social media, a one-way street |
| **Weighted** | Edges carry a number | Road length, flight price |
| **Path** | A sequence of edges from one node to another | A route from home to work |
| **Cycle** | A path that returns to its start | A roundabout |
| **Connected** | Every node can reach every other (undirected) | One island, not an archipelago |
| **DAG** | Directed graph with no cycles | Course prerequisites, build steps |
| **Degree** | Number of edges at a node (in-degree / out-degree when directed) | Number of friends |

We write $V$ for the number of nodes and $E$ for the number of edges. A graph can have up to about $V^2$ edges (**dense**), but most real graphs are **sparse**: $E$ is close to $V$.

## Three ways to store a graph

Take this undirected graph with nodes 0 to 4:

```text
0 ── 1
│  ╱ │
2    3 ── 4
```

**1. Edge list:** just the pairs. Compact, good for input and for Kruskal's algorithm, but slow to ask "who are 1's neighbours?"

```text
[(0, 1), (0, 2), (1, 2), (1, 3), (3, 4)]
```

**2. Adjacency matrix:** a $V \times V$ grid with `matrix[u][v] = 1` if there's an edge. $O(1)$ edge lookup, but $O(V^2)$ memory: a million nodes would need a trillion cells.

**3. Adjacency list:** for each node, a list of its neighbours. $O(V + E)$ memory, and iterating a node's neighbours is fast. **This is the default choice.**

```text
0: [1, 2]
1: [0, 2, 3]
2: [0, 1]
3: [1, 4]
4: [3]
```

:::code
```python
def build_graph(n, edges, directed=False):
    adj = [[] for _ in range(n)]
    for u, v in edges:
        adj[u].append(v)
        if not directed:
            adj[v].append(u)          # undirected: store both directions
    return adj

adj = build_graph(5, [(0, 1), (0, 2), (1, 2), (1, 3), (3, 4)])
print(adj)                            # [[1, 2], [0, 2, 3], [0, 1], [1, 4], [3]]

# Weighted: store (neighbour, weight) pairs
roads = [[] for _ in range(3)]
for u, v, w in [(0, 1, 4), (1, 2, 7)]:
    roads[u].append((v, w)); roads[v].append((u, w))
print(roads[1])                       # [(0, 4), (2, 7)]
```
```c
#include <stdio.h>
#include <stdlib.h>

/* Compressed adjacency lists (CSR): all neighbours in one array; start[u]..start[u+1] are u's. */
typedef struct { int n, *start, *nbr; } Graph;

Graph build_graph(int n, int edges[][2], int m) {
    Graph g = {n, calloc(n + 1, sizeof(int)), malloc(2 * m * sizeof(int))};
    for (int i = 0; i < m; i++) { g.start[edges[i][0] + 1]++; g.start[edges[i][1] + 1]++; }   /* count degrees */
    for (int u = 0; u < n; u++) g.start[u + 1] += g.start[u];                                 /* prefix sums */
    int *fill = calloc(n, sizeof(int));
    for (int i = 0; i < m; i++) {
        int u = edges[i][0], v = edges[i][1];
        g.nbr[g.start[u] + fill[u]++] = v;
        g.nbr[g.start[v] + fill[v]++] = u;
    }
    free(fill);
    return g;
}

int main(void) {
    int edges[][2] = {{0, 1}, {0, 2}, {1, 2}, {1, 3}, {3, 4}};
    Graph g = build_graph(5, edges, 5);
    for (int u = 0; u < g.n; u++) {
        printf("%d:", u);
        for (int i = g.start[u]; i < g.start[u + 1]; i++) printf(" %d", g.nbr[i]);
        printf("\n");
    }
    free(g.start); free(g.nbr);
    return 0;
}
```
```cpp
#include <iostream>
#include <utility>
#include <vector>
using namespace std;

int main() {
    int n = 5;
    vector<pair<int, int>> edges = {{0, 1}, {0, 2}, {1, 2}, {1, 3}, {3, 4}};
    vector<vector<int>> adj(n);
    for (auto [u, v] : edges) {
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    for (int u = 0; u < n; u++) {
        cout << u << ":";
        for (int v : adj[u]) cout << " " << v;
        cout << "\n";
    }
    // Weighted: vector<vector<pair<int, int>>> adj(n), storing (neighbour, weight)
}
```
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int n = 5;
        int[][] edges = {{0, 1}, {0, 2}, {1, 2}, {1, 3}, {3, 4}};
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }
        System.out.println(adj);   // [[1, 2], [0, 2, 3], [0, 1], [1, 4], [3]]
        // Weighted: List<List<int[]>> holding {neighbour, weight}
    }
}
```
```javascript
function buildGraph(n, edges, directed = false) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    if (!directed) adj[v].push(u);
  }
  return adj;
}

console.log(JSON.stringify(buildGraph(5, [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4]])));   // [[1,2],[0,2,3],[0,1],[1,4],[3]]
```
:::

| Representation | Memory | Is there an edge u–v? | List u's neighbours | Best for |
|---|---|---|---|---|
| Edge list | $O(E)$ | $O(E)$ | $O(E)$ | Input, sorting edges (Kruskal) |
| Adjacency matrix | $O(V^2)$ | $O(1)$ | $O(V)$ | Small dense graphs, Floyd–Warshall |
| Adjacency list | $O(V + E)$ | $O(\text{degree})$ | $O(\text{degree})$ | Almost everything else |

## Implicit graphs

Often nobody hands you a graph; you have to see it:

- A **grid** is a graph: each cell is a node, connected to its 4 (or 8) neighbours. Don't build an adjacency list; compute neighbours on the fly.
- In a **word ladder**, words are nodes and two words are connected if they differ by one letter.
- In a **puzzle** (a sliding tile puzzle, a lock with dials), each state is a node and each move is an edge.
- If nodes are strings or tuples rather than `0..n-1`, use a **hash map** from node to neighbours.

Recognizing "this is a graph problem" is half the battle. The next lessons give you the algorithms for the other half.

```quiz
? Which graph representation is the usual default?
- Adjacency matrix
+ Adjacency list
- Edge list
> O(V + E) memory and fast neighbour iteration suit most graphs.

? A graph has 1,000,000 nodes and 3,000,000 edges. Why avoid an adjacency matrix?
+ It would need 10^12 cells, almost all empty
- Matrices can't store directed edges
- Lookups would be slow
> V² memory is hopeless for large sparse graphs.

? In a maze grid, what are the nodes and edges?
+ Open cells are nodes; edges join adjacent open cells
- Walls are nodes
- Rows are nodes and columns are edges
> Grids are implicit graphs: compute neighbours as you go.
```
