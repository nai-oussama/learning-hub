---
title: Doubly Linked Lists and the LRU Cache
minutes: 35
---

A **doubly linked list** gives each node a `prev` pointer as well as `next`. Now you can walk backwards, and, crucially, **remove any node in $O(1)$** given only a pointer to it. Combine that with a hash map and you get one of the most famous data structure designs: the LRU cache.

## Doubly linked list with sentinels

Use **two** sentinel nodes, `head` and `tail`, that are always present. Real nodes live between them, so there's never a `null` neighbour to special-case.

```text
[head] ⇄ [A] ⇄ [B] ⇄ [C] ⇄ [tail]
```

Removing `B` just connects its neighbours to each other:

```python
def remove(node):
    node.prev.next = node.next
    node.next.prev = node.prev
```

## The LRU cache

A cache holds a limited number of items. When it's full and a new item arrives, it must **evict** one. A **Least Recently Used** cache evicts the item that hasn't been used for the longest time. Browsers, databases, CPUs and CDNs all use variants of it.

We need both operations in $O(1)$:

- `get(key)`: return the value and mark the key as **most recently used**.
- `put(key, value)`: insert or update; if over capacity, evict the **least recently used** key.

**The design:**

- A **hash map** from key to node, for $O(1)$ lookup.
- A **doubly linked list** ordered by recency: most recent next to `head`, least recent next to `tail`. Moving a node to the front is remove + insert, both $O(1)$. Evicting is removing `tail.prev`.

