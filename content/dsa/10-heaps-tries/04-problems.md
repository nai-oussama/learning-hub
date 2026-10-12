---
title: Problem Set: Heaps & Tries
minutes: 150
---

The JavaScript solutions include the `MinHeap` class from lesson 1, since JavaScript has no built-in heap. In C, the solutions write a small heap inline.

:::easy Last Stone Weight
*Like LeetCode 1046.*

Each turn, take the two **heaviest** stones, `x ≤ y`. If they're equal, both are destroyed; otherwise the lighter is destroyed and the heavier becomes `y - x`. Return the weight of the last remaining stone, or `0` if none remain.

**Example:** `[2, 7, 4, 1, 8, 1]` → `1`

```playground Last Stone Weight
def last_stone_weight(stones):
    # Write your solution here
    pass

# ---- tests ----
tests = [([2, 7, 4, 1, 8, 1], 1), ([1], 1), ([3, 3], 0), ([10, 4, 2, 10], 2), ([9, 3, 2, 10], 0)]
for stones, want in tests:
    got = last_stone_weight(list(stones))
    print("✅" if got == want else "❌", f"last_stone_weight({stones}) = {got}, expected {want}")
```



```judge
{"py":"last_stone_weight","params":[["stones","int[]"]],"returns":"int","cases":[{"args":[[2,7,4,1,8,1]],"expected":"1","label":"stones=[2,7,4,1,8,1]"},{"args":[[1]],"expected":"1","label":"stones=[1]"},{"args":[[3,3]],"expected":"0","label":"stones=[3,3]"},{"args":[[10,4,2,10]],"expected":"2","label":"stones=[10,4,2,10]"},{"args":[[9,3,2,10]],"expected":"0","label":"stones=[9,3,2,10]"}]}
```
- [ ] I solved it

:::hint
"Repeatedly take the largest" means a **max**-heap. In Python, push negated weights into `heapq`.
:::

:::solution
A max-heap of the stones; pop two, push back the difference if it's non-zero. Each round removes at least one stone: **time** $O(n \log n)$, **space** $O(n)$.

:::code
```python
import heapq

def last_stone_weight(stones):
    heap = [-s for s in stones]
    heapq.heapify(heap)
    while len(heap) > 1:
        y, x = -heapq.heappop(heap), -heapq.heappop(heap)
        if y != x:
            heapq.heappush(heap, -(y - x))
    return -heap[0] if heap else 0
```
```c
/* A max-heap on the array itself. */
static void sift_down(int *h, int n, int i) {
    for (;;) {
        int big = i, l = 2 * i + 1, r = l + 1;
        if (l < n && h[l] > h[big]) big = l;
        if (r < n && h[r] > h[big]) big = r;
        if (big == i) return;
        int t = h[i]; h[i] = h[big]; h[big] = t;
        i = big;
    }
}

static int pop(int *h, int *n) { int top = h[0]; h[0] = h[--*n]; sift_down(h, *n, 0); return top; }

static void push(int *h, int *n, int x) {
    int i = (*n)++;
    h[i] = x;
    while (i > 0 && h[(i - 1) / 2] < h[i]) { int p = (i - 1) / 2, t = h[i]; h[i] = h[p]; h[p] = t; i = p; }
}

int last_stone_weight(int *stones, int n) {   /* uses stones as heap storage */
    for (int i = n / 2 - 1; i >= 0; i--) sift_down(stones, n, i);
    while (n > 1) {
        int y = pop(stones, &n), x = pop(stones, &n);
        if (y != x) push(stones, &n, y - x);
    }
    return n ? stones[0] : 0;
}
```
```cpp
#include <queue>
#include <vector>
using namespace std;

int lastStoneWeight(const vector<int>& stones) {
    priority_queue<int> heap(stones.begin(), stones.end());   // max-heap
    while (heap.size() > 1) {
        int y = heap.top(); heap.pop();
        int x = heap.top(); heap.pop();
        if (y != x) heap.push(y - x);
    }
    return heap.empty() ? 0 : heap.top();
}
```
```java
import java.util.*;

class Solution {
    static int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> heap = new PriorityQueue<>(Comparator.reverseOrder());
        for (int s : stones) heap.add(s);
        while (heap.size() > 1) {
            int y = heap.poll(), x = heap.poll();
            if (y != x) heap.add(y - x);
        }
        return heap.isEmpty() ? 0 : heap.peek();
    }
}
```
```javascript
class MinHeap {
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

function lastStoneWeight(stones) {
  const heap = new MinHeap((x, y) => x > y);   // max-heap
  for (const s of stones) heap.push(s);
  while (heap.size > 1) {
    const y = heap.pop(), x = heap.pop();
    if (y !== x) heap.push(y - x);
  }
  return heap.size ? heap.peek() : 0;
}
```
:::
:::
:::

