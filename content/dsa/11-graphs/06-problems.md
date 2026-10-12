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



```judge
{"py":"flood_fill","params":[["image","int[][]"],["sr","int"],["sc","int"],["color","int"]],"returns":"int[][]","cases":[{"args":[[[1,1,1],[1,1,0],[1,0,1]],1,1,2],"expected":"[[2,2,2],[2,2,0],[2,0,1]]","label":"image=[[1,1,1],[1,1,0],[1,0,1]], sr=1, sc=1, color=2"},{"args":[[[0,0,0],[0,0,0]],0,0,0],"expected":"[[0,0,0],[0,0,0]]","label":"image=[[0,0,0],[0,0,0]], sr=0, sc=0, color=0"},{"args":[[[0,1],[1,0]],0,0,3],"expected":"[[3,1],[1,0]]","label":"image=[[0,1],[1,0]], sr=0, sc=0, color=3"}]}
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
#include <stdlib.h>

static void fill(int** image, int rows, int cols, int r, int c, int old, int color) {
    if (r < 0 || r >= rows || c < 0 || c >= cols || image[r][c] != old) return;
    image[r][c] = color;
    fill(image, rows, cols, r + 1, c, old, color);
    fill(image, rows, cols, r - 1, c, old, color);
    fill(image, rows, cols, r, c + 1, old, color);
    fill(image, rows, cols, r, c - 1, old, color);
}

/* Fills the image in place and returns it. */
int** flood_fill(int** image, int imageSize, int* imageColSize, int sr, int sc, int color,
                 int* returnSize, int** returnColumnSizes) {
    int old = image[sr][sc];
    if (old != color) fill(image, imageSize, imageColSize[0], sr, sc, old, color);
    *returnSize = imageSize;
    *returnColumnSizes = malloc(imageSize * sizeof(int));
    for (int i = 0; i < imageSize; i++) (*returnColumnSizes)[i] = imageColSize[i];
    return image;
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



```judge
{"py":"valid_path","params":[["n","int"],["edges","int[][]"],["source","int"],["destination","int"]],"returns":"bool","cases":[{"args":[3,[[0,1],[1,2],[2,0]],0,2],"expected":"true","label":"n=3, edges=[[0,1],[1,2],[2,0]], source=0, destination=2"},{"args":[6,[[0,1],[0,2],[3,5],[5,4],[4,3]],0,5],"expected":"false","label":"n=6, edges=[[0,1],[0,2],[3,5],[5,4],[4,3]], source=0, destination=5"},{"args":[1,[],0,0],"expected":"true","label":"n=1, edges=[], source=0, destination=0"},{"args":[4,[[0,1],[2,3]],1,0],"expected":"true","label":"n=4, edges=[[0,1],[2,3]], source=1, destination=0"},{"args":[500,[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,20],[20,21],[21,22],[22,23],[23,24],[24,25],[25,26],[26,27],[27,28],[28,29],[29,30],[30,31],[31,32],[32,33],[33,34],[34,35],[35,36],[36,37],[37,38],[38,39],[39,40],[40,41],[41,42],[42,43],[43,44],[44,45],[45,46],[46,47],[47,48],[48,49],[49,50],[50,51],[51,52],[52,53],[53,54],[54,55],[55,56],[56,57],[57,58],[58,59],[59,60],[60,61],[61,62],[62,63],[63,64],[64,65],[65,66],[66,67],[67,68],[68,69],[69,70],[70,71],[71,72],[72,73],[73,74],[74,75],[75,76],[76,77],[77,78],[78,79],[79,80],[80,81],[81,82],[82,83],[83,84],[84,85],[85,86],[86,87],[87,88],[88,89],[89,90],[90,91],[91,92],[92,93],[93,94],[94,95],[95,96],[96,97],[97,98],[98,99],[99,100],[100,101],[101,102],[102,103],[103,104],[104,105],[105,106],[106,107],[107,108],[108,109],[109,110],[110,111],[111,112],[112,113],[113,114],[114,115],[115,116],[116,117],[117,118],[118,119],[119,120],[120,121],[121,122],[122,123],[123,124],[124,125],[125,126],[126,127],[127,128],[128,129],[129,130],[130,131],[131,132],[132,133],[133,134],[134,135],[135,136],[136,137],[137,138],[138,139],[139,140],[140,141],[141,142],[142,143],[143,144],[144,145],[145,146],[146,147],[147,148],[148,149],[149,150],[150,151],[151,152],[152,153],[153,154],[154,155],[155,156],[156,157],[157,158],[158,159],[159,160],[160,161],[161,162],[162,163],[163,164],[164,165],[165,166],[166,167],[167,168],[168,169],[169,170],[170,171],[171,172],[172,173],[173,174],[174,175],[175,176],[176,177],[177,178],[178,179],[179,180],[180,181],[181,182],[182,183],[183,184],[184,185],[185,186],[186,187],[187,188],[188,189],[189,190],[190,191],[191,192],[192,193],[193,194],[194,195],[195,196],[196,197],[197,198],[198,199],[199,200],[200,201],[201,202],[202,203],[203,204],[204,205],[205,206],[206,207],[207,208],[208,209],[209,210],[210,211],[211,212],[212,213],[213,214],[214,215],[215,216],[216,217],[217,218],[218,219],[219,220],[220,221],[221,222],[222,223],[223,224],[224,225],[225,226],[226,227],[227,228],[228,229],[229,230],[230,231],[231,232],[232,233],[233,234],[234,235],[235,236],[236,237],[237,238],[238,239],[239,240],[240,241],[241,242],[242,243],[243,244],[244,245],[245,246],[246,247],[247,248],[248,249],[249,250],[250,251],[251,252],[252,253],[253,254],[254,255],[255,256],[256,257],[257,258],[258,259],[259,260],[260,261],[261,262],[262,263],[263,264],[264,265],[265,266],[266,267],[267,268],[268,269],[269,270],[270,271],[271,272],[272,273],[273,274],[274,275],[275,276],[276,277],[277,278],[278,279],[279,280],[280,281],[281,282],[282,283],[283,284],[284,285],[285,286],[286,287],[287,288],[288,289],[289,290],[290,291],[291,292],[292,293],[293,294],[294,295],[295,296],[296,297],[297,298],[298,299],[299,300],[300,301],[301,302],[302,303],[303,304],[304,305],[305,306],[306,307],[307,308],[308,309],[309,310],[310,311],[311,312],[312,313],[313,314],[314,315],[315,316],[316,317],[317,318],[318,319],[319,320],[320,321],[321,322],[322,323],[323,324],[324,325],[325,326],[326,327],[327,328],[328,329],[329,330],[330,331],[331,332],[332,333],[333,334],[334,335],[335,336],[336,337],[337,338],[338,339],[339,340],[340,341],[341,342],[342,343],[343,344],[344,345],[345,346],[346,347],[347,348],[348,349],[349,350],[350,351],[351,352],[352,353],[353,354],[354,355],[355,356],[356,357],[357,358],[358,359],[359,360],[360,361],[361,362],[362,363],[363,364],[364,365],[365,366],[366,367],[367,368],[368,369],[369,370],[370,371],[371,372],[372,373],[373,374],[374,375],[375,376],[376,377],[377,378],[378,379],[379,380],[380,381],[381,382],[382,383],[383,384],[384,385],[385,386],[386,387],[387,388],[388,389],[389,390],[390,391],[391,392],[392,393],[393,394],[394,395],[395,396],[396,397],[397,398],[398,399],[399,400],[400,401],[401,402],[402,403],[403,404],[404,405],[405,406],[406,407],[407,408],[408,409],[409,410],[410,411],[411,412],[412,413],[413,414],[414,415],[415,416],[416,417],[417,418],[418,419],[419,420],[420,421],[421,422],[422,423],[423,424],[424,425],[425,426],[426,427],[427,428],[428,429],[429,430],[430,431],[431,432],[432,433],[433,434],[434,435],[435,436],[436,437],[437,438],[438,439],[439,440],[440,441],[441,442],[442,443],[443,444],[444,445],[445,446],[446,447],[447,448],[448,449],[449,450],[450,451],[451,452],[452,453],[453,454],[454,455],[455,456],[456,457],[457,458],[458,459],[459,460],[460,461],[461,462],[462,463],[463,464],[464,465],[465,466],[466,467],[467,468],[468,469],[469,470],[470,471],[471,472],[472,473],[473,474],[474,475],[475,476],[476,477],[477,478],[478,479],[479,480],[480,481],[481,482],[482,483],[483,484],[484,485],[485,486],[486,487],[487,488],[488,489],[489,490],[490,491],[491,492],[492,493],[493,494],[494,495],[495,496],[496,497],[497,498],[498,499]],0,499],"expected":"true","label":"n=500, edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8…, source=0, destination=499"}]}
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

