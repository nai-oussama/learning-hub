---
title: Tries
minutes: 30
---

A **trie** (from re**trie**val, usually pronounced "try") is a tree for storing strings where each edge is a character. Every string sharing a prefix shares the same path from the root. That makes prefix questions such as "which words start with `pre`?" fast, regardless of how many words are stored.

## The structure

Storing `car`, `cart`, `cat` and `dog`:

```text
          (root)
          /    \
         c      d
         |      |
         a      o
        / \     |
       r*  t*   g*
       |
       t*            * = a word ends here
```

Each node has a set of children (one per next character) and a flag saying whether a word **ends** at that node. The flag matters: `car` is a word, and so is `cart`, which passes through it.

## Insert, search, starts-with

All three walk down one character at a time: $O(L)$ for a word of length $L$, **independent of how many words are stored**.

:::code
```python
class TrieNode:
    def __init__(self):
        self.children = {}        # char -> TrieNode
        self.is_word = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, TrieNode())
        node.is_word = True

    def _walk(self, s):
        node = self.root
        for ch in s:
            node = node.children.get(ch)
            if node is None:
                return None
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.is_word

    def starts_with(self, prefix):
        return self._walk(prefix) is not None

t = Trie()
for w in ["car", "cart", "cat", "dog"]:
    t.insert(w)
print(t.search("car"), t.search("ca"), t.starts_with("ca"), t.starts_with("cow"))   # True False True False
```
```c
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

/* Lowercase a-z only: a fixed array of 26 children per node. */
typedef struct TrieNode { struct TrieNode *children[26]; bool is_word; } TrieNode;

TrieNode *trie_node(void) { return calloc(1, sizeof(TrieNode)); }

void trie_insert(TrieNode *root, const char *word) {
    for (; *word; word++) {
        int c = *word - 'a';
        if (!root->children[c]) root->children[c] = trie_node();
        root = root->children[c];
    }
    root->is_word = true;
}

static TrieNode *walk(TrieNode *node, const char *s) {
    for (; *s && node; s++) node = node->children[*s - 'a'];
    return node;
}

bool trie_search(TrieNode *root, const char *w) { TrieNode *n = walk(root, w); return n && n->is_word; }
bool trie_starts_with(TrieNode *root, const char *p) { return walk(root, p) != NULL; }

void trie_free(TrieNode *n) {
    if (!n) return;
    for (int i = 0; i < 26; i++) trie_free(n->children[i]);
    free(n);
}

int main(void) {
    TrieNode *root = trie_node();
    const char *words[] = {"car", "cart", "cat", "dog"};
    for (int i = 0; i < 4; i++) trie_insert(root, words[i]);
    printf("%d %d %d %d\n", trie_search(root, "car"), trie_search(root, "ca"),
           trie_starts_with(root, "ca"), trie_starts_with(root, "cow"));   /* 1 0 1 0 */
    trie_free(root);
    return 0;
}
```
```cpp
#include <iostream>
#include <memory>
#include <string>
using namespace std;

class Trie {
    struct Node {
        unique_ptr<Node> children[26];
        bool isWord = false;
    };
    Node root;

    const Node* walk(const string& s) const {
        const Node* node = &root;
        for (char ch : s) {
            node = node->children[ch - 'a'].get();
            if (!node) return nullptr;
        }
        return node;
    }

public:
    void insert(const string& word) {
        Node* node = &root;
        for (char ch : word) {
            auto& child = node->children[ch - 'a'];
            if (!child) child = make_unique<Node>();
            node = child.get();
        }
        node->isWord = true;
    }
    bool search(const string& w) const { auto n = walk(w); return n && n->isWord; }
    bool startsWith(const string& p) const { return walk(p) != nullptr; }
};

int main() {
    Trie t;
    for (string w : {"car", "cart", "cat", "dog"}) t.insert(w);
    cout << t.search("car") << t.search("ca") << t.startsWith("ca") << t.startsWith("cow") << "\n";   // 1010
}
```
```java
public class Main {
    static class Trie {
        private static class Node { Node[] children = new Node[26]; boolean isWord; }
        private final Node root = new Node();

        void insert(String word) {
            Node node = root;
            for (char ch : word.toCharArray()) {
                if (node.children[ch - 'a'] == null) node.children[ch - 'a'] = new Node();
                node = node.children[ch - 'a'];
            }
            node.isWord = true;
        }

        private Node walk(String s) {
            Node node = root;
            for (char ch : s.toCharArray()) {
                node = node.children[ch - 'a'];
                if (node == null) return null;
            }
            return node;
        }

        boolean search(String w) { Node n = walk(w); return n != null && n.isWord; }
        boolean startsWith(String p) { return walk(p) != null; }
    }

    public static void main(String[] args) {
        Trie t = new Trie();
        for (String w : new String[]{"car", "cart", "cat", "dog"}) t.insert(w);
        System.out.println(t.search("car") + " " + t.search("ca") + " " + t.startsWith("ca") + " " + t.startsWith("cow"));   // true false true false
    }
}
```
```javascript
class Trie {
  constructor() { this.root = { children: new Map(), isWord: false }; }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) node.children.set(ch, { children: new Map(), isWord: false });
      node = node.children.get(ch);
    }
    node.isWord = true;
  }
  walk(s) {
    let node = this.root;
    for (const ch of s) {
      node = node.children.get(ch);
      if (!node) return null;
    }
    return node;
  }
  search(word) { const n = this.walk(word); return !!n && n.isWord; }
  startsWith(prefix) { return this.walk(prefix) !== null; }
}

const t = new Trie();
for (const w of ["car", "cart", "cat", "dog"]) t.insert(w);
console.log(t.search("car"), t.search("ca"), t.startsWith("ca"), t.startsWith("cow"));   // true false true false
```
:::

