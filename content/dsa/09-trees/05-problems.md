---
title: Problem Set: Trees
minutes: 150
---

Every playground defines `TreeNode`, `build(values)` (a level-order list with `None` for gaps, like `[3, 9, 20, None, None, 15, 7]`) and `to_list(root)`. For each problem, decide first: does information flow **down** (pass it as a parameter) or **up** (return it)?

:::easy Maximum Depth of Binary Tree
*Like LeetCode 104.*

Return the number of nodes on the longest path from the root down to a leaf (0 for an empty tree).

**Example:** `[3, 9, 20, None, None, 15, 7]` → `3`

```playground Maximum Depth
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(values):
    """Level-order list with None for gaps -> tree."""
    from collections import deque
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0]); q, i = deque([root]), 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i]); q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i]); q.append(node.right)
        i += 1
    return root

def to_list(root):
    """Tree -> level-order list, trailing Nones removed."""
    from collections import deque
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node:
            out.append(node.val); q.append(node.left); q.append(node.right)
        else:
            out.append(None)
    while out and out[-1] is None:
        out.pop()
    return out
def max_depth(root):
    # Write your solution here
    pass

# ---- tests ----
tests = [([3, 9, 20, None, None, 15, 7], 3), ([1, None, 2], 2), ([], 0), ([0], 1), ([1, 2, None, 3, None, 4], 4)]
for values, want in tests:
    got = max_depth(build(values))
    print("✅" if got == want else "❌", f"max_depth({values}) = {got}, expected {want}")
```



```judge
{"py":"max_depth","params":[["root","TreeNode"]],"returns":"int","cases":[{"args":[[3,9,20,null,null,15,7]],"expected":"3","label":"root=[3,9,20,null,null,15,7]"},{"args":[[1,null,2]],"expected":"2","label":"root=[1,null,2]"},{"args":[[]],"expected":"0","label":"root=[]"},{"args":[[0]],"expected":"1","label":"root=[0]"},{"args":[[1,2,null,3,null,4]],"expected":"4","label":"root=[1,2,null,3,null,4]"}]}
```
- [ ] I solved it

:::hint
The depth of a tree is 1 + the larger of its two subtrees' depths. The empty tree has depth 0.
:::

:::solution
Postorder recursion: each node returns its own depth from its children's. **Time** $O(n)$, **space** $O(h)$.

:::code
```python
def max_depth(root):
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))
```
```c
/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

int max_depth(const TreeNode *root) {
    if (!root) return 0;
    int l = max_depth(root->left), r = max_depth(root->right);
    return 1 + (l > r ? l : r);
}
```
```cpp
#include <algorithm>

// TreeNode is already defined: { int val; TreeNode *left, *right; } with constructor TreeNode(x)

int maxDepth(TreeNode* root) {
    return root ? 1 + std::max(maxDepth(root->left), maxDepth(root->right)) : 0;
}
```
```java
// TreeNode is already defined: class TreeNode { int val; TreeNode left, right; TreeNode(int val); }

class Solution {
    static int maxDepth(TreeNode root) {
        return root == null ? 0 : 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
    }
}
```
```javascript
function maxDepth(root) {
  return root ? 1 + Math.max(maxDepth(root.left), maxDepth(root.right)) : 0;
}
```
:::
:::
:::

:::easy Invert Binary Tree
*Like LeetCode 226.*

Mirror a binary tree: swap every node's left and right children. Return the root.

**Example:** `[4, 2, 7, 1, 3, 6, 9]` → `[4, 7, 2, 9, 6, 3, 1]`

```playground Invert Binary Tree
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(values):
    """Level-order list with None for gaps -> tree."""
    from collections import deque
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0]); q, i = deque([root]), 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i]); q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i]); q.append(node.right)
        i += 1
    return root

def to_list(root):
    """Tree -> level-order list, trailing Nones removed."""
    from collections import deque
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node:
            out.append(node.val); q.append(node.left); q.append(node.right)
        else:
            out.append(None)
    while out and out[-1] is None:
        out.pop()
    return out
def invert_tree(root):
    # Write your solution here
    pass

# ---- tests ----
tests = [([4, 2, 7, 1, 3, 6, 9], [4, 7, 2, 9, 6, 3, 1]), ([2, 1, 3], [2, 3, 1]), ([], []), ([1, 2], [1, None, 2])]
for values, want in tests:
    got = to_list(invert_tree(build(values)))
    print("✅" if got == want else "❌", f"invert_tree({values}) = {got}, expected {want}")
```