static int find(int* parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

bool valid_path(int n, int** edges, int edgesSize, int* edgesColSize, int source, int destination) {
    int* parent = malloc(n * sizeof(int));
    for (int i = 0; i < n; i++) parent[i] = i;
    for (int i = 0; i < edgesSize; i++) parent[find(parent, edges[i][0])] = find(parent, edges[i][1]);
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



```judge
{"py":"num_islands","params":[["grid","char[][]"]],"returns":"int","cases":[{"args":[[["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]],"expected":"1","label":"grid=[[\"1\",\"1\",\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\",\"1\",\"0\"],[\"…"},{"args":[[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]],"expected":"3","label":"grid=[[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"1\",\"1\",\"0\",\"0\",\"0\"],[\"…"},{"args":[[["1","0","1","0","1","0","1"],["0","1","0","1","0","1","0"],["1","0","1","0","1","0","1"]]],"expected":"11","label":"grid=[[\"1\",\"0\",\"1\",\"0\",\"1\",\"0\",\"1\"],[\"0\",\"1\",\"0\",\"1\"…"},{"args":[[["0"]]],"expected":"0","label":"grid=[[\"0\"]]"},{"args":[[["1"]]],"expected":"1","label":"grid=[[\"1\"]]"}]}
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

int num_islands(char** grid, int gridSize, int* gridColSize) {
    int rows = gridSize, cols = gridColSize[0], count = 0;
    int* queue = malloc(rows * cols * sizeof(int));
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] != '1') continue;
            count++;                                    /* new island: sink all of it with BFS */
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



```judge
{"py":"find_order","params":[["n","int"],["prerequisites","int[][]"]],"returns":"int[]","cases":[{"args":[2,[[1,0]]],"expected":"[0,1]","label":"n=2, prerequisites=[[1,0]]"},{"args":[4,[[1,0],[2,1],[3,2]]],"expected":"[0,1,2,3]","label":"n=4, prerequisites=[[1,0],[2,1],[3,2]]"},{"args":[1,[]],"expected":"[0]","label":"n=1, prerequisites=[]"},{"args":[2,[[1,0],[0,1]]],"expected":"[]","label":"n=2, prerequisites=[[1,0],[0,1]]"},{"args":[3,[[0,1],[1,2],[2,0]]],"expected":"[]","label":"n=3, prerequisites=[[0,1],[1,2],[2,0]]"},{"args":[3,[[2,0],[1,2]]],"expected":"[0,2,1]","label":"n=3, prerequisites=[[2,0],[1,2]]"}]}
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

/* Kahn's algorithm with compressed adjacency lists. Returns an empty array if there's a cycle. */
int* find_order(int n, int** prerequisites, int prerequisitesSize, int* prerequisitesColSize, int* returnSize) {
    int m = prerequisitesSize;
    int* indeg = calloc(n, sizeof(int));
    int* start = calloc(n + 1, sizeof(int));
    int* adj = malloc((m ? m : 1) * sizeof(int));
    int* fill = calloc(n, sizeof(int));
    for (int i = 0; i < m; i++) { indeg[prerequisites[i][0]]++; start[prerequisites[i][1] + 1]++; }
    for (int i = 0; i < n; i++) start[i + 1] += start[i];
    for (int i = 0; i < m; i++) { int b = prerequisites[i][1]; adj[start[b] + fill[b]++] = prerequisites[i][0]; }
    int* order = malloc(n * sizeof(int));                        /* doubles as the queue */
    int head = 0, tail = 0;
    for (int c = 0; c < n; c++) if (indeg[c] == 0) order[tail++] = c;
    while (head < tail) {
        int c = order[head++];
        for (int i = start[c]; i < start[c + 1]; i++)
            if (--indeg[adj[i]] == 0) order[tail++] = adj[i];
    }
    free(indeg); free(start); free(adj); free(fill);
    *returnSize = tail == n ? n : 0;
    return order;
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



```judge
{"py":"network_delay_time","params":[["times","int[][]"],["n","int"],["k","int"]],"returns":"int","cases":[{"args":[[[2,1,1],[2,3,1],[3,4,1]],4,2],"expected":"2","label":"times=[[2,1,1],[2,3,1],[3,4,1]], n=4, k=2"},{"args":[[[1,2,1]],2,1],"expected":"1","label":"times=[[1,2,1]], n=2, k=1"},{"args":[[[1,2,1]],2,2],"expected":"-1","label":"times=[[1,2,1]], n=2, k=2"},{"args":[[[1,2,5],[1,3,1],[3,2,1]],3,1],"expected":"2","label":"times=[[1,2,5],[1,3,1],[3,2,1]], n=3, k=1"},{"args":[[[1,2,1],[2,3,2],[1,3,4]],3,1],"expected":"3","label":"times=[[1,2,1],[2,3,2],[1,3,4]], n=3, k=1"}]}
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
#include <stdlib.h>

/* O(n^2) Dijkstra on an adjacency matrix: simple and fine for n <= 100. */
int network_delay_time(int** times, int timesSize, int* timesColSize, int n, int k) {
    int* w = malloc((n + 1) * (n + 1) * sizeof(int));
    int* dist = malloc((n + 1) * sizeof(int));
    int* done = calloc(n + 1, sizeof(int));
    for (int i = 0; i <= n; i++) { dist[i] = INT_MAX; for (int j = 0; j <= n; j++) w[i * (n + 1) + j] = -1; }
    for (int i = 0; i < timesSize; i++) w[times[i][0] * (n + 1) + times[i][1]] = times[i][2];
    dist[k] = 0;
    int worst = 0;
    for (int step = 0; step < n; step++) {
        int u = -1;
        for (int i = 1; i <= n; i++)
            if (!done[i] && dist[i] != INT_MAX && (u == -1 || dist[i] < dist[u])) u = i;
        if (u == -1) { worst = -1; break; }               /* some node is unreachable */
        done[u] = 1;
        if (dist[u] > worst) worst = dist[u];
        for (int v = 1; v <= n; v++) {
            int wt = w[u * (n + 1) + v];
            if (wt >= 0 && dist[u] + wt < dist[v]) dist[v] = dist[u] + wt;
        }
    }
    free(w); free(dist); free(done);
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



```judge
{"py":"find_redundant_connection","params":[["edges","int[][]"]],"returns":"int[]","cases":[{"args":[[[1,2],[1,3],[2,3]]],"expected":"[2,3]","label":"edges=[[1,2],[1,3],[2,3]]"},{"args":[[[1,2],[2,3],[3,4],[1,4],[1,5]]],"expected":"[1,4]","label":"edges=[[1,2],[2,3],[3,4],[1,4],[1,5]]"},{"args":[[[3,4],[1,2],[2,4],[3,5],[2,5]]],"expected":"[2,5]","label":"edges=[[3,4],[1,2],[2,4],[3,5],[2,5]]"}]}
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
#include <stdlib.h>

static int find(int* parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

int* find_redundant_connection(int** edges, int edgesSize, int* edgesColSize, int* returnSize) {
    int* parent = malloc((edgesSize + 1) * sizeof(int));
    for (int i = 0; i <= edgesSize; i++) parent[i] = i;
    int* answer = malloc(2 * sizeof(int));
    *returnSize = 0;
    for (int i = 0; i < edgesSize; i++) {
        int ru = find(parent, edges[i][0]), rv = find(parent, edges[i][1]);
        if (ru == rv) {                                    /* already connected: this edge closes the cycle */
            answer[0] = edges[i][0];
            answer[1] = edges[i][1];
            *returnSize = 2;
            break;
        }
        parent[ru] = rv;
    }
    free(parent);
    return answer;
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



```judge
{"py":"ladder_length","params":[["begin_word","string"],["end_word","string"],["word_list","string[]",{"java":"List<String>"}]],"returns":"int","cases":[{"args":["hit","cog",["hot","dot","dog","lot","log","cog"]],"expected":"5","label":"begin_word=\"hit\", end_word=\"cog\", word_list=[\"hot\",\"dot\",\"dog\",\"lot\",\"log\",\"cog\"]"},{"args":["hit","cog",["hot","dot","dog","lot","log"]],"expected":"0","label":"begin_word=\"hit\", end_word=\"cog\", word_list=[\"hot\",\"dot\",\"dog\",\"lot\",\"log\"]"},{"args":["a","c",["a","b","c"]],"expected":"2","label":"begin_word=\"a\", end_word=\"c\", word_list=[\"a\",\"b\",\"c\"]"},{"args":["hot","dog",["hot","dog"]],"expected":"0","label":"begin_word=\"hot\", end_word=\"dog\", word_list=[\"hot\",\"dog\"]"},{"args":["lost","cost",["most","fist","lost","cost","fish"]],"expected":"2","label":"begin_word=\"lost\", end_word=\"cost\", word_list=[\"most\",\"fist\",\"lost\",\"cost\",\"fish\"]"}]}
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

int ladder_length(char* begin, char* end, char** words, int n) {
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



```judge
{"py":"swim_in_water","params":[["grid","int[][]"]],"returns":"int","cases":[{"args":[[[0,2],[1,3]]],"expected":"3","label":"grid=[[0,2],[1,3]]"},{"args":[[[0,1,2,3,4],[24,23,22,21,5],[12,13,14,15,16],[11,17,18,19,20],[10,9,8,7,6]]],"expected":"16","label":"grid=[[0,1,2,3,4],[24,23,22,21,5],[12,13,14,15,16],[…"},{"args":[[[0]]],"expected":"0","label":"grid=[[0]]"},{"args":[[[3,2],[0,1]]],"expected":"3","label":"grid=[[3,2],[0,1]]"},{"args":[[[53,2,133,9,40,61,4,14,37,94,138,29],[86,119,91,71,100,33,44,132,130,109,26,111],[45,102,139,28,39,93,65,143,124,73,58,107],[112,62,10,59,72,118,46,56,103,117,88,82],[57,51,8,106,142,25,17,68,22,78,129,36],[67,63,19,12,136,50,6,140,104,128,135,134],[64,120,87,74,123,105,30,115,97,66,52,98],[20,24,95,113,21,116,131,137,48,108,89,127],[76,7,43,31,122,83,0,16,5,18,141,85],[54,3,60,92,125,38,15,27,70,1,126,121],[35,84,99,79,101,55,75,114,69,47,41,13],[96,32,77,49,11,80,110,23,34,42,90,81]]],"expected":"102","label":"grid=[[53,2,133,9,40,61,4,14,37,94,138,29],[86,119,9…"}]}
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

/* Binary search on the time t, checking each t with a flood fill. */
static int reachable(int** grid, int n, int t, char* seen, int* stack) {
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

int swim_in_water(int** grid, int gridSize, int* gridColSize) {
    int n = gridSize;
    char* seen = malloc(n * n);
    int* stack = malloc(n * n * sizeof(int));
    int lo = 0, hi = n * n - 1;                       /* elevations are 0 .. n*n-1 */
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (reachable(grid, n, mid, seen, stack)) hi = mid;
        else lo = mid + 1;
    }
    free(seen);
    free(stack);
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
