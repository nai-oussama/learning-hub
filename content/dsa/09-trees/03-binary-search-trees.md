---
title: Binary Search Trees
minutes: 35
---

A **binary search tree (BST)** is a binary tree with one rule: for every node, everything in its **left** subtree is **smaller**, and everything in its **right** subtree is **larger**. That rule turns the tree into a sorted structure you can search like binary search, while still inserting and deleting cheaply.

```text
          8
        /   \
       3     10
      / \      \
     1   6      14
        / \    /
       4   7  13
```

Looking for 7: 7 < 8, go left; 7 > 3, go right; 7 > 6, go right; found. Each step discards a whole subtree.

## Search, insert, minimum

:::code
```python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def search(t, x):
    while t and t.val != x:
        t = t.left if x < t.val else t.right
    return t

def insert(t, x):                          # returns the (possibly new) root
    if t is None:
        return TreeNode(x)
    if x < t.val:
        t.left = insert(t.left, x)
    elif x > t.val:
        t.right = insert(t.right, x)
    return t                               # duplicates are ignored

def minimum(t):
    while t.left:
        t = t.left
    return t.val

root = None
for x in [8, 3, 10, 1, 6, 14, 4, 7, 13]:
    root = insert(root, x)
print(search(root, 7) is not None, search(root, 5) is not None, minimum(root))   # True False 1
```
```c
#include <stdio.h>
#include <stdlib.h>

typedef struct TreeNode { int val; struct TreeNode *left, *right; } TreeNode;

TreeNode *search(TreeNode *t, int x) {
    while (t && t->val != x) t = x < t->val ? t->left : t->right;
    return t;
}

TreeNode *insert(TreeNode *t, int x) {
    if (!t) {
        t = malloc(sizeof(TreeNode));
        t->val = x; t->left = t->right = NULL;
        return t;
    }
    if (x < t->val) t->left = insert(t->left, x);
    else if (x > t->val) t->right = insert(t->right, x);
    return t;
}

void free_tree(TreeNode *t) { if (t) { free_tree(t->left); free_tree(t->right); free(t); } }

int main(void) {
    int values[] = {8, 3, 10, 1, 6, 14, 4, 7, 13};
    TreeNode *root = NULL;
    for (int i = 0; i < 9; i++) root = insert(root, values[i]);
    printf("%d %d\n", search(root, 7) != NULL, search(root, 5) != NULL);   /* 1 0 */
    free_tree(root);
    return 0;
}
```
```cpp
#include <iostream>

struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    explicit TreeNode(int v) : val(v) {}
};

TreeNode* search(TreeNode* t, int x) {
    while (t && t->val != x) t = x < t->val ? t->left : t->right;
    return t;
}

TreeNode* insert(TreeNode* t, int x) {
    if (!t) return new TreeNode(x);
    if (x < t->val) t->left = insert(t->left, x);
    else if (x > t->val) t->right = insert(t->right, x);
    return t;
}

int main() {
    TreeNode* root = nullptr;
    for (int x : {8, 3, 10, 1, 6, 14, 4, 7, 13}) root = insert(root, x);
    std::cout << (search(root, 7) != nullptr) << " " << (search(root, 5) != nullptr) << "\n";   // 1 0
}
```
```java
public class Main {
    static class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }

    static TreeNode search(TreeNode t, int x) {
        while (t != null && t.val != x) t = x < t.val ? t.left : t.right;
        return t;
    }

    static TreeNode insert(TreeNode t, int x) {
        if (t == null) return new TreeNode(x);
        if (x < t.val) t.left = insert(t.left, x);
        else if (x > t.val) t.right = insert(t.right, x);
        return t;
    }

    public static void main(String[] args) {
        TreeNode root = null;
        for (int x : new int[]{8, 3, 10, 1, 6, 14, 4, 7, 13}) root = insert(root, x);
        System.out.println((search(root, 7) != null) + " " + (search(root, 5) != null));   // true false
    }
}
```
```javascript
class TreeNode {
  constructor(val) { this.val = val; this.left = null; this.right = null; }
}

function search(t, x) {
  while (t && t.val !== x) t = x < t.val ? t.left : t.right;
  return t;
}

function insert(t, x) {
  if (!t) return new TreeNode(x);
  if (x < t.val) t.left = insert(t.left, x);
  else if (x > t.val) t.right = insert(t.right, x);
  return t;
}

let root = null;
for (const x of [8, 3, 10, 1, 6, 14, 4, 7, 13]) root = insert(root, x);
console.log(search(root, 7) !== null, search(root, 5) !== null);   // true false
```
:::

Each operation follows **one** root-to-leaf path: $O(h)$, where $h$ is the height. In a balanced tree that's $O(\log n)$.

## Deleting a node

Three cases, for the node holding the value to delete:

1. **No children:** just remove it.
2. **One child:** replace the node with its child.
3. **Two children:** find its **inorder successor** (the minimum of its right subtree), copy that value into the node, then delete the successor from the right subtree. The successor has no left child, so that second deletion is case 1 or 2.

```playground BST deletion
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def insert(t, x):
    if t is None: return TreeNode(x)
    if x < t.val: t.left = insert(t.left, x)
    elif x > t.val: t.right = insert(t.right, x)
    return t

def inorder(t):
    return inorder(t.left) + [t.val] + inorder(t.right) if t else []

def delete(t, x):
    if t is None:
        return None
    if x < t.val:
        t.left = delete(t.left, x)
    elif x > t.val:
        t.right = delete(t.right, x)
    else:
        if t.left is None:              # cases 1 and 2
            return t.right
        if t.right is None:
            return t.left
        succ = t.right                  # case 3: smallest value in the right subtree
        while succ.left:
            succ = succ.left
        t.val = succ.val
        t.right = delete(t.right, succ.val)
    return t

root = None
for x in [8, 3, 10, 1, 6, 14, 4, 7, 13]:
    root = insert(root, x)
for x in [1, 10, 3, 8]:                 # a leaf, one child, two children, the root
    root = delete(root, x)
    print(f"deleted {x:>2}:", inorder(root))
```

## Validating a BST

A common mistake is checking only that each node's direct children are on the correct side. The rule applies to **whole subtrees**: in the tree above, 7 is in 8's left subtree, so it must be less than 8. The fix is to pass down the allowed **range** `(low, high)` for each node; this module's problems include it.

## BSTs in the standard library

You'll rarely write a BST in real code, but you'll use balanced ones constantly. They keep keys **sorted** and support queries a hash map can't:

| Language | Ordered set / map | "Smallest key ≥ x" |
|---|---|---|
| Python | none built in (`sortedcontainers.SortedList` is the popular package; `bisect` on a sorted list for small cases) | `SortedList.bisect_left` |
| C | none | write one |
| C++ | `std::set`, `std::map` (red-black trees) | `s.lower_bound(x)` |
| Java | `TreeSet`, `TreeMap` (red-black trees) | `set.ceiling(x)`, `map.ceilingKey(x)` |
| JavaScript | none built in | write one or use a library |

```quiz
? In a BST, where are all values smaller than a node?
+ In its left subtree
- In its right subtree
- In its parent
> The BST rule: left subtree smaller, right subtree larger, for every node.

? Deleting a node with two children, what replaces its value?
- Its left child
+ Its inorder successor: the smallest value in its right subtree
- The root
> The successor keeps every left value smaller and every right value larger.

? What's the time to search a BST of height h?
+ O(h)
- O(n log n)
- O(1)
> Each step moves one level down.
```