```judge
{"py":"invert_tree","params":[["root","TreeNode"]],"returns":"TreeNode","cases":[{"args":[[4,2,7,1,3,6,9]],"expected":"[4,7,2,9,6,3,1]","label":"root=[4,2,7,1,3,6,9]"},{"args":[[2,1,3]],"expected":"[2,3,1]","label":"root=[2,1,3]"},{"args":[[]],"expected":"[]","label":"root=[]"},{"args":[[1,2]],"expected":"[1,null,2]","label":"root=[1,2]"}]}
```
- [ ] I solved it

:::hint
Swap the root's two children, then invert each subtree. The empty tree is its own mirror.
:::

:::solution
Swap the children, recurse on both. Every node is visited once: **time** $O(n)$, **space** $O(h)$.

:::code
```python
def invert_tree(root):
    if root:
        root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root
```
```c
#include <stddef.h>

/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

TreeNode *invert_tree(TreeNode *root) {
    if (!root) return NULL;
    TreeNode *left = root->left;
    root->left = invert_tree(root->right);
    root->right = invert_tree(left);
    return root;
}
```
```cpp
#include <utility>

// TreeNode is already defined: { int val; TreeNode *left, *right; } with constructor TreeNode(x)

TreeNode* invertTree(TreeNode* root) {
    if (!root) return nullptr;
    std::swap(root->left, root->right);
    invertTree(root->left);
    invertTree(root->right);
    return root;
}
```
```java
// TreeNode is already defined: class TreeNode { int val; TreeNode left, right; TreeNode(int val); }

class Solution {
    static TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode left = root.left;
        root.left = invertTree(root.right);
        root.right = invertTree(left);
        return root;
    }
}
```
```javascript
function invertTree(root) {
  if (root) [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}
```
:::
:::
:::

:::medium Validate Binary Search Tree
*Like LeetCode 98.*

Return whether a binary tree is a valid BST: for **every** node, all values in its left subtree are strictly smaller and all values in its right subtree are strictly larger.