## Arrays or maps for children?

| Children stored as | Pros | Cons |
|---|---|---|
| Fixed array of 26 (or 128, 256) | Fastest; no hashing | Wastes memory when nodes have few children |
| Hash map | Any alphabet (Unicode); memory proportional to actual children | Slower per step |

## Autocomplete: collecting all words with a prefix

Walk to the prefix's node, then do a DFS below it, building each word as you go:

```playground Autocomplete
class TrieNode:
    def __init__(self):
        self.children, self.is_word = {}, False

root = TrieNode()
for w in ["tree", "trie", "trip", "tram", "trace", "track", "top", "toy"]:
    node = root
    for ch in w:
        node = node.children.setdefault(ch, TrieNode())
    node.is_word = True

def complete(prefix):
    node = root
    for ch in prefix:
        node = node.children.get(ch)
        if node is None:
            return []
    out = []
    def dfs(n, path):
        if n.is_word:
            out.append(prefix + path)
        for ch in sorted(n.children):          # alphabetical suggestions
            dfs(n.children[ch], path + ch)
    dfs(node, "")
    return out

print(complete("tr"))    # ['trace', 'track', 'tram', 'tree', 'trie', 'trip']
print(complete("to"))    # ['top', 'toy']
print(complete("x"))     # []
```

## Where tries are used

- Autocomplete and spell-check suggestions
- IP routing tables (longest matching prefix, using bits instead of letters)
- Word games: Boggle and word-search solvers prune any path that isn't a prefix of a real word (this module's hardest problem)
- Counting distinct substrings or prefixes, and as a building block of string algorithms like Aho–Corasick

```quiz
? What's the cost of searching a trie for a word of length L holding n words?
+ O(L), independent of n
- O(log n)
- O(n · L)
> You walk one node per character.

? Why does each trie node need an is_word flag?
- To count the nodes
+ Because a word can end at a node that also continues to longer words (car / cart)
- To make the trie balanced
> Reaching a node doesn't by itself mean a word ends there.

? When are hash-map children better than a fixed 26-slot array?
- When words use only a–z
+ When the alphabet is large, such as Unicode, and most nodes have few children
- Never
> A fixed array would waste a lot of memory for large alphabets.
```