:::easy Kth Largest in a Stream
*Like LeetCode 703.*

Design a class created with `k` and an initial list of numbers. Each call to `add(x)` adds a number to the stream and returns the **k-th largest** number seen so far.

```playground Kth Largest in a Stream
class KthLargest:
    def __init__(self, k, nums):
        pass

    def add(self, x):
        pass

# ---- tests ----
s = KthLargest(3, [4, 5, 8, 2])
checks = [(s.add(3), 4), (s.add(5), 5), (s.add(10), 5), (s.add(9), 8), (s.add(4), 8)]
s2 = KthLargest(1, [])
checks += [(s2.add(-3), -3), (s2.add(-2), -2), (s2.add(-4), -2)]
for i, (got, want) in enumerate(checks):
    print("✅" if got == want else "❌", f"call {i + 1}: got {got}, expected {want}")
```



```judge
{"class":"KthLargest","ctor":[["k","int"],["nums","int[]"]],"methods":{"add":[[["x","int"]],"int"]},"cases":[{"init":[3,[4,5,8,2]],"ops":[["add",[3]],["add",[5]],["add",[10]],["add",[9]],["add",[4]]],"expected":["4","5","5","8","8"],"label":"Test 1"},{"init":[1,[]],"ops":[["add",[-3]],["add",[-2]],["add",[-4]]],"expected":["-3","-2","-2"],"label":"Test 2"}]}
```
- [ ] I solved it

:::hint
Keep only the `k` largest numbers in a **min**-heap. Its root is the k-th largest.
:::

:::solution
A min-heap of at most `k` elements; each `add` pushes and, if the heap grows past `k`, pops the smallest. **Time** $O(\log k)$ per `add`, **space** $O(k)$.

:::code
```python
import heapq

class KthLargest:
    def __init__(self, k, nums):
        self.k, self.heap = k, []
        for x in nums:
            self.add(x)

    def add(self, x):
        heapq.heappush(self.heap, x)
        if len(self.heap) > self.k:
            heapq.heappop(self.heap)
        return self.heap[0]
```
```c
#include <stdlib.h>

typedef struct {
    int* heap;      /* a min-heap holding the k largest values seen so far */
    int size, k;
} KthLargest;

static void swap(int* h, int i, int j) { int t = h[i]; h[i] = h[j]; h[j] = t; }

int kthLargestAdd(KthLargest* obj, int x) {
    int* h = obj->heap;
    if (obj->size < obj->k) {                          /* push and sift up */
        int i = obj->size++;
        h[i] = x;
        while (i > 0 && h[(i - 1) / 2] > h[i]) { swap(h, i, (i - 1) / 2); i = (i - 1) / 2; }
    } else if (x > h[0]) {                             /* replace the root and sift down */
        h[0] = x;
        for (int i = 0;;) {
            int s = i, l = 2 * i + 1, r = l + 1;
            if (l < obj->size && h[l] < h[s]) s = l;
            if (r < obj->size && h[r] < h[s]) s = r;
            if (s == i) break;
            swap(h, i, s);
            i = s;
        }
    }
    return h[0];
}

KthLargest* kthLargestCreate(int k, int* nums, int numsSize) {
    KthLargest* obj = malloc(sizeof(KthLargest));
    obj->heap = malloc(k * sizeof(int));
    obj->size = 0;
    obj->k = k;
    for (int i = 0; i < numsSize; i++) kthLargestAdd(obj, nums[i]);
    return obj;
}

void kthLargestFree(KthLargest* obj) {
    free(obj->heap);
    free(obj);
}
```
```cpp
#include <functional>
#include <queue>
#include <vector>
using namespace std;

class KthLargest {
    int k;
    priority_queue<int, vector<int>, greater<int>> heap;   // min-heap
public:
    KthLargest(int k, const vector<int>& nums) : k(k) { for (int x : nums) add(x); }
    int add(int x) {
        heap.push(x);
        if ((int)heap.size() > k) heap.pop();
        return heap.top();
    }
};
```
```java
import java.util.*;

class KthLargest {
    private final int k;
    private final PriorityQueue<Integer> heap = new PriorityQueue<>();

    KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) add(x);
    }

    int add(int x) {
        heap.add(x);
        if (heap.size() > k) heap.poll();
        return heap.peek();
    }
}
```
```javascript
class MinHeap {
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

class KthLargest {
  constructor(k, nums) {
    this.k = k;
    this.heap = new MinHeap();
    for (const x of nums) this.add(x);
  }
  add(x) {
    this.heap.push(x);
    if (this.heap.size > this.k) this.heap.pop();
    return this.heap.peek();
  }
}
```
:::
:::
:::