**Example:** `[5, 1, 4, None, None, 3, 6]` → `False` (3 is in 5's right subtree but smaller than 5)

```playground Validate BST
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(values):
    """Level-order list with None for gaps -> tree."""
    from collections import deque
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0]); q, i = deque([root]), 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i]); q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i]); q.append(node.right)
        i += 1
    return root

def to_list(root):
    """Tree -> level-order list, trailing Nones removed."""
    from collections import deque
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node:
            out.append(node.val); q.append(node.left); q.append(node.right)
        else:
            out.append(None)
    while out and out[-1] is None:
        out.pop()
    return out
def is_valid_bst(root):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([2, 1, 3], True),
    ([5, 1, 4, None, None, 3, 6], False),
    ([5, 4, 6, None, None, 3, 7], False),
    ([1, 1], False),
    ([], True),
    ([10, 5, 15, 3, 7, 12, 20], True),
    ([2147483647], True),
]
for values, want in tests:
    got = is_valid_bst(build(values))
    print("✅" if got == want else "❌", f"is_valid_bst({values}) = {got}, expected {want}")
```



```judge
{"py":"is_valid_bst","name":"isValidBST","params":[["root","TreeNode"]],"returns":"bool","cases":[{"args":[[2,1,3]],"expected":"true","label":"root=[2,1,3]"},{"args":[[5,1,4,null,null,3,6]],"expected":"false","label":"root=[5,1,4,null,null,3,6]"},{"args":[[5,4,6,null,null,3,7]],"expected":"false","label":"root=[5,4,6,null,null,3,7]"},{"args":[[1,1]],"expected":"false","label":"root=[1,1]"},{"args":[[]],"expected":"true","label":"root=[]"},{"args":[[10,5,15,3,7,12,20]],"expected":"true","label":"root=[10,5,15,3,7,12,20]"},{"args":[[2147483647]],"expected":"true","label":"root=[2147483647]"}]}
```
- [ ] I solved it

:::hint
Comparing a node only with its children isn't enough (see the third test). Pass down the **range** each node must lie in: going left, the current value becomes the upper bound; going right, it becomes the lower bound.
:::

:::solution
Preorder recursion carrying `(low, high)` bounds, with the whole number line allowed at the root. Each node checks itself against its bounds. **Time** $O(n)$, **space** $O(h)$. In C, C++ and Java, use 64-bit bounds (or null pointers) so a node holding the largest `int` isn't wrongly rejected. (Alternative: an inorder traversal must be strictly increasing.)

:::code
```python
def is_valid_bst(root, low=float("-inf"), high=float("inf")):
    if root is None:
        return True
    if not (low < root.val < high):
        return False
    return is_valid_bst(root.left, low, root.val) and is_valid_bst(root.right, root.val, high)
```
```c
#include <limits.h>
#include <stdbool.h>

/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

static bool check(const TreeNode *t, long long low, long long high) {
    if (!t) return true;
    if (t->val <= low || t->val >= high) return false;
    return check(t->left, low, t->val) && check(t->right, t->val, high);
}

bool is_valid_bst(const TreeNode *root) { return check(root, LLONG_MIN, LLONG_MAX); }
```
```cpp
#include <climits>

// TreeNode is already defined: { int val; TreeNode *left, *right; } with constructor TreeNode(x)

bool check(TreeNode* t, long long low, long long high) {
    if (!t) return true;
    if (t->val <= low || t->val >= high) return false;
    return check(t->left, low, t->val) && check(t->right, t->val, high);
}

bool isValidBST(TreeNode* root) { return check(root, LLONG_MIN, LLONG_MAX); }
```
```java
// TreeNode is already defined: class TreeNode { int val; TreeNode left, right; TreeNode(int val); }

class Solution {
    static boolean isValidBST(TreeNode root) { return check(root, Long.MIN_VALUE, Long.MAX_VALUE); }

    static boolean check(TreeNode t, long low, long high) {
        if (t == null) return true;
        if (t.val <= low || t.val >= high) return false;
        return check(t.left, low, t.val) && check(t.right, t.val, high);
    }
}
```
```javascript
function isValidBST(root, low = -Infinity, high = Infinity) {
  if (!root) return true;
  if (root.val <= low || root.val >= high) return false;
  return isValidBST(root.left, low, root.val) && isValidBST(root.right, root.val, high);
}
```
:::
:::
:::

:::medium Binary Tree Right Side View
*Like LeetCode 199.*

Imagine standing to the right of the tree. Return the values you can see, from top to bottom: the **last** node of each level.

**Example:** `[1, 2, 3, None, 5, None, 4]` → `[1, 3, 4]`

```playground Right Side View
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(values):
    """Level-order list with None for gaps -> tree."""
    from collections import deque
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0]); q, i = deque([root]), 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i]); q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i]); q.append(node.right)
        i += 1
    return root

def to_list(root):
    """Tree -> level-order list, trailing Nones removed."""
    from collections import deque
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node:
            out.append(node.val); q.append(node.left); q.append(node.right)
        else:
            out.append(None)
    while out and out[-1] is None:
        out.pop()
    return out
def right_side_view(root):
    # Write your solution here
    pass

# ---- tests ----
tests = [([1, 2, 3, None, 5, None, 4], [1, 3, 4]), ([1, None, 3], [1, 3]), ([], []), ([1, 2, 3, 4], [1, 3, 4]), ([1, 2], [1, 2])]
for values, want in tests:
    got = right_side_view(build(values))
    print("✅" if got == want else "❌", f"right_side_view({values}) = {got}, expected {want}")
```



```judge
{"py":"right_side_view","params":[["root","TreeNode"]],"returns":"int[]","cases":[{"args":[[1,2,3,null,5,null,4]],"expected":"[1,3,4]","label":"root=[1,2,3,null,5,null,4]"},{"args":[[1,null,3]],"expected":"[1,3]","label":"root=[1,null,3]"},{"args":[[]],"expected":"[]","label":"root=[]"},{"args":[[1,2,3,4]],"expected":"[1,3,4]","label":"root=[1,2,3,4]"},{"args":[[1,2]],"expected":"[1,2]","label":"root=[1,2]"}]}
```
- [ ] I solved it

:::hint
Level-order traversal: record the last node of each level. Or DFS visiting the **right** child first, recording a node whenever it's the first one seen at its depth.
:::

:::solution
BFS level by level, keeping the last value of each level. **Time** $O(n)$, **space** $O(w)$ for the widest level. The C version uses a plain array as the queue and prints the values.

:::code
```python
from collections import deque

def right_side_view(root):
    if not root:
        return []
    view, q = [], deque([root])
    while q:
        for _ in range(len(q)):
            node = q.popleft()
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        view.append(node.val)          # node is now the level's last one
    return view
```
```c
#include <stdlib.h>

/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

int* right_side_view(struct TreeNode* root, int* returnSize) {
    int* view = malloc(1001 * sizeof(int));
    *returnSize = 0;
    if (!root) return view;
    struct TreeNode* queue[10000];
    int head = 0, tail = 0;
    queue[tail++] = root;
    while (head < tail) {
        int end = tail;
        struct TreeNode* last = NULL;
        while (head < end) {
            last = queue[head++];
            if (last->left) queue[tail++] = last->left;
            if (last->right) queue[tail++] = last->right;
        }
        view[(*returnSize)++] = last->val;
    }
    return view;
}
```
```cpp
#include <queue>
#include <vector>
using namespace std;

// TreeNode is already defined: { int val; TreeNode *left, *right; } with constructor TreeNode(x)

vector<int> rightSideView(TreeNode* root) {
    vector<int> view;
    if (!root) return view;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        TreeNode* node = nullptr;
        for (int i = q.size(); i > 0; i--) {
            node = q.front(); q.pop();
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        view.push_back(node->val);
    }
    return view;
}
```
```java
import java.util.*;

// TreeNode is already defined: class TreeNode { int val; TreeNode left, right; TreeNode(int val); }

class Solution {
    static List<Integer> rightSideView(TreeNode root) {
        List<Integer> view = new ArrayList<>();
        if (root == null) return view;
        Deque<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            TreeNode node = null;
            for (int i = q.size(); i > 0; i--) {
                node = q.poll();
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            view.add(node.val);
        }
        return view;
    }
}
```
```javascript
function rightSideView(root) {
  const view = [];
  let level = root ? [root] : [];
  while (level.length) {
    view.push(level[level.length - 1].val);
    const next = [];
    for (const n of level) {
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    level = next;
  }
  return view;
}
```
:::
:::
:::

:::medium Lowest Common Ancestor
*Like LeetCode 236.*

Given a binary tree (**not** necessarily a BST) and two values `p` and `q` that are both in it, return the value of their **lowest common ancestor**: the deepest node that has both as descendants (a node counts as its own descendant).

**Example:** in `[3, 5, 1, 6, 2, 0, 8, None, None, 7, 4]`, the LCA of 5 and 1 is 3, and the LCA of 5 and 4 is 5.

```playground Lowest Common Ancestor
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(values):
    """Level-order list with None for gaps -> tree."""
    from collections import deque
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0]); q, i = deque([root]), 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i]); q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i]); q.append(node.right)
        i += 1
    return root

def to_list(root):
    """Tree -> level-order list, trailing Nones removed."""
    from collections import deque
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node:
            out.append(node.val); q.append(node.left); q.append(node.right)
        else:
            out.append(None)
    while out and out[-1] is None:
        out.pop()
    return out
def lowest_common_ancestor(root, p, q):
    # p and q are values. Return the LCA's value. Write your solution here
    pass

# ---- tests ----
tree = [3, 5, 1, 6, 2, 0, 8, None, None, 7, 4]
tests = [(tree, 5, 1, 3), (tree, 5, 4, 5), (tree, 6, 4, 5), (tree, 7, 8, 3), ([1, 2], 1, 2, 1), (tree, 0, 0, 0)]
for values, p, q, want in tests:
    got = lowest_common_ancestor(build(values), p, q)
    print("✅" if got == want else "❌", f"lca({p}, {q}) = {got}, expected {want}")
```



```judge
{"py":"lowest_common_ancestor","params":[["root","TreeNode"],["p","int"],["q","int"]],"returns":"int","cases":[{"args":[[3,5,1,6,2,0,8,null,null,7,4],5,1],"expected":"3","label":"root=[3,5,1,6,2,0,8,null,null,7,4], p=5, q=1"},{"args":[[3,5,1,6,2,0,8,null,null,7,4],5,4],"expected":"5","label":"root=[3,5,1,6,2,0,8,null,null,7,4], p=5, q=4"},{"args":[[3,5,1,6,2,0,8,null,null,7,4],6,4],"expected":"5","label":"root=[3,5,1,6,2,0,8,null,null,7,4], p=6, q=4"},{"args":[[3,5,1,6,2,0,8,null,null,7,4],7,8],"expected":"3","label":"root=[3,5,1,6,2,0,8,null,null,7,4], p=7, q=8"},{"args":[[1,2],1,2],"expected":"1","label":"root=[1,2], p=1, q=2"}]}
```
- [ ] I solved it

:::hint
Postorder: ask each subtree "did you find `p` or `q`?" If a node gets a "yes" from **both** sides, it's the LCA. If the node itself is `p` or `q`, return it straight away; the other target is either below it (so it's the LCA) or elsewhere.
:::

