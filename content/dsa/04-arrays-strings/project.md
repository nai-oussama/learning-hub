---
title: Build Your Own Dynamic Array
difficulty: Intermediate
time: 5–8 hours
summary: Implement a growable array from scratch on top of a fixed-size block of memory, with amortized O(1) append, insert, delete and resizing, then test it thoroughly and benchmark it against your language's built-in version.
---

Every language's list, vector or ArrayList is a dynamic array. Building one yourself is the best way to understand what `append` really costs and why some operations are slow.

## What you'll build

A `DynamicArray` type supporting:

| Operation | Target cost |
|---|---|
| `get(i)`, `set(i, x)` | $O(1)$ |
| `append(x)` | $O(1)$ amortized |
| `pop()` | $O(1)$ amortized |
| `insert(i, x)`, `remove_at(i)` | $O(n)$ |
| `size()` | $O(1)$ |

## Rules

Use only a **fixed-size** block as storage and grow it yourself:

| Language | Fixed-size storage to use |
|---|---|
| C | `malloc` / `realloc` / `free` on an `int*` (or `void*` with an element size, for a generic version) |
| C++ | `new T[capacity]` / `delete[]`, or `std::unique_ptr<T[]>`; not `std::vector` |
| Java | a plain array `Object[]` or `int[]`; not `ArrayList` |
| Python | a list created once as `[None] * capacity` and never appended to |
| JavaScript | a typed array like `Int32Array`, or `new Array(capacity)` never pushed to |

```python
class DynamicArray:
    def __init__(self):
        self._capacity = 1
        self._size = 0
        self._data = [None] * self._capacity      # fixed-size storage

    def append(self, x):
        if self._size == self._capacity:
            self._resize(2 * self._capacity)
        self._data[self._size] = x
        self._size += 1

    def _resize(self, new_capacity):
        new_data = [None] * new_capacity
        for i in range(self._size):
            new_data[i] = self._data[i]
        self._data, self._capacity = new_data, new_capacity
    # ... get, set, pop, insert, remove_at, __len__, __iter__
```

## Requirements

- [ ] All operations in the table, with out-of-range indexes reported clearly (an exception, or an error code in C)
- [ ] Capacity doubles when full
- [ ] Capacity halves when the array drops to **a quarter** full (not half: explain in a comment why halving at half-full would make alternating append/pop expensive)
- [ ] A test file covering empty arrays, single elements, growth across several resizes, inserts at the start/middle/end, and removing every element
- [ ] A random test that performs 100,000 random operations on your array and on the built-in list side by side, checking they always match
- [ ] A benchmark of 1,000,000 appends against the built-in version, with the results in the README

## Quality checklist

- [ ] In C/C++: no memory leaks (check with `valgrind` or `-fsanitize=address`)
- [ ] Internal fields are private (or prefixed with `_` in Python and JavaScript)
- [ ] Each method has its complexity in a comment

## Stretch goals

- [ ] Make it **generic** (templates in C++, generics in Java, `void*` + element size in C)
- [ ] Add an iterator so it works with your language's `for` loop
- [ ] Implement a **circular buffer** version where `append_left` and `pop_left` are also $O(1)$
