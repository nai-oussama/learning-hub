---
title: How Hash Tables Work
minutes: 30
---

A hash table finds any key in about **one step**, whether it holds ten items or ten million. It's the data structure you'll reach for most often, and the trick behind it is surprisingly simple.

## From key to index

Arrays are fast because `a[i]` jumps straight to slot `i`. A hash table makes **any** key (a string, a tuple, a number) behave like an array index:

1. A **hash function** turns the key into a big integer: `hash("apple")` → `8361205193`.
2. Take it modulo the number of slots: `8361205193 % 8` → slot `1`.
3. Store the key and its value in that slot.

To look the key up later, compute the same hash and go straight to the same slot. No searching.

A good hash function is **deterministic** (the same key always gives the same hash), **fast**, and **spreads keys evenly** across slots.

## Collisions

Different keys can land in the same slot: with more possible keys than slots, it's unavoidable. Two classic fixes:

**Separate chaining:** each slot holds a small list of the entries that hashed there.

```text
slot 0: []
slot 1: [("apple", 3)] → [("grape", 7)]      ← two keys collided
slot 2: [("kiwi", 1)]
slot 3: []
```

**Open addressing:** everything lives in the array itself. If a slot is taken, try the next one (**linear probing**), and so on until you find the key or an empty slot. Python's `dict` uses a form of open addressing; Java's `HashMap` and C++'s `unordered_map` use chaining.

## Load factor and resizing

The **load factor** is `entries / slots`. As it rises, chains get longer (or probe sequences get longer) and lookups slow down. So hash tables **resize**: when the load factor passes a threshold (0.75 in Java, about 2/3 in Python), they allocate about twice as many slots and re-insert every entry. Just like the dynamic array, an occasional $O(n)$ resize spread over many inserts keeps the **average** cost $O(1)$.

## Build one

```playground A hash map with separate chaining
class HashMap:
    def __init__(self, capacity=8):
        self.buckets = [[] for _ in range(capacity)]
        self.size = 0

    def _bucket(self, key):
        return self.buckets[hash(key) % len(self.buckets)]

    def put(self, key, value):
        bucket = self._bucket(key)
        for i, (k, _) in enumerate(bucket):
            if k == key:                      # existing key: replace the value
                bucket[i] = (key, value)
                return
        bucket.append((key, value))
        self.size += 1
        if self.size / len(self.buckets) > 0.75:
            self._resize(2 * len(self.buckets))

    def get(self, key, default=None):
        for k, v in self._bucket(key):
            if k == key:
                return v
        return default

    def _resize(self, capacity):
        old = [pair for bucket in self.buckets for pair in bucket]
        self.buckets = [[] for _ in range(capacity)]
        self.size = 0
        for k, v in old:
            self.put(k, v)

m = HashMap()
for word in "the quick brown fox jumps over the lazy dog the end".split():
    m.put(word, m.get(word, 0) + 1)
print(m.get("the"), m.get("fox"), m.get("cat"))   # 3 1 None
print("buckets:", len(m.buckets), "entries:", m.size)
print("longest chain:", max(len(b) for b in m.buckets))
```

## The worst case

If many keys land in the same slot, a lookup degrades to scanning a long chain: $O(n)$. With a decent hash function and random-looking keys this practically never happens, so we say hash tables are $O(1)$ **on average**. But attackers can deliberately craft colliding keys, which is why Python and other languages randomize string hashing per process (Java instead turns long chains into small balanced trees).

:::warning Keys must not change
A key's hash decides where it's stored. If you mutate a key after inserting it, its hash changes and the table can no longer find it. That's why Python won't let you use a `list` as a dict key (use a `tuple`), and why Java keys should be immutable or never modified while in a map.
:::

## Hash table vs sorted structure

| Need | Hash table | Balanced tree (`TreeMap`, `std::map`) |
|---|---|---|
| Insert / find / delete | $O(1)$ average | $O(\log n)$ |
| Iterate keys in sorted order | No | Yes |
| Find the smallest key, or keys in a range | $O(n)$ | $O(\log n)$ |
| Worst case guarantee | $O(n)$ | $O(\log n)$ |

Use a hash table by default; switch to a tree-based map when you need **order**.

```quiz
? What does a hash table do when two keys hash to the same slot?
- Rejects the second key
+ Handles the collision, for example by chaining or probing to another slot
- Overwrites the first key
> Collisions are normal and expected; chaining and open addressing both handle them.

? Why do hash tables resize when the load factor gets high?
+ To keep chains or probe sequences short, so operations stay O(1) on average
- To sort the keys
- Because the hash function changes
> More slots per entry means fewer collisions.

? Why can't a Python list be a dictionary key?
- Lists are too large
+ Lists can change, which would change their hash after insertion
- Lists have no length
> Mutable keys could change hash and become unfindable. Use a tuple instead.
```