:::solution
Return the node itself if it matches `p` or `q`; otherwise return whichever subtree found something, or the node itself if both did. The first node to receive two non-empty answers is the LCA, and it's passed all the way up. **Time** $O(n)$, **space** $O(h)$. (For a **BST**, there's a simpler $O(h)$ walk: go left while both values are smaller, right while both are larger.)

:::code
```python
def lowest_common_ancestor(root, p, q):
    def find(node):
        if node is None or node.val in (p, q):
            return node
        left, right = find(node.left), find(node.right)
        if left and right:
            return node            # p and q are on different sides
        return left or right

    return find(root).val
```
```c
#include <stddef.h>

/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

static TreeNode *find(TreeNode *node, int p, int q) {
    if (!node || node->val == p || node->val == q) return node;
    TreeNode *left = find(node->left, p, q);
    TreeNode *right = find(node->right, p, q);
    if (left && right) return node;
    return left ? left : right;
}

int lowest_common_ancestor(TreeNode *root, int p, int q) { return find(root, p, q)->val; }
```
```cpp
// TreeNode is already defined: { int val; TreeNode *left, *right; } with constructor TreeNode(x)

TreeNode* findLca(TreeNode* node, int p, int q) {
    if (!node || node->val == p || node->val == q) return node;
    TreeNode* left = findLca(node->left, p, q);
    TreeNode* right = findLca(node->right, p, q);
    if (left && right) return node;
    return left ? left : right;
}

int lowestCommonAncestor(TreeNode* root, int p, int q) { return findLca(root, p, q)->val; }
```
```java
// TreeNode is already defined: class TreeNode { int val; TreeNode left, right; TreeNode(int val); }

class Solution {
    static int lowestCommonAncestor(TreeNode root, int p, int q) { return find(root, p, q).val; }

    static TreeNode find(TreeNode node, int p, int q) {
        if (node == null || node.val == p || node.val == q) return node;
        TreeNode left = find(node.left, p, q);
        TreeNode right = find(node.right, p, q);
        if (left != null && right != null) return node;
        return left != null ? left : right;
    }
}
```
```javascript
function lowestCommonAncestor(root, p, q) {
  const find = (node) => {
    if (!node || node.val === p || node.val === q) return node;
    const left = find(node.left), right = find(node.right);
    if (left && right) return node;
    return left ?? right;
  };
  return find(root).val;
}
```
:::
:::
:::