:::code
```python
class Node:
    def __init__(self, key=0, val=0):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.map = {}                              # key -> Node
        self.head, self.tail = Node(), Node()      # sentinels
        self.head.next, self.tail.prev = self.tail, self.head

    def _remove(self, node):
        node.prev.next, node.next.prev = node.next, node.prev

    def _push_front(self, node):                   # right after head = most recent
        node.prev, node.next = self.head, self.head.next
        self.head.next.prev = node
        self.head.next = node

    def get(self, key):
        if key not in self.map:
            return -1
        node = self.map[key]
        self._remove(node)
        self._push_front(node)
        return node.val

    def put(self, key, val):
        if key in self.map:
            self._remove(self.map[key])
        node = Node(key, val)
        self.map[key] = node
        self._push_front(node)
        if len(self.map) > self.capacity:
            lru = self.tail.prev                   # least recently used
            self._remove(lru)
            del self.map[lru.key]                  # this is why nodes store their key

cache = LRUCache(2)
cache.put(1, 1); cache.put(2, 2)
print(cache.get(1))      # 1 (now 1 is most recent)
cache.put(3, 3)          # evicts key 2
print(cache.get(2))      # -1
```
```c
#include <stdio.h>
#include <stdlib.h>

/* Keys are assumed to be in 0..MAX_KEY, so a plain array serves as the hash map. */
#define MAX_KEY 10000

typedef struct Node { int key, val; struct Node *prev, *next; } Node;
typedef struct { int capacity, size; Node head, tail; Node *map[MAX_KEY + 1]; } LRUCache;

static void remove_node(Node *n) { n->prev->next = n->next; n->next->prev = n->prev; }
static void push_front(LRUCache *c, Node *n) {
    n->prev = &c->head; n->next = c->head.next;
    c->head.next->prev = n; c->head.next = n;
}

LRUCache *lru_create(int capacity) {
    LRUCache *c = calloc(1, sizeof(LRUCache));
    c->capacity = capacity;
    c->head.next = &c->tail; c->tail.prev = &c->head;
    return c;
}

int lru_get(LRUCache *c, int key) {
    Node *n = c->map[key];
    if (!n) return -1;
    remove_node(n); push_front(c, n);
    return n->val;
}

void lru_put(LRUCache *c, int key, int val) {
    Node *n = c->map[key];
    if (n) { n->val = val; remove_node(n); push_front(c, n); return; }
    n = malloc(sizeof(Node));
    n->key = key; n->val = val;
    c->map[key] = n; push_front(c, n);
    if (++c->size > c->capacity) {
        Node *lru = c->tail.prev;
        remove_node(lru);
        c->map[lru->key] = NULL;
        free(lru);
        c->size--;
    }
}

void lru_free(LRUCache *c) {
    for (Node *n = c->head.next; n != &c->tail;) { Node *next = n->next; free(n); n = next; }
    free(c);
}

int main(void) {
    LRUCache *c = lru_create(2);
    lru_put(c, 1, 1); lru_put(c, 2, 2);
    printf("%d\n", lru_get(c, 1));   /* 1 */
    lru_put(c, 3, 3);                /* evicts key 2 */
    printf("%d\n", lru_get(c, 2));   /* -1 */
    lru_free(c);
    return 0;
}
```
```cpp
#include <iostream>
#include <list>
#include <unordered_map>
#include <utility>
using namespace std;

// std::list is a doubly linked list; splice() moves a node to the front in O(1).
class LRUCache {
    int capacity;
    list<pair<int, int>> items;                                // front = most recent
    unordered_map<int, list<pair<int, int>>::iterator> where;
public:
    explicit LRUCache(int cap) : capacity(cap) {}

    int get(int key) {
        auto it = where.find(key);
        if (it == where.end()) return -1;
        items.splice(items.begin(), items, it->second);        // move to front
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = where.find(key);
        if (it != where.end()) {
            it->second->second = value;
            items.splice(items.begin(), items, it->second);
            return;
        }
        items.emplace_front(key, value);
        where[key] = items.begin();
        if ((int)items.size() > capacity) {
            where.erase(items.back().first);
            items.pop_back();
        }
    }
};

int main() {
    LRUCache cache(2);
    cache.put(1, 1); cache.put(2, 2);
    cout << cache.get(1) << "\n";    // 1
    cache.put(3, 3);                 // evicts key 2
    cout << cache.get(2) << "\n";    // -1
}
```
```java
import java.util.*;

public class Main {
    // LinkedHashMap with accessOrder = true keeps entries in recency order;
    // removeEldestEntry evicts automatically. (Write the list yourself in interviews, as in the Python tab.)
    static class LRUCache extends LinkedHashMap<Integer, Integer> {
        private final int capacity;
        LRUCache(int capacity) { super(16, 0.75f, true); this.capacity = capacity; }
        int get(int key) { return super.getOrDefault(key, -1); }
        void put(int key, int value) { super.put(key, value); }
        @Override protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) { return size() > capacity; }
    }

    public static void main(String[] args) {
        LRUCache cache = new LRUCache(2);
        cache.put(1, 1); cache.put(2, 2);
        System.out.println(cache.get(1));   // 1
        cache.put(3, 3);                    // evicts key 2
        System.out.println(cache.get(2));   // -1
    }
}
```
```javascript
// A JavaScript Map remembers insertion order, so deleting and re-inserting a key
// moves it to the end (most recent). The first key is the least recently used.
class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  put(key, val) {
    this.map.delete(key);
    this.map.set(key, val);
    if (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);
  }
}

const cache = new LRUCache(2);
cache.put(1, 1); cache.put(2, 2);
console.log(cache.get(1));   // 1
cache.put(3, 3);             // evicts key 2
console.log(cache.get(2));   // -1
```
:::

Notice how each language's standard library makes this easier: C++'s `list::splice`, Java's `LinkedHashMap`, JavaScript's ordered `Map`, and Python's `collections.OrderedDict` (with `move_to_end`). In an interview, show you can build the linked list yourself, then mention the shortcut.

## Why each node stores its key

When evicting `tail.prev`, you must also delete it from the hash map, and the map is keyed by **key**. Without the key inside the node, you'd have to search the whole map. Small design details like this are what interviewers look for.

```quiz
? What does a doubly linked list allow that a singly linked list doesn't?
+ Removing a node in O(1) given only a pointer to that node
- O(1) access by index
- Using less memory
> With prev pointers, the node's neighbours are reachable directly.

? In an LRU cache, what are the two structures and their jobs?
- A heap for order and an array for lookup
+ A hash map for O(1) lookup, and a doubly linked list ordered by recency
- Two hash maps
> The map finds nodes; the list orders them and allows O(1) moves and evictions.

? Why do LRU list nodes store their key?
- To sort them
+ So the evicted node can also be deleted from the hash map in O(1)
- Java requires it
> Eviction starts from the list, so the node must know which map entry to delete.
```