:::medium Top K Frequent Elements
*Like LeetCode 347.*

Return the `k` most frequent values in `nums`, in any order. The answer is guaranteed to be unique. Aim for better than $O(n \log n)$.

**Example:** `nums = [1, 1, 1, 2, 2, 3], k = 2` → `[1, 2]`

```playground Top K Frequent Elements
def top_k_frequent(nums, k):
    # Write your solution here
    pass

# ---- tests ----
tests = [([1, 1, 1, 2, 2, 3], 2, [1, 2]), ([1], 1, [1]), ([4, 4, 4, 5, 5, 6, 6, 6, 6], 2, [4, 6]), ([-1, -1, 7], 1, [-1])]
for nums, k, want in tests:
    got = top_k_frequent(list(nums), k)
    print("✅" if got is not None and sorted(got) == sorted(want) else "❌", f"top_k_frequent({nums}, {k}) = {got}, expected {want}")
```



```judge
{"py":"top_k_frequent","params":[["nums","int[]"],["k","int"]],"returns":"int[]","compare":"unordered","cases":[{"args":[[1,1,1,2,2,3],2],"expected":"[1,2]","label":"nums=[1,1,1,2,2,3], k=2"},{"args":[[1],1],"expected":"[1]","label":"nums=[1], k=1"},{"args":[[4,4,4,5,5,6,6,6,6],2],"expected":"[4,6]","label":"nums=[4,4,4,5,5,6,6,6,6], k=2"},{"args":[[-1,-1,7],1],"expected":"[-1]","label":"nums=[-1,-1,7], k=1"}]}
```
- [ ] I solved it

:::hint
Count frequencies with a hash map. Then either keep a size-`k` min-heap keyed by frequency ($O(n \log k)$), or use **bucket sort**: a list of buckets where bucket `f` holds the values that appear `f` times. Frequencies are at most `n`, so walk the buckets from the top.
:::

:::solution
Count, then bucket by frequency, then collect from the highest bucket down until you have `k` values. **Time** $O(n)$, **space** $O(n)$. The C++ and Java versions use the heap approach instead ($O(n \log k)$) to show it too.

:::code
```python
def top_k_frequent(nums, k):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in counts.items():
        buckets[c].append(x)
    out = []
    for c in range(len(buckets) - 1, 0, -1):
        for x in buckets[c]:
            out.append(x)
            if len(out) == k:
                return out
    return out
```
```c
#include <stdlib.h>

typedef struct { int value, count; } Pair;

static int cmp_int(const void* a, const void* b) {
    int x = *(const int*)a, y = *(const int*)b;
    return (x > y) - (x < y);
}
static int by_count_desc(const void* a, const void* b) {
    const Pair *x = a, *y = b;
    return (y->count > x->count) - (y->count < x->count);
}

/* Without a built-in hash map: sort, count runs, then sort the (value, count) pairs. O(n log n). */
int* top_k_frequent(int* nums, int numsSize, int k, int* returnSize) {
    int* sorted = malloc(numsSize * sizeof(int));
    for (int i = 0; i < numsSize; i++) sorted[i] = nums[i];
    qsort(sorted, numsSize, sizeof(int), cmp_int);
    Pair* pairs = malloc(numsSize * sizeof(Pair));
    int m = 0;
    for (int i = 0; i < numsSize; ) {
        int j = i;
        while (j < numsSize && sorted[j] == sorted[i]) j++;
        pairs[m++] = (Pair){sorted[i], j - i};
        i = j;
    }
    qsort(pairs, m, sizeof(Pair), by_count_desc);
    int* out = malloc(k * sizeof(int));
    for (int i = 0; i < k; i++) out[i] = pairs[i].value;
    free(sorted);
    free(pairs);
    *returnSize = k;
    return out;
}
```
```cpp
#include <functional>
#include <queue>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;

vector<int> topKFrequent(const vector<int>& nums, int k) {
    unordered_map<int, int> counts;
    for (int x : nums) counts[x]++;
    using P = pair<int, int>;                                  // (frequency, value)
    priority_queue<P, vector<P>, greater<P>> heap;             // min-heap by frequency
    for (auto [x, c] : counts) {
        heap.push({c, x});
        if ((int)heap.size() > k) heap.pop();
    }
    vector<int> out;
    while (!heap.empty()) { out.push_back(heap.top().second); heap.pop(); }
    return out;
}
```
```java
import java.util.*;

class Solution {
    static int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> counts = new HashMap<>();
        for (int x : nums) counts.merge(x, 1, Integer::sum);
        PriorityQueue<Integer> heap = new PriorityQueue<>(Comparator.comparingInt(counts::get));
        for (int x : counts.keySet()) {
            heap.add(x);
            if (heap.size() > k) heap.poll();
        }
        return heap.stream().mapToInt(Integer::intValue).toArray();
    }
}
```
```javascript
function topKFrequent(nums, k) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [x, c] of counts) buckets[c].push(x);
  const out = [];
  for (let c = buckets.length - 1; c > 0 && out.length < k; c--)
    for (const x of buckets[c]) if (out.length < k) out.push(x);
  return out;
}
```
:::
:::
:::