:::hard Binary Tree Maximum Path Sum
*Like LeetCode 124.*

A **path** is any sequence of nodes connected by edges, each used at most once; it doesn't have to pass through the root and can bend at one node (go up then down). Node values may be negative. Return the largest sum of any non-empty path.

**Examples:** `[1, 2, 3]` → `6` (2 → 1 → 3); `[-10, 9, 20, None, None, 15, 7]` → `42` (15 → 20 → 7)

```playground Maximum Path Sum
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(values):
    """Level-order list with None for gaps -> tree."""
    from collections import deque
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0]); q, i = deque([root]), 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i]); q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i]); q.append(node.right)
        i += 1
    return root

def to_list(root):
    """Tree -> level-order list, trailing Nones removed."""
    from collections import deque
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node:
            out.append(node.val); q.append(node.left); q.append(node.right)
        else:
            out.append(None)
    while out and out[-1] is None:
        out.pop()
    return out
def max_path_sum(root):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([1, 2, 3], 6),
    ([-10, 9, 20, None, None, 15, 7], 42),
    ([-3], -3),
    ([2, -1], 2),
    ([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, None, 1], 48),
    ([-1, -2, -3], -1),
]
for values, want in tests:
    got = max_path_sum(build(values))
    print("✅" if got == want else "❌", f"max_path_sum({values}) = {got}, expected {want}")
```



