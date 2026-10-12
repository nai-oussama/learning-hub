---
title: Hashing Patterns
minutes: 30
---

A handful of patterns cover most problems that hash tables solve. Learn to recognize them and many "hard-looking" problems become a single pass.

## 1. Seen set: "have I met this before?"

Detect duplicates, cycles, or the first repeated item in $O(n)$.

```python
def first_repeat(items):
    seen = set()
    for x in items:
        if x in seen:
            return x
        seen.add(x)
    return None
```

## 2. Frequency map: "how many of each?"

Count once, then answer questions about counts: anagrams, majority element, top-k, "can this word be built from these letters?".

```python
from collections import Counter

def can_build(word, letters):
    need, have = Counter(word), Counter(letters)
    return all(have[ch] >= n for ch, n in need.items())
```

## 3. Complement lookup: "has its partner appeared?"

For each element, compute what it would need (`target - x`) and look it up among elements seen **earlier**. This turns pair problems from $O(n^2)$ into $O(n)$, with no sorting needed. It's the core of the famous Two Sum:

:::code
```python
def two_sum(nums, target):
    index_of = {}                         # value -> index where we saw it
    for i, x in enumerate(nums):
        if target - x in index_of:
            return [index_of[target - x], i]
        index_of[x] = i                   # store AFTER checking, so x can't pair with itself
    return []

print(two_sum([2, 7, 11, 15], 9))   # [0, 1]
```
```c
#include <stdio.h>
#include <stdlib.h>

/* A tiny open-addressing hash map from int value to index, sized to a power of two. */
typedef struct { int key, value, used; } Slot;

int two_sum(const int *nums, int n, int target, int *a, int *b) {
    int cap = 1;
    while (cap < 2 * n) cap <<= 1;                 /* keep the load factor at most 1/2 */
    Slot *t = calloc(cap, sizeof(Slot));
    int found = 0;
    for (int i = 0; i < n && !found; i++) {
        int want = target - nums[i];
        unsigned h = (unsigned)want * 2654435761u & (cap - 1);
        for (; t[h].used; h = (h + 1) & (cap - 1))         /* linear probing */
            if (t[h].key == want) { *a = t[h].value; *b = i; found = 1; break; }
        if (found) break;
        h = (unsigned)nums[i] * 2654435761u & (cap - 1);
        while (t[h].used && t[h].key != nums[i]) h = (h + 1) & (cap - 1);
        t[h] = (Slot){nums[i], i, 1};
    }
    free(t);
    return found;
}

int main(void) {
    int nums[] = {2, 7, 11, 15}, a, b;
    if (two_sum(nums, 4, 9, &a, &b)) printf("[%d, %d]\n", a, b);   /* [0, 1] */
    return 0;
}
```
```cpp
#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> indexOf;
    for (int i = 0; i < (int)nums.size(); i++) {
        auto it = indexOf.find(target - nums[i]);
        if (it != indexOf.end()) return {it->second, i};
        indexOf[nums[i]] = i;
    }
    return {};
}

int main() {
    auto r = twoSum({2, 7, 11, 15}, 9);
    cout << r[0] << " " << r[1] << "\n";   // 0 1
}
```
```java
import java.util.*;

public class Main {
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> indexOf = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = indexOf.get(target - nums[i]);
            if (j != null) return new int[]{j, i};
            indexOf.put(nums[i], i);
        }
        return new int[0];
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));   // [0, 1]
    }
}
```
```javascript
function twoSum(nums, target) {
  const indexOf = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (indexOf.has(target - nums[i])) return [indexOf.get(target - nums[i]), i];
    indexOf.set(nums[i], i);
  }
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));   // [ 0, 1 ]
```
:::

The C version shows what a real hash table does in about 20 lines: multiply by a large odd constant to scramble the bits (a cheap, decent hash), mask to the table size, and probe forward on collisions.

## 4. Group by a canonical key

Items that are "the same" in some sense share a **canonical form**. Use it as the key and collect items in lists:

- Anagrams: the sorted letters (`"eat"`, `"tea"`, `"ate"` → `"aet"`), or a 26-count tuple.
- Words with the same letter pattern: `"egg"` and `"add"` both map to `(0, 1, 1)`.
- Points on the same line through the origin: the reduced slope.

```playground Group by canonical key
from collections import defaultdict

def pattern(word):
    first_seen = {}
    return tuple(first_seen.setdefault(ch, len(first_seen)) for ch in word)

groups = defaultdict(list)
for w in ["egg", "add", "foo", "bar", "paper", "title", "abc"]:
    groups[pattern(w)].append(w)
for key, words in groups.items():
    print(key, words)
```

## 5. Prefix sums + hash map

From the arrays module: store each prefix sum seen so far, and look up `current - k` to count subarrays summing to `k` in $O(n)$, even with negative numbers. Variants: longest subarray with sum `k` (store the **first** index of each prefix), subarrays divisible by `k` (store prefix sums **mod k**).

## 6. Index map for O(1) lookups

When you repeatedly need "where is value `x`?", build `{value: index}` once. Used in Two Sum, in rebuilding a tree from traversals, and in the LRU cache (module 6).

## Spotting the pattern

| The problem says… | Try |
|---|---|
| "any duplicate", "first repeated", "visited" | Seen set |
| "how many times", "most frequent", "anagram" | Frequency map |
| "two numbers that add up to…" | Complement lookup |
| "group together", "same pattern" | Canonical key → list |
| "subarray with sum…", with negatives | Prefix sum + map |

```quiz
? In Two Sum, why store the current number AFTER checking for its complement?
+ So a number can't be paired with itself
- Because maps can't be updated while iterating
- To keep the map sorted
> If target = 6 and x = 3 appears once, checking first prevents [i, i].

? What's a good canonical key for grouping anagrams?
- The first letter
+ The word's letters in sorted order
- The word's length
> All anagrams of each other have the same sorted letters.

? Counting subarrays whose sum is k, with negative numbers allowed, calls for…
- A sliding window
+ Prefix sums with a hash map of counts
- Sorting
> Negative numbers break the sliding window; prefix sums work regardless.
```
