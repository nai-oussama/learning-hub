---
title: Problem Set: Hashing
minutes: 100
---

For each problem, name the hashing pattern first: seen set, frequency map, complement lookup, canonical key, or prefix sums + map.

:::easy Valid Anagram
*Like LeetCode 242.*

Return whether `t` is an anagram of `s` (the same letters, each used the same number of times). Both contain only lowercase letters.

```playground Valid Anagram
def is_anagram(s, t):
    # Write your solution here
    pass

# ---- tests ----
tests = [("anagram", "nagaram", True), ("rat", "car", False), ("a", "ab", False), ("", "", True), ("aacc", "ccac", False)]
for s, t, want in tests:
    got = is_anagram(s, t)
    print("✅" if got == want else "❌", f"is_anagram({s!r}, {t!r}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Count the letters of `s` up, count the letters of `t` down. With only 26 possible letters, an array of 26 counters is the hash map.
:::

:::solution
One array of 26 counters: increment for `s`, decrement for `t`, and check that everything ends at zero. **Time** $O(n)$, **space** $O(1)$ (26 counters, whatever $n$ is).

:::code
```python
def is_anagram(s, t):
    if len(s) != len(t):
        return False
    counts = [0] * 26
    for a, b in zip(s, t):
        counts[ord(a) - 97] += 1
        counts[ord(b) - 97] -= 1
    return all(c == 0 for c in counts)
```
```c
#include <stdbool.h>
#include <string.h>

bool is_anagram(const char *s, const char *t) {
    if (strlen(s) != strlen(t)) return false;
    int counts[26] = {0};
    for (; *s; s++, t++) {
        counts[*s - 'a']++;
        counts[*t - 'a']--;
    }
    for (int i = 0; i < 26; i++) if (counts[i]) return false;
    return true;
}
```
```cpp
#include <string>
using namespace std;

bool isAnagram(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    int counts[26] = {0};
    for (size_t i = 0; i < s.size(); i++) {
        counts[s[i] - 'a']++;
        counts[t[i] - 'a']--;
    }
    for (int c : counts) if (c) return false;
    return true;
}
```
```java
class Solution {
    static boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] counts = new int[26];
        for (int i = 0; i < s.length(); i++) {
            counts[s.charAt(i) - 'a']++;
            counts[t.charAt(i) - 'a']--;
        }
        for (int c : counts) if (c != 0) return false;
        return true;
    }
}
```
```javascript
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    counts[s.charCodeAt(i) - 97]++;
    counts[t.charCodeAt(i) - 97]--;
  }
  return counts.every((c) => c === 0);
}
```
:::
:::
:::

:::easy Ransom Note
*Like LeetCode 383.*

Can `note` be written by cutting letters out of `magazine`? Each letter in the magazine can be used once.

```playground Ransom Note
def can_construct(note, magazine):
    # Write your solution here
    pass

# ---- tests ----
tests = [("a", "b", False), ("aa", "ab", False), ("aa", "aab", True), ("", "abc", True), ("hello", "ohelxx", False), ("code", "decoy", True)]
for note, mag, want in tests:
    got = can_construct(note, mag)
    print("✅" if got == want else "❌", f"can_construct({note!r}, {mag!r}) = {got}, expected {want}")
```

- [ ] I solved it

:::hint
Count what the magazine offers. Then spend those counts on the note's letters; if any count would go below zero, it's impossible.
:::

:::solution
Frequency map of the magazine, then decrement for each letter of the note. **Time** $O(m + n)$, **space** $O(1)$ for a fixed alphabet.

:::code
```python
def can_construct(note, magazine):
    counts = {}
    for ch in magazine:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in note:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1
    return True
```
```c
#include <stdbool.h>

bool can_construct(const char *note, const char *magazine) {
    int counts[256] = {0};
    for (; *magazine; magazine++) counts[(unsigned char)*magazine]++;
    for (; *note; note++)
        if (--counts[(unsigned char)*note] < 0) return false;
    return true;
}
```
```cpp
#include <string>
using namespace std;