```judge
{"py":"max_path_sum","params":[["root","TreeNode"]],"returns":"int","cases":[{"args":[[1,2,3]],"expected":"6","label":"root=[1,2,3]"},{"args":[[-10,9,20,null,null,15,7]],"expected":"42","label":"root=[-10,9,20,null,null,15,7]"},{"args":[[-3]],"expected":"-3","label":"root=[-3]"},{"args":[[2,-1]],"expected":"2","label":"root=[2,-1]"},{"args":[[5,4,8,11,null,13,4,7,2,null,null,null,1]],"expected":"48","label":"root=[5,4,8,11,null,13,4,7,2,null,null,null,1]"},{"args":[[-1,-2,-3]],"expected":"-1","label":"root=[-1,-2,-3]"}]}
```
- [ ] I solved it

:::hint
Postorder again, but each node computes **two** different things. What it **returns** to its parent: the best downward path starting at it (it can only use one branch, since the parent extends it). What it **records** as a candidate answer: itself plus the best positive gain from **both** branches (the path bends here). Ignore negative branches: `max(0, gain)`.
:::

:::solution
`gain(node)` returns `node.val + max(0, gain(left), gain(right))`: the best path that goes down from `node` along at most one branch. Meanwhile, each node updates a global best with `node.val + max(0, gain(left)) + max(0, gain(right))`, the best path bending at that node. Separating "what I return" from "what I record" is the key idea in many hard tree problems. **Time** $O(n)$, **space** $O(h)$.

:::code
```python
def max_path_sum(root):
    best = float("-inf")

    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left = max(0, gain(node.left))
        right = max(0, gain(node.right))
        best = max(best, node.val + left + right)   # path bending here
        return node.val + max(left, right)          # path continuing upward

    gain(root)
    return best
```
```c
#include <limits.h>

/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

static int gain(const TreeNode *node, int *best) {
    if (!node) return 0;
    int left = gain(node->left, best), right = gain(node->right, best);
    if (left < 0) left = 0;
    if (right < 0) right = 0;
    if (node->val + left + right > *best) *best = node->val + left + right;
    return node->val + (left > right ? left : right);
}

int max_path_sum(const TreeNode *root) {
    int best = INT_MIN;
    gain(root, &best);
    return best;
}
```
```cpp
#include <algorithm>
#include <climits>
using namespace std;

// TreeNode is already defined: { int val; TreeNode *left, *right; } with constructor TreeNode(x)

int gain(TreeNode* node, int& best) {
    if (!node) return 0;
    int left = max(0, gain(node->left, best)), right = max(0, gain(node->right, best));
    best = max(best, node->val + left + right);
    return node->val + max(left, right);
}

int maxPathSum(TreeNode* root) {
    int best = INT_MIN;
    gain(root, best);
    return best;
}
```
```java
// TreeNode is already defined: class TreeNode { int val; TreeNode left, right; TreeNode(int val); }

class Solution {
    private static int best;

    static int maxPathSum(TreeNode root) {
        best = Integer.MIN_VALUE;
        gain(root);
        return best;
    }

    static int gain(TreeNode node) {
        if (node == null) return 0;
        int left = Math.max(0, gain(node.left)), right = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + left + right);
        return node.val + Math.max(left, right);
    }
}
```
```javascript
function maxPathSum(root) {
  let best = -Infinity;
  const gain = (node) => {
    if (!node) return 0;
    const left = Math.max(0, gain(node.left)), right = Math.max(0, gain(node.right));
    best = Math.max(best, node.val + left + right);
    return node.val + Math.max(left, right);
  };
  gain(root);
  return best;
}
```
:::
:::
:::