:::medium Word Dictionary with Wildcards
*Like LeetCode 211.*

Design a structure with `add_word(word)` and `search(pattern)`, where the pattern may contain `.` matching **any one** letter. Words are lowercase.

```playground Word Dictionary with Wildcards
class WordDictionary:
    def __init__(self):
        pass

    def add_word(self, word):
        pass

    def search(self, pattern):
        pass

# ---- tests ----
d = WordDictionary()
for w in ["bad", "dad", "mad", "badge"]:
    d.add_word(w)
checks = [("pad", False), ("bad", True), (".ad", True), ("b..", True), ("b...", False), ("b....", True), ("....", False), ("...", True), ("", False)]
for pattern, want in checks:
    got = d.search(pattern)
    print("✅" if got == want else "❌", f"search({pattern!r}) = {got}, expected {want}")
```



```judge
{"class":"WordDictionary","ctor":[],"methods":{"add_word":[[["word","string"]],"void"],"search":[[["pattern","string"]],"bool"]},"cases":[{"init":[],"ops":[["add_word",["bad"]],["add_word",["dad"]],["add_word",["mad"]],["add_word",["badge"]],["search",["pad"]],["search",["bad"]],["search",[".ad"]],["search",["b.."]],["search",["b..."]],["search",["b...."]],["search",["...."]],["search",["..."]],["search",[""]]],"expected":[null,null,null,null,"false","true","true","true","false","true","false","true","false"],"label":"Test 1"}]}
```
- [ ] I solved it

:::hint
Store the words in a trie. Search recursively: a normal letter follows one child; a `.` tries **every** child at that position.
:::

:::solution
Insert as usual. `search` is a DFS over (node, position): letters follow a single edge, dots branch to all children. **Time:** $O(L)$ to add; $O(L)$ to search without dots, and up to $O(26^d \cdot L)$ with $d$ dots in the worst case, though pruning makes it fast in practice. **Space** $O(\text{total letters})$.

:::code
```python
class WordDictionary:
    def __init__(self):
        self.root = {}                 # nested dicts; "$" marks the end of a word

    def add_word(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True

    def search(self, pattern):
        def dfs(node, i):
            if i == len(pattern):
                return "$" in node
            ch = pattern[i]
            if ch == ".":
                return any(dfs(child, i + 1) for key, child in node.items() if key != "$")
            return ch in node and dfs(node[ch], i + 1)
        return dfs(self.root, 0)
```
```c
#include <stdbool.h>
#include <stdlib.h>

typedef struct Node { struct Node* child[26]; bool end; } Node;
typedef struct { Node* root; } WordDictionary;

WordDictionary* wordDictionaryCreate(void) {
    WordDictionary* d = malloc(sizeof(WordDictionary));
    d->root = calloc(1, sizeof(Node));
    return d;
}

void wordDictionaryAddWord(WordDictionary* d, char* word) {
    Node* node = d->root;
    for (; *word; word++) {
        int c = *word - 'a';
        if (!node->child[c]) node->child[c] = calloc(1, sizeof(Node));
        node = node->child[c];
    }
    node->end = true;
}

static bool search_from(const Node* node, const char* p) {
    if (!node) return false;
    if (!*p) return node->end;
    if (*p == '.') {
        for (int c = 0; c < 26; c++)
            if (search_from(node->child[c], p + 1)) return true;
        return false;
    }
    return search_from(node->child[*p - 'a'], p + 1);
}

bool wordDictionarySearch(WordDictionary* d, char* pattern) { return search_from(d->root, pattern); }

static void free_node(Node* n) {
    if (!n) return;
    for (int c = 0; c < 26; c++) free_node(n->child[c]);
    free(n);
}

void wordDictionaryFree(WordDictionary* d) {
    free_node(d->root);
    free(d);
}
```
```cpp
#include <memory>
#include <string>
using namespace std;

class WordDictionary {
    struct Node { unique_ptr<Node> child[26]; bool end = false; };
    Node root;

    bool dfs(const Node* node, const string& p, size_t i) const {
        if (!node) return false;
        if (i == p.size()) return node->end;
        if (p[i] == '.') {
            for (auto& c : node->child) if (dfs(c.get(), p, i + 1)) return true;
            return false;
        }
        return dfs(node->child[p[i] - 'a'].get(), p, i + 1);
    }

public:
    void addWord(const string& w) {
        Node* node = &root;
        for (char ch : w) {
            auto& c = node->child[ch - 'a'];
            if (!c) c = make_unique<Node>();
            node = c.get();
        }
        node->end = true;
    }
    bool search(const string& p) const { return dfs(&root, p, 0); }
};
```
```java
class WordDictionary {
    private static class Node { Node[] child = new Node[26]; boolean end; }
    private final Node root = new Node();

    public void addWord(String w) {
        Node node = root;
        for (char ch : w.toCharArray()) {
            if (node.child[ch - 'a'] == null) node.child[ch - 'a'] = new Node();
            node = node.child[ch - 'a'];
        }
        node.end = true;
    }

    public boolean search(String p) { return dfs(root, p, 0); }

    private boolean dfs(Node node, String p, int i) {
        if (node == null) return false;
        if (i == p.length()) return node.end;
        char ch = p.charAt(i);
        if (ch == '.') {
            for (Node c : node.child) if (dfs(c, p, i + 1)) return true;
            return false;
        }
        return dfs(node.child[ch - 'a'], p, i + 1);
    }
}
```
```javascript
class WordDictionary {
  constructor() { this.root = new Map(); }
  addWord(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.has(ch)) node.set(ch, new Map());
      node = node.get(ch);
    }
    node.set("$", true);
  }
  search(pattern) {
    const dfs = (node, i) => {
      if (i === pattern.length) return node.has("$");
      const ch = pattern[i];
      if (ch === ".") {
        for (const [key, child] of node) if (key !== "$" && dfs(child, i + 1)) return true;
        return false;
      }
      return node.has(ch) && dfs(node.get(ch), i + 1);
    };
    return dfs(this.root, 0);
  }
}
```
:::
:::
:::