bool canConstruct(const string& note, const string& magazine) {
    int counts[256] = {0};
    for (unsigned char ch : magazine) counts[ch]++;
    for (unsigned char ch : note)
        if (--counts[ch] < 0) return false;
    return true;
}
```
```java
class Solution {
    static boolean canConstruct(String note, String magazine) {
        int[] counts = new int[256];
        for (char ch : magazine.toCharArray()) counts[ch]++;
        for (char ch : note.toCharArray())
            if (--counts[ch] < 0) return false;
        return true;
    }
}
```
```javascript
function canConstruct(note, magazine) {
  const counts = new Map();
  for (const ch of magazine) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of note) {
    if (!counts.get(ch)) return false;
    counts.set(ch, counts.get(ch) - 1);
  }
  return true;
}
```
:::
:::
:::

:::medium Group Anagrams
*Like LeetCode 49.*

Group the words that are anagrams of each other. Return the groups in any order, with words in any order inside each group.

**Example:** `["eat", "tea", "tan", "ate", "nat", "bat"]` → `[["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]`

```playground Group Anagrams
def group_anagrams(words):
    # Write your solution here
    pass

# ---- tests ----
def normalize(groups):
    return sorted(sorted(g) for g in groups) if groups is not None else None
tests = [
    (["eat", "tea", "tan", "ate", "nat", "bat"], [["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]),
    ([""], [[""]]),
    (["a"], [["a"]]),
    (["ab", "ba", "abc", "cab", "bca", "xyz"], [["ab", "ba"], ["abc", "bca", "cab"], ["xyz"]]),
]
for words, want in tests:
    got = group_anagrams(list(words))
    print("✅" if normalize(got) == normalize(want) else "❌", f"group_anagrams({words}) = {got}")
```

- [ ] I solved it

:::hint
All anagrams share a canonical key: the word with its letters sorted. Use it as a dictionary key, with a list of words as the value.
:::

:::solution
Map each word to its sorted letters and collect words under that key. With `n` words of length up to `k`: **time** $O(n \cdot k \log k)$ (or $O(n \cdot k)$ using a 26-count tuple as the key), **space** $O(n \cdot k)$. The C version sorts `(key, word)` pairs so equal keys become adjacent, and prints each group.

:::code
```python
def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return list(groups.values())
```
```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char key[64]; const char *word; } Entry;   /* words up to 63 letters */

static int cmp_char(const void *a, const void *b) { return *(const char *)a - *(const char *)b; }
static int cmp_entry(const void *a, const void *b) { return strcmp(((const Entry *)a)->key, ((const Entry *)b)->key); }

void print_anagram_groups(const char **words, int n) {
    Entry *e = malloc(n * sizeof(Entry));
    for (int i = 0; i < n; i++) {
        strcpy(e[i].key, words[i]);
        qsort(e[i].key, strlen(e[i].key), 1, cmp_char);   /* canonical key */
        e[i].word = words[i];
    }
    qsort(e, n, sizeof(Entry), cmp_entry);                /* equal keys are now adjacent */
    for (int i = 0; i < n; i++) {
        printf(i > 0 && strcmp(e[i].key, e[i - 1].key) == 0 ? " %s" : (i ? "\n%s" : "%s"), e[i].word);
    }
    printf("\n");
    free(e);
}
```
```cpp
#include <algorithm>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

vector<vector<string>> groupAnagrams(const vector<string>& words) {
    unordered_map<string, vector<string>> groups;
    for (const string& w : words) {
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    vector<vector<string>> result;
    for (auto& [key, group] : groups) result.push_back(move(group));
    return result;
}
```
```java
import java.util.*;

class Solution {
    static List<List<String>> groupAnagrams(String[] words) {
        Map<String, List<String>> groups = new HashMap<>();
        for (String w : words) {
            char[] chars = w.toCharArray();
            Arrays.sort(chars);
            groups.computeIfAbsent(new String(chars), k -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(groups.values());
    }
}
```
```javascript
function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}
```
:::
:::
:::

:::medium Longest Consecutive Sequence
*Like LeetCode 128.*

Given an unsorted array, return the length of the longest run of consecutive integers (like 1, 2, 3, 4) that can be formed from its elements. Solve it in $O(n)$ time.

**Example:** `[100, 4, 200, 1, 3, 2]` → `4` (1, 2, 3, 4)

```playground Longest Consecutive Sequence
def longest_consecutive(nums):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(5)
big = random.sample(range(10**9), 100_000) + list(range(500, 2500))
tests = [
    ([100, 4, 200, 1, 3, 2], 4),
    ([0, 3, 7, 2, 5, 8, 4, 6, 0, 1], 9),
    ([], 0),
    ([1, 2, 0, 1], 3),
    ([9, -1, -2, -3, 10], 3),
]
for nums, want in tests:
    got = longest_consecutive(list(nums))
    print("✅" if got == want else "❌", f"longest_consecutive({nums}) = {got}, expected {want}")
got = longest_consecutive(big)
print("✅" if got is not None and got >= 2000 else "❌", f"102,000 numbers: {got} (at least 2000)")
```

- [ ] I solved it

:::hint
Put everything in a set. A number `x` **starts** a run only if `x - 1` isn't in the set. From each start, count upward while `x + 1` is in the set.
:::

:::solution
Only start counting from numbers with no predecessor, so each run is walked exactly once from its beginning. Every number is visited at most twice in total: **time** $O(n)$ average, **space** $O(n)$. The C version sorts instead ($O(n \log n)$) and counts runs, skipping duplicates.

:::code
```python
def longest_consecutive(nums):
    values = set(nums)
    best = 0
    for x in values:
        if x - 1 not in values:            # x starts a run
            length = 1
            while x + length in values:
                length += 1
            best = max(best, length)
    return best
```
```c
#include <stdlib.h>

static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int longest_consecutive(int *nums, int n) {
    if (n == 0) return 0;
    qsort(nums, n, sizeof(int), cmp_int);
    int best = 1, run = 1;
    for (int i = 1; i < n; i++) {
        if (nums[i] == nums[i - 1]) continue;              /* duplicate: run unchanged */
        run = (nums[i] == nums[i - 1] + 1) ? run + 1 : 1;
        if (run > best) best = run;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <unordered_set>
#include <vector>
using namespace std;

int longestConsecutive(const vector<int>& nums) {
    unordered_set<int> values(nums.begin(), nums.end());
    int best = 0;
    for (int x : values) {
        if (values.count(x - 1)) continue;   // not the start of a run
        int length = 1;
        while (values.count(x + length)) length++;
        best = max(best, length);
    }
    return best;
}
```
```java
import java.util.*;

class Solution {
    static int longestConsecutive(int[] nums) {
        Set<Integer> values = new HashSet<>();
        for (int x : nums) values.add(x);
        int best = 0;
        for (int x : values) {
            if (values.contains(x - 1)) continue;
            int length = 1;
            while (values.contains(x + length)) length++;
            best = Math.max(best, length);
        }
        return best;
    }
}
```
```javascript
function longestConsecutive(nums) {
  const values = new Set(nums);
  let best = 0;
  for (const x of values) {
    if (values.has(x - 1)) continue;
    let length = 1;
    while (values.has(x + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}
```
:::
:::
:::

:::hard Subarrays with Exactly K Distinct Values
*Like LeetCode 992.*

Count the contiguous subarrays of `nums` that contain **exactly** `k` different values. $1 \le$ `nums[i]` $\le n$.

**Example:** `nums = [1, 2, 1, 2, 3], k = 2` → `7`: `[1,2]`, `[2,1]`, `[1,2]`, `[2,3]`, `[1,2,1]`, `[2,1,2]`, `[1,2,1,2]`

```playground Subarrays with Exactly K Distinct Values
def subarrays_with_k_distinct(nums, k):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(2)
def brute(nums, k):
    count = 0
    for i in range(len(nums)):
        seen = set()
        for j in range(i, len(nums)):
            seen.add(nums[j])
            if len(seen) == k: count += 1
            elif len(seen) > k: break
    return count
small = [random.randint(1, 4) for _ in range(300)]
tests = [
    ([1, 2, 1, 2, 3], 2, 7),
    ([1, 2, 1, 3, 4], 3, 3),
    ([1, 1, 1], 1, 6),
    ([1, 2], 3, 0),
    (small, 3, brute(small, 3)),
]
for nums, k, want in tests:
    got = subarrays_with_k_distinct(list(nums), k)
    label = nums if len(nums) < 20 else f"[{len(nums)} numbers]"
    print("✅" if got == want else "❌", f"subarrays_with_k_distinct({label}, {k}) = {got}, expected {want}")
big = [random.randint(1, 50) for _ in range(100_000)]
got = subarrays_with_k_distinct(big, 10)
print("✅" if isinstance(got, int) else "❌", f"100,000 numbers finished: {got}")
```

- [ ] I solved it

:::hint
"Exactly `k`" is awkward for a sliding window, but "**at most** `k`" is easy: for each `right`, the window `[left, right]` with at most `k` distinct values contributes `right - left + 1` subarrays ending at `right`. And exactly(k) = atMost(k) − atMost(k − 1).
:::

:::solution
Write `at_most(k)` with a sliding window and a frequency map: for each `right`, shrink until there are at most `k` distinct values; every subarray ending at `right` and starting in `[left, right]` qualifies, so add `right - left + 1`. Then subtract to get "exactly". **Time** $O(n)$, **space** $O(n)$. Since values are between 1 and `n`, C uses a plain count array.

:::code
```python
def subarrays_with_k_distinct(nums, k):
    def at_most(k):
        counts, left, total = {}, 0, 0
        for right, x in enumerate(nums):
            counts[x] = counts.get(x, 0) + 1
            while len(counts) > k:
                y = nums[left]
                counts[y] -= 1
                if counts[y] == 0:
                    del counts[y]
                left += 1
            total += right - left + 1
        return total

    return at_most(k) - at_most(k - 1)
```
```c
#include <stdlib.h>

static long long at_most(const int *nums, int n, int k) {
    int *counts = calloc(n + 1, sizeof(int));     /* values are in 1..n */
    int left = 0, distinct = 0;
    long long total = 0;
    for (int right = 0; right < n; right++) {
        if (counts[nums[right]]++ == 0) distinct++;
        while (distinct > k)
            if (--counts[nums[left++]] == 0) distinct--;
        total += right - left + 1;
    }
    free(counts);
    return total;
}

long long subarrays_with_k_distinct(const int *nums, int n, int k) {
    return at_most(nums, n, k) - at_most(nums, n, k - 1);
}
```
```cpp
#include <vector>
using namespace std;

long long atMost(const vector<int>& nums, int k) {
    vector<int> counts(nums.size() + 1, 0);
    int left = 0, distinct = 0;
    long long total = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        if (counts[nums[right]]++ == 0) distinct++;
        while (distinct > k)
            if (--counts[nums[left++]] == 0) distinct--;
        total += right - left + 1;
    }
    return total;
}

long long subarraysWithKDistinct(const vector<int>& nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}
```
```java
class Solution {
    static long subarraysWithKDistinct(int[] nums, int k) {
        return atMost(nums, k) - atMost(nums, k - 1);
    }

    static long atMost(int[] nums, int k) {
        int[] counts = new int[nums.length + 1];
        int left = 0, distinct = 0;
        long total = 0;
        for (int right = 0; right < nums.length; right++) {
            if (counts[nums[right]]++ == 0) distinct++;
            while (distinct > k)
                if (--counts[nums[left++]] == 0) distinct--;
            total += right - left + 1;
        }
        return total;
    }
}
```
```javascript
function subarraysWithKDistinct(nums, k) {
  function atMost(k) {
    const counts = new Map();
    let left = 0, total = 0;
    for (let right = 0; right < nums.length; right++) {
      counts.set(nums[right], (counts.get(nums[right]) ?? 0) + 1);
      while (counts.size > k) {
        const y = nums[left++];
        counts.set(y, counts.get(y) - 1);
        if (counts.get(y) === 0) counts.delete(y);
      }
      total += right - left + 1;
    }
    return total;
  }
  return atMost(k) - atMost(k - 1);
}
```
:::
:::
:::
