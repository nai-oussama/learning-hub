---
title: Tree Traversals
minutes: 35
---

To process every node of a tree you must pick an **order**. There are two families: **depth-first** (go deep down one branch before the next) and **breadth-first** (visit level by level). Choosing the right one often *is* the solution.

## Depth-first: three orders

The only difference is **when** you visit the node relative to its subtrees:

| Order | Sequence | For the tree below | Typical use |
|---|---|---|---|
| **Preorder** | node, left, right | 8 3 1 6 10 14 | Copying a tree, serializing it |
| **Inorder** | left, node, right | 1 3 6 8 10 14 | Sorted order of a BST |
| **Postorder** | left, right, node | 1 6 3 14 10 8 | Deleting a tree, computing sizes and heights |

```text
        8
       / \
      3   10
     / \    \
    1   6    14
```

:::code
```python
def preorder(t, out):
    if t:
        out.append(t.val)
        preorder(t.left, out)
        preorder(t.right, out)
    return out

def inorder(t, out):
    if t:
        inorder(t.left, out)
        out.append(t.val)
        inorder(t.right, out)
    return out

def postorder(t, out):
    if t:
        postorder(t.left, out)
        postorder(t.right, out)
        out.append(t.val)
    return out
```
```c
#include <stdio.h>

typedef struct TreeNode { int val; struct TreeNode *left, *right; } TreeNode;

void preorder(const TreeNode *t)  { if (!t) return; printf("%d ", t->val); preorder(t->left); preorder(t->right); }
void inorder(const TreeNode *t)   { if (!t) return; inorder(t->left); printf("%d ", t->val); inorder(t->right); }
void postorder(const TreeNode *t) { if (!t) return; postorder(t->left); postorder(t->right); printf("%d ", t->val); }
```
```cpp
#include <vector>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; };

void preorder(TreeNode* t, vector<int>& out)  { if (!t) return; out.push_back(t->val); preorder(t->left, out); preorder(t->right, out); }
void inorder(TreeNode* t, vector<int>& out)   { if (!t) return; inorder(t->left, out); out.push_back(t->val); inorder(t->right, out); }
void postorder(TreeNode* t, vector<int>& out) { if (!t) return; postorder(t->left, out); postorder(t->right, out); out.push_back(t->val); }
```
```java
import java.util.*;

class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }

class Traversals {
    static void preorder(TreeNode t, List<Integer> out)  { if (t == null) return; out.add(t.val); preorder(t.left, out); preorder(t.right, out); }
    static void inorder(TreeNode t, List<Integer> out)   { if (t == null) return; inorder(t.left, out); out.add(t.val); inorder(t.right, out); }
    static void postorder(TreeNode t, List<Integer> out) { if (t == null) return; postorder(t.left, out); postorder(t.right, out); out.add(t.val); }
}
```
```javascript
function preorder(t, out = []) { if (t) { out.push(t.val); preorder(t.left, out); preorder(t.right, out); } return out; }
function inorder(t, out = []) { if (t) { inorder(t.left, out); out.push(t.val); inorder(t.right, out); } return out; }
function postorder(t, out = []) { if (t) { postorder(t.left, out); postorder(t.right, out); out.push(t.val); } return out; }
```
:::

## Iterative depth-first traversal

Recursion uses the call stack; with an **explicit stack** you can traverse trees too deep for recursion. Preorder is easiest: pop a node, visit it, push its right child then its left (so the left comes off first). Inorder needs a little more care: go as far left as possible, pushing nodes; then pop one, visit it, and move to its right subtree.

```playground Iterative preorder and inorder
from collections import deque

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

root = TreeNode(8, TreeNode(3, TreeNode(1), TreeNode(6)), TreeNode(10, None, TreeNode(14)))

def preorder_iter(root):
    out, stack = [], [root] if root else []
    while stack:
        node = stack.pop()
        out.append(node.val)
        if node.right: stack.append(node.right)   # pushed first, so visited second
        if node.left: stack.append(node.left)
    return out

def inorder_iter(root):
    out, stack, node = [], [], root
    while stack or node:
        while node:                 # go as far left as possible
            stack.append(node)
            node = node.left
        node = stack.pop()
        out.append(node.val)
        node = node.right
    return out

print(preorder_iter(root))   # [8, 3, 1, 6, 10, 14]
print(inorder_iter(root))    # [1, 3, 6, 8, 10, 14]
```

## Breadth-first: level order

Use a **queue**: start with the root, and repeatedly take a node from the front and add its children to the back. Processing the queue in batches (everything currently in it is one level) gives you the levels separately:

:::code
```python
from collections import deque

def level_order(root):
    if not root:
        return []
    levels, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):          # exactly the nodes of this level
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        levels.append(level)
    return levels
```
```c
#include <stdio.h>

typedef struct TreeNode { int val; struct TreeNode *left, *right; } TreeNode;

/* Prints each level on its own line. The queue is a plain array: each node enters it once. */
void level_order(TreeNode *root) {
    if (!root) return;
    TreeNode *queue[10000];
    int head = 0, tail = 0;
    queue[tail++] = root;
    while (head < tail) {
        int level_end = tail;
        while (head < level_end) {
            TreeNode *node = queue[head++];
            printf("%d ", node->val);
            if (node->left) queue[tail++] = node->left;
            if (node->right) queue[tail++] = node->right;
        }
        printf("\n");
    }
}
```
```cpp
#include <queue>
#include <vector>
using namespace std;

struct TreeNode { int val; TreeNode *left, *right; };

vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> levels;
    if (!root) return levels;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        vector<int> level;
        for (int i = q.size(); i > 0; i--) {
            TreeNode* node = q.front(); q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        levels.push_back(level);
    }
    return levels;
}
```
```java
import java.util.*;

class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }

class Solution {
    static List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> levels = new ArrayList<>();
        if (root == null) return levels;
        Deque<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            List<Integer> level = new ArrayList<>();
            for (int i = q.size(); i > 0; i--) {
                TreeNode node = q.poll();
                level.add(node.val);
                if (node.left != null) q.offer(node.left);
                if (node.right != null) q.offer(node.right);
            }
            levels.add(level);
        }
        return levels;
    }
}
```
```javascript
function levelOrder(root) {
  const levels = [];
  let current = root ? [root] : [];
  while (current.length) {               // an array per level avoids slow shift()
    levels.push(current.map((n) => n.val));
    const next = [];
    for (const n of current) {
      if (n.left) next.push(n.left);
      if (n.right) next.push(n.right);
    }
    current = next;
  }
  return levels;
}
```
:::

## Which traversal for which problem?

| The problem needs… | Use |
|---|---|
| Information from the children before deciding about the parent (heights, sizes, sums, "is it balanced?") | **Postorder** (return values bubble up) |
| To pass information down from parent to child (depth, path so far, allowed range) | **Preorder** (parameters flow down) |
| BST values in sorted order | **Inorder** |
| Anything about levels, "closest", or the minimum depth | **Level order (BFS)** |

All four visit each node once: $O(n)$ time. DFS uses $O(h)$ space; BFS uses $O(w)$, where $w$ is the widest level (up to $n/2$ in a perfect tree).

```quiz
? Which traversal of a binary search tree gives its values in sorted order?
- Preorder
+ Inorder
- Level order
> Left subtree (smaller), then node, then right subtree (larger).

? To compute every subtree's height, which order fits naturally?
- Preorder
- Inorder
+ Postorder
> A node's height depends on its children's heights, so children are processed first.

? Which data structure does level-order traversal use?
+ A queue
- A stack
- A heap
> FIFO order finishes each level before the next.
```