:::hard Running Median
*Like LeetCode 295.*

Design `MedianFinder` with `add_num(x)` and `find_median()`, which returns the median of all numbers added so far (the average of the two middle values when the count is even). Both should be fast for $10^5$ operations.

```playground Running Median
class MedianFinder:
    def __init__(self):
        pass

    def add_num(self, x):
        pass

    def find_median(self):
        pass

# ---- tests ----
m = MedianFinder()
checks = []
m.add_num(1); m.add_num(2); checks.append((m.find_median(), 1.5))
m.add_num(3); checks.append((m.find_median(), 2))
m.add_num(-5); m.add_num(100); checks.append((m.find_median(), 2))
import random, statistics
random.seed(14)
m2, seen, ok = MedianFinder(), [], True
for _ in range(2000):
    x = random.randint(-10**5, 10**5)
    m2.add_num(x); seen.append(x)
    if len(seen) % 97 == 0 and m2.find_median() != statistics.median(seen): ok = False
checks.append((ok, True))
for i, (got, want) in enumerate(checks):
    print("✅" if got == want else "❌", f"check {i + 1}: got {got}, expected {want}")
```



```judge
{"class":"MedianFinder","ctor":[],"methods":{"add_num":[[["x","int"]],"void"],"find_median":[[],"double"]},"cases":[{"init":[],"ops":[["add_num",[1]],["add_num",[2]],["find_median",[]],["add_num",[3]],["find_median",[]],["add_num",[-5]],["add_num",[100]],["find_median",[]]],"expected":[null,null,1.5,null,2.0,null,null,2.0],"label":"Test 1"},{"init":[],"ops":[["add_num",[-782]],["find_median",[]],["add_num",[261]],["find_median",[]],["add_num",[438]],["find_median",[]],["add_num",[546]],["find_median",[]],["add_num",[335]],["find_median",[]],["add_num",[79]],["find_median",[]],["add_num",[925]],["find_median",[]],["add_num",[-495]],["find_median",[]],["add_num",[-445]],["find_median",[]],["add_num",[505]],["find_median",[]],["add_num",[-477]],["find_median",[]],["add_num",[-404]],["find_median",[]],["add_num",[503]],["find_median",[]],["add_num",[-852]],["find_median",[]],["add_num",[348]],["find_median",[]],["add_num",[-79]],["find_median",[]],["add_num",[-380]],["find_median",[]],["add_num",[-45]],["find_median",[]],["add_num",[401]],["find_median",[]],["add_num",[787]],["find_median",[]],["add_num",[-188]],["find_median",[]],["add_num",[-194]],["find_median",[]],["add_num",[592]],["find_median",[]],["add_num",[861]],["find_median",[]],["add_num",[-758]],["find_median",[]],["add_num",[-461]],["find_median",[]],["add_num",[-543]],["find_median",[]],["add_num",[783]],["find_median",[]],["add_num",[846]],["find_median",[]],["add_num",[-354]],["find_median",[]],["add_num",[-267]],["find_median",[]],["add_num",[654]],["find_median",[]],["add_num",[-467]],["find_median",[]],["add_num",[-262]],["find_median",[]],["add_num",[647]],["find_median",[]],["add_num",[295]],["find_median",[]],["add_num",[293]],["find_median",[]],["add_num",[57]],["find_median",[]],["add_num",[-694]],["find_median",[]],["add_num",[-671]],["find_median",[]]],"expected":[null,-782.0,null,-260.5,null,261.0,null,349.5,null,335.0,null,298.0,null,335.0,null,298.0,null,261.0,null,298.0,null,261.0,null,170.0,null,261.0,null,170.0,null,261.0,null,170.0,null,79.0,null,17.0,null,79.0,null,170.0,null,79.0,null,17.0,null,79.0,null,170.0,null,79.0,null,17.0,null,-45.0,null,17.0,null,79.0,null,17.0,null,-45.0,null,17.0,null,-45.0,null,-62.0,null,-45.0,null,17.0,null,79.0,null,68.0,null,57.0,null,6.0],"label":"Test 2"}]}
```
- [ ] I solved it

