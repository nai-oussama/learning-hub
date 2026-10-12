---
title: Maps and Sets in Every Language
minutes: 30
---

You'll rarely write your own hash table; you'll use your language's. This lesson is a practical guide to those built-in maps and sets, including the traps that cause real bugs.

## The core operations

:::code
```python
ages = {"ana": 31, "omar": 25}
ages["lina"] = 28                    # insert or update
print(ages["ana"])                   # 31; a missing key raises KeyError
print(ages.get("zoe", 0))            # 0: default when missing
print("omar" in ages)                # True
del ages["omar"]                     # delete
for name, age in ages.items():       # iterate (insertion order in Python 3.7+)
    print(name, age)

seen = set()
seen.add(3); seen.add(3)
print(len(seen), 3 in seen)          # 1 True

from collections import Counter, defaultdict
print(Counter("banana").most_common(1))      # [('a', 3)]
groups = defaultdict(list)                   # missing keys start as []
groups["fruit"].append("apple")
```
```c
#include <stdio.h>

/* C has no standard hash map. Two practical options:
   1. If keys are small integers or characters, use a plain array as the "map".
   2. Otherwise, write a hash table (this module's project) or use a library such as uthash. */
int main(void) {
    int counts[128] = {0};                        /* char -> count, for ASCII text */
    for (const char *p = "banana"; *p; p++) counts[(int)*p]++;
    printf("a=%d n=%d\n", counts['a'], counts['n']);   /* a=3 n=2 */

    int seen[1001] = {0};                         /* a "set" of numbers in 0..1000 */
    seen[42] = 1;
    printf("%d %d\n", seen[42], seen[7]);         /* 1 0 */
    return 0;
}
```
```cpp
#include <iostream>
#include <string>
#include <unordered_map>
#include <unordered_set>
using namespace std;

int main() {
    unordered_map<string, int> ages = {{"ana", 31}, {"omar", 25}};
    ages["lina"] = 28;                           // insert or update
    cout << ages.at("ana") << "\n";              // 31; at() throws if missing
    cout << ages.count("zoe") << "\n";           // 0: count() checks without inserting
    if (auto it = ages.find("omar"); it != ages.end()) cout << it->second << "\n";   // 25
    ages.erase("omar");
    for (auto& [name, age] : ages) cout << name << " " << age << "\n";   // in no particular order

    unordered_set<int> seen;
    seen.insert(3); seen.insert(3);
    cout << seen.size() << " " << seen.count(3) << "\n";   // 1 1
}
```
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Map<String, Integer> ages = new HashMap<>(Map.of("ana", 31, "omar", 25));
        ages.put("lina", 28);                            // insert or update
        System.out.println(ages.get("ana"));             // 31
        System.out.println(ages.getOrDefault("zoe", 0)); // 0
        System.out.println(ages.containsKey("omar"));    // true
        ages.remove("omar");
        ages.merge("ana", 1, Integer::sum);              // add 1 to an existing count (or insert 1)
        for (var e : ages.entrySet()) System.out.println(e.getKey() + " " + e.getValue());

        Set<Integer> seen = new HashSet<>();
        seen.add(3); seen.add(3);
        System.out.println(seen.size() + " " + seen.contains(3));   // 1 true

        Map<String, List<String>> groups = new HashMap<>();
        groups.computeIfAbsent("fruit", k -> new ArrayList<>()).add("apple");
        System.out.println(groups);                      // {fruit=[apple]}
    }
}
```
```javascript
const ages = new Map([["ana", 31], ["omar", 25]]);
ages.set("lina", 28);                       // insert or update
console.log(ages.get("ana"));               // 31
console.log(ages.get("zoe") ?? 0);          // 0
console.log(ages.has("omar"));              // true
ages.delete("omar");
for (const [name, age] of ages) console.log(name, age);   // insertion order

const seen = new Set();
seen.add(3); seen.add(3);
console.log(seen.size, seen.has(3));        // 1 true

const groups = new Map();
if (!groups.has("fruit")) groups.set("fruit", []);
groups.get("fruit").push("apple");
```
:::

## Traps that cause real bugs

:::warning C++: `map[key]` inserts
Reading `counts[x]` on an `unordered_map` **creates** the key with value 0 if it isn't there. Just checking `if (counts[x] > 0)` silently grows the map. Use `count(x)` or `find(x)` to check without inserting.
:::

:::warning Java: comparing Integer with ==
`map.get(a) == map.get(b)` compares two `Integer` **objects**. It happens to work for values between -128 and 127 (they're cached) and fails above that. Use `.equals()`, or unbox to `int` first.
:::

:::warning JavaScript: objects aren't great maps
A plain object `{}` converts every key to a **string** (`obj[1]` and `obj["1"]` are the same key), and inherits keys like `"constructor"`. Use `Map` for anything beyond fixed string keys. Also, `Map` and `Set` compare objects **by reference**: `new Set([[1, 2], [1, 2]])` has size 2.
:::

## Composite keys

Often a key is a pair, like a grid coordinate. Each language has its own idiom:

| Language | Key `(row, col)` |
|---|---|
| Python | a tuple: `seen.add((r, c))` |
| C | encode as one integer: `r * COLS + c` |
| C++ | `set<pair<int,int>>`, or encode as `long long` `r * COLS + c` for `unordered_set` (it has no built-in hash for `pair`) |
| Java | a `record Point(int r, int c)`, or encode as `long` |
| JavaScript | a string `` `${r},${c}` ``, or a number `r * COLS + c` |

```playground Tuples as keys
grid_marks = set()
for r, c in [(0, 1), (2, 3), (0, 1)]:
    grid_marks.add((r, c))
print(grid_marks, (2, 3) in grid_marks)

distance = {(0, 0): 0}
distance[(1, 0)] = distance[(0, 0)] + 1
print(distance)
```

## Iteration order

| Structure | Order when iterating |
|---|---|
| Python `dict` / `set` | dict: insertion order. set: arbitrary |
| C++ `unordered_map` / `unordered_set` | Arbitrary |
| C++ `map` / `set` | Sorted by key (balanced tree) |
| Java `HashMap` / `HashSet` | Arbitrary |
| Java `LinkedHashMap` / `TreeMap` | Insertion order / sorted |
| JavaScript `Map` / `Set` | Insertion order |

Never rely on an "arbitrary" order: it can change between runs or versions. If you need sorted output, sort the keys.

```quiz
? In C++, what does `if (counts[x] > 0)` do when x isn't in the unordered_map?
+ Inserts x with value 0, then compares
- Throws an exception
- Returns false without changing the map
> operator[] default-constructs missing values. Use count() or find() to check.

? Why can `map.get(a) == map.get(b)` give the wrong answer in Java for large values?
- HashMap rounds large numbers
+ It compares Integer object references, not values
- get() returns a copy
> Integers between -128 and 127 are cached, so == only appears to work for small values.

? How do you use a grid coordinate (r, c) as a key in Python?
+ As a tuple (r, c)
- As a list [r, c]
- As two separate dictionaries
> Tuples are immutable and hashable; lists aren't.
```
