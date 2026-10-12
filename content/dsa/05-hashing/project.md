---
title: Build a Hash Map and a Word Counter
difficulty: Intermediate
time: 6–8 hours
summary: Implement a string-to-integer hash map from scratch with your own hash function, collision handling and resizing, then use it to build a word-frequency tool that analyses a whole book.
---

You've used hash maps in every problem in this module. Now build one, and then put it to work on real text.

## Part 1: the hash map

Implement a map from **strings** to **integers** with:

| Operation | Target cost |
|---|---|
| `put(key, value)` | $O(1)$ average |
| `get(key)` | $O(1)$ average, with a clear "not found" result |
| `remove(key)` | $O(1)$ average |
| `size()` | $O(1)$ |
| iterate over all entries | $O(n + \text{capacity})$ |

Choose **separate chaining** (an array of linked lists or small arrays) or **open addressing** with linear probing. With open addressing, deletion needs a "tombstone" marker so later probes don't stop early; explain your approach in a comment.

### A good string hash: FNV-1a

```python
def fnv1a(s):
    h = 2166136261                          # offset basis
    for byte in s.encode("utf-8"):
        h ^= byte
        h = (h * 16777619) & 0xFFFFFFFF     # FNV prime, kept to 32 bits
    return h
```

In C use `uint32_t`; in Java an `int` (overflow wraps automatically); in JavaScript use `Math.imul(h, 16777619) >>> 0`.

## Part 2: the word counter

Using **your** map (not the built-in one):

1. Read a text file (download a public-domain book from Project Gutenberg).
2. Split it into lowercase words (letters and apostrophes only).
3. Count every word.
4. Print the total words, the number of distinct words, and the 20 most frequent, with counts.

## Requirements

- [ ] Your own hash function, compared against a deliberately bad one (for example, "sum of the character codes") by measuring the longest chain or probe sequence after loading the whole book
- [ ] Resizing at a load factor of 0.75 (chaining) or 0.5 (open addressing)
- [ ] `remove` works correctly, including in the middle of a chain or probe sequence
- [ ] A random test of 100,000 mixed put/get/remove operations, checked against the built-in map
- [ ] The word counter runs on a full book in under a second (compiled languages) or a few seconds (Python, JavaScript)
- [ ] A README with the top-20 words from your book and the chain-length comparison

## Quality checklist

- [ ] In C/C++, no leaks under `valgrind` or `-fsanitize=address`
- [ ] Capacity is always a power of two (so `hash & (capacity - 1)` replaces the slower `%`), or you explain why not
- [ ] Every public method has its complexity in a comment

## Stretch goals

- [ ] Make the map generic over key and value types
- [ ] Implement both chaining and open addressing and benchmark them
- [ ] Find the top 20 words with a **heap** instead of sorting all counts (you'll learn heaps in module 10)