:::hint
Two heaps: a **max**-heap `low` holding the smaller half and a **min**-heap `high` holding the larger half. Keep every value in `low` ≤ every value in `high`, and keep `len(low)` equal to `len(high)` or one more. The median then sits at the tops.
:::

:::solution
Add each number to `low`, move `low`'s largest to `high` (this keeps the ordering between halves), then, if `high` has become bigger, move its smallest back. The median is `low`'s top (odd count) or the average of both tops (even count). **Time** $O(\log n)$ per add, $O(1)$ per median, **space** $O(n)$.

:::code
```python
import heapq

class MedianFinder:
    def __init__(self):
        self.low, self.high = [], []          # low is a max-heap (negated values)

    def add_num(self, x):
        heapq.heappush(self.low, -x)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def find_median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
```
```c
#include <stdlib.h>

/* Two array heaps: low is a max-heap (sign = 1), high is a min-heap (sign = -1). */
typedef struct { int* a; int size, cap, sign; } Heap;
typedef struct { Heap low, high; } MedianFinder;

static int better(const Heap* h, int i, int j) { return h->sign * (h->a[i] > h->a[j] ? 1 : h->a[i] < h->a[j] ? -1 : 0) > 0; }
static void hswap(Heap* h, int i, int j) { int t = h->a[i]; h->a[i] = h->a[j]; h->a[j] = t; }

static void hpush(Heap* h, int x) {
    if (h->size == h->cap) { h->cap *= 2; h->a = realloc(h->a, h->cap * sizeof(int)); }
    int i = h->size++;
    h->a[i] = x;
    while (i > 0 && better(h, i, (i - 1) / 2)) { hswap(h, i, (i - 1) / 2); i = (i - 1) / 2; }
}

static int hpop(Heap* h) {
    int top = h->a[0];
    h->a[0] = h->a[--h->size];
    for (int i = 0;;) {
        int b = i, l = 2 * i + 1, r = l + 1;
        if (l < h->size && better(h, l, b)) b = l;
        if (r < h->size && better(h, r, b)) b = r;
        if (b == i) break;
        hswap(h, i, b);
        i = b;
    }
    return top;
}

MedianFinder* medianFinderCreate(void) {
    MedianFinder* m = malloc(sizeof(MedianFinder));
    m->low = (Heap){malloc(64 * sizeof(int)), 0, 64, 1};
    m->high = (Heap){malloc(64 * sizeof(int)), 0, 64, -1};
    return m;
}

void medianFinderAddNum(MedianFinder* m, int x) {
    hpush(&m->low, x);
    hpush(&m->high, hpop(&m->low));
    if (m->high.size > m->low.size) hpush(&m->low, hpop(&m->high));
}

double medianFinderFindMedian(MedianFinder* m) {
    if (m->low.size > m->high.size) return m->low.a[0];
    return ((double)m->low.a[0] + m->high.a[0]) / 2;
}

void medianFinderFree(MedianFinder* m) {
    free(m->low.a);
    free(m->high.a);
    free(m);
}
```
```cpp
#include <functional>
#include <queue>
#include <vector>
using namespace std;

class MedianFinder {
    priority_queue<int> low;                                    // max-heap
    priority_queue<int, vector<int>, greater<int>> high;        // min-heap
public:
    void addNum(int x) {
        low.push(x);
        high.push(low.top()); low.pop();
        if (high.size() > low.size()) { low.push(high.top()); high.pop(); }
    }
    double findMedian() const {
        if (low.size() > high.size()) return low.top();
        return ((double)low.top() + high.top()) / 2;
    }
};
```
```java
import java.util.*;

class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Comparator.reverseOrder());
    private final PriorityQueue<Integer> high = new PriorityQueue<>();

    public void addNum(int x) {
        low.add(x);
        high.add(low.poll());
        if (high.size() > low.size()) low.add(high.poll());
    }

    public double findMedian() {
        if (low.size() > high.size()) return low.peek();
        return ((double) low.peek() + high.peek()) / 2;
    }
}
```
```javascript
class MinHeap {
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

class MedianFinder {
  constructor() {
    this.low = new MinHeap((x, y) => x > y);   // max-heap
    this.high = new MinHeap();                 // min-heap
  }
  addNum(x) {
    this.low.push(x);
    this.high.push(this.low.pop());
    if (this.high.size > this.low.size) this.low.push(this.high.pop());
  }
  findMedian() {
    if (this.low.size > this.high.size) return this.low.peek();
    return (this.low.peek() + this.high.peek()) / 2;
  }
}
```
:::
:::
:::