:::hard Serialize and Deserialize a Binary Tree
*Like LeetCode 297.*

Write `serialize(root)`, which turns a tree into a string, and `deserialize(s)`, which rebuilds exactly the same tree from that string. You choose the format.

```playground Serialize and Deserialize
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(values):
    """Level-order list with None for gaps -> tree."""
    from collections import deque
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0]); q, i = deque([root]), 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i]); q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i]); q.append(node.right)
        i += 1
    return root

def to_list(root):
    """Tree -> level-order list, trailing Nones removed."""
    from collections import deque
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node:
            out.append(node.val); q.append(node.left); q.append(node.right)
        else:
            out.append(None)
    while out and out[-1] is None:
        out.pop()
    return out
def serialize(root):
    # Write your solution here
    pass

def deserialize(data):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(13)
def random_tree(n):
    root = None
    for _ in range(n):
        v = random.randint(-1000, 1000)
        if root is None: root = TreeNode(v); continue
        node = root
        while True:
            side = random.choice(("left", "right"))
            if getattr(node, side) is None:
                setattr(node, side, TreeNode(v)); break
            node = getattr(node, side)
    return root
cases = [[1, 2, 3, None, None, 4, 5], [], [1], [-5, None, -7], [1, 2, None, 3, None, 4]]
for values in cases:
    s = serialize(build(values))
    got = to_list(deserialize(s)) if s is not None else None
    print("✅" if got == values else "❌", f"round trip {values} via {s!r} -> {got}")
big = random_tree(2000)
s = serialize(big)
print("✅" if s is not None and to_list(deserialize(s)) == to_list(big) else "❌", "random 2000-node tree round trip")
```



```judge
{"py":"serialize","roundtrip":["serialize","deserialize"],"params":[["root","TreeNode"]],"returns":"TreeNode","cases":[{"args":[[1,2,3,null,null,4,5]],"expected":"[1,2,3,null,null,4,5]","label":"root=[1,2,3,null,null,4,5]"},{"args":[[]],"expected":"[]","label":"root=[]"},{"args":[[1]],"expected":"[1]","label":"root=[1]"},{"args":[[-5,null,-7]],"expected":"[-5,null,-7]","label":"root=[-5,null,-7]"},{"args":[[1,2,null,3,null,4]],"expected":"[1,2,null,3,null,4]","label":"root=[1,2,null,3,null,4]"}]}
```
- [ ] I solved it

:::hint
A **preorder** traversal that also writes a marker (like `#`) for every empty child describes the tree completely. To rebuild, read the tokens in the same preorder: a number makes a node whose left and right subtrees are read recursively; `#` means empty.
:::

:::solution
Preorder with null markers, values separated by commas. Deserializing consumes tokens in exactly the order serializing produced them, so the recursion rebuilds the same shape. **Time** $O(n)$ for both, **space** $O(n)$. For very deep trees, use an explicit stack (or the level-order format from the helpers) to avoid recursion limits.

