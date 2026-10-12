---
title: Balanced Trees
minutes: 25
---

A BST is only as fast as it is short. Insert sorted data into a plain BST and every new value goes to the right of the last: the tree becomes a linked list with height $n$, and every operation is $O(n)$. **Self-balancing** trees fix that by restructuring themselves as they change, guaranteeing height $O(\log n)$.

## Watch a BST degenerate

```playground Height after random vs sorted inserts
import random, sys
sys.setrecursionlimit(10_000)

class Node:
    def __init__(self, val):
        self.val, self.left, self.right = val, None, None

def insert(t, x):
    if t is None: return Node(x)
    if x < t.val: t.left = insert(t.left, x)
    else: t.right = insert(t.right, x)
    return t

def height(t):
    return -1 if t is None else 1 + max(height(t.left), height(t.right))

n = 2000
values = list(range(n))
for name, order in [("sorted", values), ("random", random.sample(values, n))]:
    root = None
    for x in order:
        root = insert(root, x)
    print(f"{name:>6} inserts: height {height(root)}   (log2 n ≈ {n.bit_length()})")
```

Sorted input gives height 1999; random input gives roughly 20 to 30. Real data is often sorted or nearly sorted, so you can't rely on luck.

## Rotations: the basic move

Every balanced tree relies on **rotations**, which change the tree's shape while keeping the BST order:

```text
      y                x
     / \    right     / \
    x   C   ─────►   A   y
   / \      ◄─────      / \
  A   B     left       B   C
```

In both trees, $A < x < B < y < C$, so the inorder sequence is unchanged. A rotation is $O(1)$: it rewires just three pointers.

```python
def rotate_right(y):
    x = y.left
    y.left = x.right      # B moves from x to y
    x.right = y
    return x              # x is the new root of this subtree
```

## The main families

| Tree | Balance rule | Used in |
|---|---|---|
| **AVL tree** | Every node's subtree heights differ by at most 1 | In-memory indexes; fastest lookups |
| **Red-black tree** | Nodes are coloured red or black; colour rules keep the longest path at most twice the shortest | C++ `std::map`/`std::set`, Java `TreeMap`/`TreeSet`, the Linux kernel scheduler |
| **B-tree / B+ tree** | Many keys per node, all leaves at the same depth | Databases and file systems (fewer disk reads) |
| **Treap, skip list** | Randomized | Simpler to code; Redis sorted sets use skip lists |

All guarantee $O(\log n)$ search, insert and delete. After an insert or delete, they walk back up the path and apply a few rotations (and recolourings) where the rule was broken.

## AVL insert, briefly

Store each node's height. After inserting recursively, recompute the height on the way back up; if a node's **balance factor** (left height − right height) becomes +2 or −2, rotate:

| Case | Shape | Fix |
|---|---|---|
| Left-Left | heavy on the left, new value went left of the left child | rotate right |
| Right-Right | mirror image | rotate left |
| Left-Right | heavy on the left, new value went right of the left child | rotate the child left, then this node right |
| Right-Left | mirror image | rotate the child right, then this node left |

This module's project asks you to implement one. You don't need to memorize red-black tree rules for interviews; you do need to know that balanced trees exist, what they guarantee, and that your language's ordered map is one.

## When to use what

| Need | Choose |
|---|---|
| Fast lookups, order doesn't matter | Hash map ($O(1)$ average) |
| Sorted iteration, smallest/largest, "next key after x", range queries | Balanced BST: `TreeMap`, `std::map` ($O(\log n)$) |
| Repeatedly take the smallest or largest only | Heap (module 10): simpler and faster |
| Data on disk | B-tree (via your database) |

```quiz
? What happens if you insert 1, 2, 3, …, n into a plain (unbalanced) BST?
- It stays balanced automatically
+ It becomes a chain of height n − 1, so operations cost O(n)
- Insertion fails
> Each value goes to the right of the previous one.

? What does a rotation preserve?
+ The inorder order of the keys
- The tree's height
- The root
> Rotations reshape the tree without breaking the BST property.

? Which data structure underlies Java's TreeMap and C++'s std::map?
- Hash table
- AVL tree
+ Red-black tree
> Both use red-black trees for guaranteed O(log n) operations.
```