:::hard Word Search in a Grid
*Like LeetCode 212.*

Given a grid of letters and a list of words, return every word that can be traced in the grid by moving between horizontally or vertically **adjacent** cells, using each cell at most once per word.

**Example:** with the grid below and words `["oath", "pea", "eat", "rain"]` → `["eat", "oath"]`

```text
o a a n
e t a e
i h k r
i f l v
```

```playground Word Search in a Grid
def find_words(board, words):
    # Write your solution here
    pass

# ---- tests ----
board = [list("oaan"), list("etae"), list("ihkr"), list("iflv")]
tests = [
    (board, ["oath", "pea", "eat", "rain"], ["eat", "oath"]),
    ([list("ab"), list("cd")], ["abcb", "abdc", "acdb", "ab"], ["ab", "abdc", "acdb"]),
    ([list("a")], ["a", "aa"], ["a"]),
]
for b, words, want in tests:
    got = find_words([row[:] for row in b], list(words))
    print("✅" if got is not None and sorted(got) == sorted(want) else "❌", f"find_words(..., {words}) = {got}, expected {want}")
big = [list("abcdefghij"[(r * 3 + c) % 10] for c in range(12)) for r in range(12)]
many = ["".join("abcdefghij"[(i * 7 + j) % 10] for j in range(5)) for i in range(3000)]
got = find_words([row[:] for row in big], many)
print("✅" if got is not None else "❌", f"12×12 grid with 3000 words finished: {len(got) if got else got} found")
```



```judge
{"py":"find_words","params":[["board","char[][]"],["words","string[]"]],"returns":"string[]","compare":"unordered","cases":[{"args":[[["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]],["oath","pea","eat","rain"]],"expected":"[\"eat\",\"oath\"]","label":"board=[[\"o\",\"a\",\"a\",\"n\"],[\"e\",\"t\",\"a\",\"e\"],[\"i\",\"h\",\"…, words=[\"oath\",\"pea\",\"eat\",\"rain\"]"},{"args":[[["a","b"],["c","d"]],["abcb","abdc","acdb","ab"]],"expected":"[\"ab\",\"abdc\",\"acdb\"]","label":"board=[[\"a\",\"b\"],[\"c\",\"d\"]], words=[\"abcb\",\"abdc\",\"acdb\",\"ab\"]"},{"args":[[["a"]],["a","aa"]],"expected":"[\"a\"]","label":"board=[[\"a\"]], words=[\"a\",\"aa\"]"}]}
```
- [ ] I solved it

:::hint
Searching for each word separately repeats the same grid walks. Put **all** the words in a trie, then DFS from every cell once, following trie edges as you go. Stop as soon as the path so far isn't a prefix of any word. Mark cells as visited during the DFS and unmark them when you backtrack.
:::

:::solution
Build a trie of the words, storing the full word at its end node. From each cell, DFS while the current letters follow a trie path; when you reach a node holding a word, record it and clear it so it isn't reported twice. Temporarily overwriting the cell with `#` marks it as visited. Pruning by the trie keeps the search far below the naive $O(\text{cells} \cdot 4 \cdot 3^{L-1})$ per word. Removing exhausted trie branches (the stretch idea in the C++ version) speeds it up further.

