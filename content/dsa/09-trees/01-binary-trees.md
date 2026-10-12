---
title: Binary Trees
minutes: 30
---

Lists are linear: each element has one successor. **Trees** branch: each node can have several children. File systems, HTML documents, organization charts, decision trees and database indexes are all trees. The most important kind in algorithms is the **binary tree**, where each node has at most two children.

## Vocabulary

```text
            8          ← root (depth 0)
          /   \
         3     10      ← depth 1
        / \      \
       1   6      14   ← depth 2
          / \    /
         4   7  13     ← leaves (no children) at depth 3
```

| Term | Meaning |
|---|---|
| **Root** | The top node, with no parent |
| **Parent / child** | 3 is the parent of 1 and 6; 1 and 6 are 3's children |
| **Leaf** | A node with no children (1, 4, 7, 13) |
| **Subtree** | A node together with all its descendants |
| **Depth** of a node | Number of edges from the root to it |
| **Height** of a tree | The depth of its deepest leaf (3 here) |

A binary tree with $n$ nodes has height between about $\log_2 n$ (perfectly bushy) and $n - 1$ (a single long chain). That gap is why balance matters, as you'll see in lesson 4.

## The node

:::code
```python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

#      2
#     / \
#    1   3
root = TreeNode(2, TreeNode(1), TreeNode(3))
print(root.val, root.left.val, root.right.val)   # 2 1 3
```
```c
#include <stdio.h>
#include <stdlib.h>

typedef struct TreeNode {
    int val;
    struct TreeNode *left, *right;
} TreeNode;

TreeNode *node(int val, TreeNode *left, TreeNode *right) {
    TreeNode *t = malloc(sizeof(TreeNode));
    t->val = val; t->left = left; t->right = right;
    return t;
}

void free_tree(TreeNode *t) {
    if (!t) return;
    free_tree(t->left);
    free_tree(t->right);
    free(t);
}

int main(void) {
    TreeNode *root = node(2, node(1, NULL, NULL), node(3, NULL, NULL));
    printf("%d %d %d\n", root->val, root->left->val, root->right->val);   /* 2 1 3 */
    free_tree(root);
    return 0;
}
```
```cpp
#include <iostream>

struct TreeNode {
    int val;
    TreeNode *left, *right;
    TreeNode(int v, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {}
};

int main() {
    TreeNode* root = new TreeNode(2, new TreeNode(1), new TreeNode(3));
    std::cout << root->val << " " << root->left->val << " " << root->right->val << "\n";   // 2 1 3
}
```
```java
public class Main {
    static class TreeNode {
        int val;
        TreeNode left, right;
        TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
        TreeNode(int val) { this(val, null, null); }
    }

    public static void main(String[] args) {
        TreeNode root = new TreeNode(2, new TreeNode(1), new TreeNode(3));
        System.out.println(root.val + " " + root.left.val + " " + root.right.val);   // 2 1 3
    }
}
```
```javascript
class TreeNode {
  constructor(val, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

const root = new TreeNode(2, new TreeNode(1), new TreeNode(3));
console.log(root.val, root.left.val, root.right.val);   // 2 1 3
```
:::

## Trees are recursive

A binary tree is either **empty**, or a node with a **left subtree** and a **right subtree**, each of which is itself a binary tree. That definition hands you the shape of almost every tree algorithm:

1. Base case: the empty tree.
2. Recursive case: solve for the left subtree, solve for the right subtree, combine with the current node.

:::code
```python
def size(t):
    if t is None:
        return 0
    return 1 + size(t.left) + size(t.right)

def height(t):                      # empty tree: -1, single node: 0
    if t is None:
        return -1
    return 1 + max(height(t.left), height(t.right))

def total(t):
    return 0 if t is None else t.val + total(t.left) + total(t.right)
```
```c
typedef struct TreeNode { int val; struct TreeNode *left, *right; } TreeNode;

int size(const TreeNode *t) { return t ? 1 + size(t->left) + size(t->right) : 0; }

int height(const TreeNode *t) {
    if (!t) return -1;
    int l = height(t->left), r = height(t->right);
    return 1 + (l > r ? l : r);
}

long long total(const TreeNode *t) { return t ? t->val + total(t->left) + total(t->right) : 0; }
```
```cpp
#include <algorithm>

struct TreeNode { int val; TreeNode *left, *right; };

int size(TreeNode* t) { return t ? 1 + size(t->left) + size(t->right) : 0; }
int height(TreeNode* t) { return t ? 1 + std::max(height(t->left), height(t->right)) : -1; }
long long total(TreeNode* t) { return t ? t->val + total(t->left) + total(t->right) : 0; }
```
```java
class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }

class Trees {
    static int size(TreeNode t) { return t == null ? 0 : 1 + size(t.left) + size(t.right); }
    static int height(TreeNode t) { return t == null ? -1 : 1 + Math.max(height(t.left), height(t.right)); }
    static long total(TreeNode t) { return t == null ? 0 : t.val + total(t.left) + total(t.right); }
}
```
```javascript
const size = (t) => (t === null ? 0 : 1 + size(t.left) + size(t.right));
const height = (t) => (t === null ? -1 : 1 + Math.max(height(t.left), height(t.right)));
const total = (t) => (t === null ? 0 : t.val + total(t.left) + total(t.right));
```
:::

Each visits every node once: **$O(n)$ time**, and **$O(h)$ space** for the recursion, where $h$ is the height.

## Building trees for testing

Problems usually describe a tree as a **level-order list**, reading row by row with `None` for missing children: `[8, 3, 10, 1, 6, None, 14]`. Every playground in this module includes a `build` helper that turns such a list into nodes:

```playground Build a tree from a level-order list
from collections import deque

class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def build(values):
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    q, i = deque([root]), 1
    while q and i < len(values):
        node = q.popleft()
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i]); q.append(node.left)
        i += 1
        if i < len(values) and values[i] is not None:
            node.right = TreeNode(values[i]); q.append(node.right)
        i += 1
    return root

def show(t, indent=0):                 # print sideways: right subtree on top
    if t:
        show(t.right, indent + 4)
        print(" " * indent + str(t.val))
        show(t.left, indent + 4)

show(build([8, 3, 10, 1, 6, None, 14, None, None, 4, 7, 13]))
```

## Special shapes

| Shape | Definition |
|---|---|
| **Full** | Every node has 0 or 2 children |
| **Complete** | Every level is full except possibly the last, which fills left to right (heaps use this, module 10) |
| **Perfect** | Every level completely full: $2^{h+1} - 1$ nodes |
| **Degenerate** | Every node has one child: really a linked list |

```quiz
? What's the height of a tree that is a single node?
+ 0
- 1
- -1
> Height counts edges on the longest root-to-leaf path. (By convention the empty tree has height -1.)

? A binary tree has 1,000,000 nodes. What's the smallest height it could have?
- 1,000
+ About 19 or 20
- 999,999
> A perfectly bushy tree doubles its width each level: about log₂ n levels.

? What's the space cost of a recursive function that visits a tree of height h?
- O(1)
+ O(h)
- O(2^h)
> The call stack holds one frame per level on the current path.
```