:::code
```python
def serialize(root):
    out = []
    def walk(node):
        if node is None:
            out.append("#")
            return
        out.append(str(node.val))
        walk(node.left)
        walk(node.right)
    walk(root)
    return ",".join(out)

def deserialize(data):
    tokens = iter(data.split(","))
    def read():
        t = next(tokens)
        if t == "#":
            return None
        node = TreeNode(int(t))
        node.left = read()
        node.right = read()
        return node
    return read()
```
```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* struct TreeNode (typedef TreeNode) is already defined: { int val; struct TreeNode *left, *right; } */

typedef struct { char* s; size_t len, cap; } Buffer;

static void append(Buffer* b, const char* text) {
    size_t k = strlen(text);
    if (b->len + k + 1 > b->cap) { b->cap = (b->len + k + 1) * 2; b->s = realloc(b->s, b->cap); }
    memcpy(b->s + b->len, text, k + 1);
    b->len += k;
}

static void ser(struct TreeNode* t, Buffer* b) {
    if (!t) { append(b, "#,"); return; }
    char num[16];
    snprintf(num, sizeof num, "%d,", t->val);
    append(b, num);
    ser(t->left, b);
    ser(t->right, b);
}

char* serialize(struct TreeNode* root) {
    Buffer b = {malloc(16), 0, 16};
    b.s[0] = '\0';
    ser(root, &b);
    return b.s;                                     /* preorder with "#" for empty children */
}

static struct TreeNode* read_node(const char** p) {
    if (**p == '#') { *p += 2; return NULL; }       /* skip "#," */
    char* end;
    int v = (int)strtol(*p, &end, 10);
    *p = end + 1;                                   /* skip the comma */
    struct TreeNode* t = malloc(sizeof(struct TreeNode));
    t->val = v;
    t->left = read_node(p);
    t->right = read_node(p);
    return t;
}

struct TreeNode* deserialize(char* data) {
    const char* p = data;
    return read_node(&p);
}
```
```cpp
#include <sstream>
#include <string>
using namespace std;

// TreeNode is already defined: { int val; TreeNode *left, *right; } with constructor TreeNode(x)

void ser(TreeNode* t, ostringstream& out) {
    if (!t) { out << "#,"; return; }
    out << t->val << ",";
    ser(t->left, out);
    ser(t->right, out);
}

string serialize(TreeNode* root) {
    ostringstream out;
    ser(root, out);
    return out.str();
}

TreeNode* readNode(istringstream& in) {
    string token;
    getline(in, token, ',');
    if (token == "#") return nullptr;
    TreeNode* t = new TreeNode(stoi(token));
    t->left = readNode(in);
    t->right = readNode(in);
    return t;
}

TreeNode* deserialize(const string& data) {
    istringstream in(data);
    return readNode(in);
}
```
```java
import java.util.*;

// TreeNode is already defined: class TreeNode { int val; TreeNode left, right; TreeNode(int val); }

class Codec {
    public String serialize(TreeNode root) {
        StringBuilder sb = new StringBuilder();
        ser(root, sb);
        return sb.toString();
    }

    private void ser(TreeNode t, StringBuilder sb) {
        if (t == null) { sb.append("#,"); return; }
        sb.append(t.val).append(',');
        ser(t.left, sb);
        ser(t.right, sb);
    }

    public TreeNode deserialize(String data) {
        return read(new ArrayDeque<>(Arrays.asList(data.split(","))));
    }

    private TreeNode read(Deque<String> tokens) {
        String t = tokens.poll();
        if (t.equals("#")) return null;
        TreeNode node = new TreeNode(Integer.parseInt(t));
        node.left = read(tokens);
        node.right = read(tokens);
        return node;
    }
}
```
```javascript
function serialize(root) {
  const out = [];
  const walk = (node) => {
    if (!node) { out.push("#"); return; }
    out.push(String(node.val));
    walk(node.left);
    walk(node.right);
  };
  walk(root);
  return out.join(",");
}

function deserialize(data) {
  const tokens = data.split(",");
  let i = 0;
  const read = () => {
    const t = tokens[i++];
    if (t === "#") return null;
    const node = { val: Number(t), left: null, right: null };
    node.left = read();
    node.right = read();
    return node;
  };
  return read();
}
```
:::
:::
:::