:::code
```python
def find_words(board, words):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node["$"] = w                          # store the word where it ends

    R, C, found = len(board), len(board[0]), []

    def dfs(r, c, parent):
        ch = board[r][c]
        node = parent.get(ch)
        if node is None:
            return
        if "$" in node:
            found.append(node.pop("$"))        # pop: report each word once
        board[r][c] = "#"                      # mark visited
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and board[nr][nc] != "#":
                dfs(nr, nc, node)
        board[r][c] = ch                       # unmark on the way back
        if not node:
            parent.pop(ch)                     # prune a branch with nothing left to find

    for r in range(R):
        for c in range(C):
            dfs(r, c, root)
    return found
```
```c
#include <stdlib.h>

typedef struct Node { struct Node* child[26]; char* word; } Node;

static void dfs(char** board, int rows, int cols, int r, int c, Node* parent, char** found, int* count) {
    char ch = board[r][c];
    if (ch == '#') return;
    Node* node = parent->child[ch - 'a'];
    if (!node) return;
    if (node->word) { found[(*count)++] = node->word; node->word = NULL; }   /* report each word once */
    board[r][c] = '#';                                                        /* mark visited */
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) dfs(board, rows, cols, nr, nc, node, found, count);
    }
    board[r][c] = ch;                                                         /* unmark */
}

char** find_words(char** board, int boardSize, int* boardColSize, char** words, int wordsSize, int* returnSize) {
    Node* root = calloc(1, sizeof(Node));
    for (int i = 0; i < wordsSize; i++) {
        Node* node = root;
        for (char* p = words[i]; *p; p++) {
            if (!node->child[*p - 'a']) node->child[*p - 'a'] = calloc(1, sizeof(Node));
            node = node->child[*p - 'a'];
        }
        node->word = words[i];
    }
    char** found = malloc((wordsSize ? wordsSize : 1) * sizeof(char*));
    *returnSize = 0;
    for (int r = 0; r < boardSize; r++)
        for (int c = 0; c < boardColSize[r]; c++) dfs(board, boardSize, boardColSize[0], r, c, root, found, returnSize);
    return found;   /* (freeing the trie is left out for brevity) */
}
```
```cpp
#include <memory>
#include <string>
#include <vector>
using namespace std;

struct TrieNode {
    unique_ptr<TrieNode> child[26];
    string word;                                   // non-empty where a word ends
};

void dfs(vector<vector<char>>& board, int r, int c, TrieNode* parent, vector<string>& found) {
    char ch = board[r][c];
    if (ch == '#') return;
    TrieNode* node = parent->child[ch - 'a'].get();
    if (!node) return;
    if (!node->word.empty()) { found.push_back(node->word); node->word.clear(); }
    board[r][c] = '#';
    int dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr >= 0 && nr < (int)board.size() && nc >= 0 && nc < (int)board[0].size())
            dfs(board, nr, nc, node, found);
    }
    board[r][c] = ch;
}

vector<string> findWords(vector<vector<char>>& board, const vector<string>& words) {
    TrieNode root;
    for (const string& w : words) {
        TrieNode* node = &root;
        for (char ch : w) {
            auto& c = node->child[ch - 'a'];
            if (!c) c = make_unique<TrieNode>();
            node = c.get();
        }
        node->word = w;
    }
    vector<string> found;
    for (int r = 0; r < (int)board.size(); r++)
        for (int c = 0; c < (int)board[0].size(); c++) dfs(board, r, c, &root, found);
    return found;
}
```
```java
import java.util.*;

class Solution {
    private static class Node { Node[] child = new Node[26]; String word; }

    static List<String> findWords(char[][] board, String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node node = root;
            for (char ch : w.toCharArray()) {
                if (node.child[ch - 'a'] == null) node.child[ch - 'a'] = new Node();
                node = node.child[ch - 'a'];
            }
            node.word = w;
        }
        List<String> found = new ArrayList<>();
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++) dfs(board, r, c, root, found);
        return found;
    }

    private static void dfs(char[][] board, int r, int c, Node parent, List<String> found) {
        char ch = board[r][c];
        if (ch == '#') return;
        Node node = parent.child[ch - 'a'];
        if (node == null) return;
        if (node.word != null) { found.add(node.word); node.word = null; }
        board[r][c] = '#';
        int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        for (int[] d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < board.length && nc >= 0 && nc < board[0].length) dfs(board, nr, nc, node, found);
        }
        board[r][c] = ch;
    }
}
```
```javascript
function findWords(board, words) {
  const root = new Map();
  for (const w of words) {
    let node = root;
    for (const ch of w) {
      if (!node.has(ch)) node.set(ch, new Map());
      node = node.get(ch);
    }
    node.set("$", w);
  }
  const R = board.length, C = board[0].length, found = [];
  const dfs = (r, c, parent) => {
    const ch = board[r][c];
    const node = parent.get(ch);
    if (!node) return;
    if (node.has("$")) { found.push(node.get("$")); node.delete("$"); }
    board[r][c] = "#";
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && board[nr][nc] !== "#") dfs(nr, nc, node);
    }
    board[r][c] = ch;
    if (node.size === 0) parent.delete(ch);
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) dfs(r, c, root);
  return found;
}
```
:::
:::
:::
