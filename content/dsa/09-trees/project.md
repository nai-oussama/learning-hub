---
title: An Ordered Map from Scratch
difficulty: Advanced
time: 8–12 hours
summary: Implement a self-balancing AVL tree as an ordered map from string keys to values, with insert, delete, lookup, in-order iteration and range queries, prove it stays balanced with tests, and use it to build a sorted phone book.
---

Your language's `TreeMap` or `std::map` keeps keys sorted with guaranteed $O(\log n)$ operations. In this project you'll build one yourself, using AVL balancing, and watch it stay short no matter what order the keys arrive in.

## What you'll build

An `OrderedMap` with:

| Operation | Cost |
|---|---|
| `put(key, value)`, `get(key)`, `remove(key)` | $O(\log n)$ |
| `min()`, `max()` | $O(\log n)$ |
| `floor(key)` (largest key ≤ `key`), `ceiling(key)` (smallest key ≥ `key`) | $O(\log n)$ |
| `range(lo, hi)`: all entries with `lo ≤ key ≤ hi`, in order | $O(\log n + k)$ for $k$ results |
| iterate in sorted order | $O(n)$ |

## AVL essentials

Each node stores its `height`. After every insert or delete, on the way back up the recursion:

```python
def balance(node):
    update_height(node)
    bf = height(node.left) - height(node.right)
    if bf > 1:                                      # left-heavy
        if height(node.left.left) < height(node.left.right):
            node.left = rotate_left(node.left)      # Left-Right case
        return rotate_right(node)
    if bf < -1:                                     # right-heavy
        if height(node.right.right) < height(node.right.left):
            node.right = rotate_right(node.right)   # Right-Left case
        return rotate_left(node)
    return node
```

## Then use it: a phone book

Load a few thousand names and numbers (generate them, or use a public list of names), then support commands such as:

```text
add  "Lina Haddad" 555-0142
find "Lina Haddad"
starts-with "Li"          ← all names from "Li" up to (but not including) "Lj": a range query
between "Ana" "Bo"
delete "Omar Faris"
```

## Requirements

- [ ] All the operations in the table, with `remove` handling all three deletion cases
- [ ] A `check()` method that verifies the BST ordering, every stored height, and every balance factor; call it in tests after every operation
- [ ] Tests: 10,000 random operations compared against the built-in map (or a sorted list), calling `check()` throughout
- [ ] A test inserting 100,000 keys **in sorted order** that asserts the height stays at most $1.44 \log_2 n$
- [ ] The phone book commands, including `starts-with` implemented with `range`
- [ ] A README with the tree's height after loading your data, compared with $\log_2 n$

## Quality checklist

- [ ] Rotations and rebalancing live in small helper functions
- [ ] No recursion deeper than $O(\log n)$
- [ ] In C/C++, every removed node is freed, and destroying the map frees the whole tree

## Stretch goals

- [ ] Store subtree **sizes** to support `rank(key)` (how many keys are smaller) and `select(i)` (the `i`th smallest key) in $O(\log n)$
- [ ] Implement a red-black tree or a treap instead and compare the heights and speed
- [ ] Make the map generic over key and value types
