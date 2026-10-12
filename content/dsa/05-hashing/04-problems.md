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



```judge
{"py":"is_anagram","params":[["s","string"],["t","string"]],"returns":"bool","cases":[{"args":["anagram","nagaram"],"expected":"true","label":"s=\"anagram\", t=\"nagaram\""},{"args":["rat","car"],"expected":"false","label":"s=\"rat\", t=\"car\""},{"args":["a","ab"],"expected":"false","label":"s=\"a\", t=\"ab\""},{"args":["",""],"expected":"true","label":"s=\"\", t=\"\""},{"args":["aacc","ccac"],"expected":"false","label":"s=\"aacc\", t=\"ccac\""}]}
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



```judge
{"py":"can_construct","params":[["note","string"],["magazine","string"]],"returns":"bool","cases":[{"args":["a","b"],"expected":"false","label":"note=\"a\", magazine=\"b\""},{"args":["aa","ab"],"expected":"false","label":"note=\"aa\", magazine=\"ab\""},{"args":["aa","aab"],"expected":"true","label":"note=\"aa\", magazine=\"aab\""},{"args":["","abc"],"expected":"true","label":"note=\"\", magazine=\"abc\""},{"args":["hello","ohelxx"],"expected":"false","label":"note=\"hello\", magazine=\"ohelxx\""},{"args":["code","decoy"],"expected":"true","label":"note=\"code\", magazine=\"decoy\""}]}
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



```judge
{"py":"group_anagrams","params":[["words","string[]"]],"returns":"string[][]","compare":"nested","cases":[{"args":[["eat","tea","tan","ate","nat","bat"]],"expected":"[[\"ate\",\"eat\",\"tea\"],[\"bat\"],[\"nat\",\"tan\"]]","label":"words=[\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]"},{"args":[[""]],"expected":"[[\"\"]]","label":"words=[\"\"]"},{"args":[["a"]],"expected":"[[\"a\"]]","label":"words=[\"a\"]"},{"args":[["ab","ba","abc","cab","bca","xyz"]],"expected":"[[\"ab\",\"ba\"],[\"abc\",\"bca\",\"cab\"],[\"xyz\"]]","label":"words=[\"ab\",\"ba\",\"abc\",\"cab\",\"bca\",\"xyz\"]"}]}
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
#include <stdlib.h>
#include <string.h>

typedef struct { char* key; char* word; } Entry;

static int cmp_char(const void* a, const void* b) { return *(const char*)a - *(const char*)b; }
static int cmp_entry(const void* a, const void* b) { return strcmp(((const Entry*)a)->key, ((const Entry*)b)->key); }

/* Sort (canonical key, word) pairs so anagrams become neighbours, then cut the groups. */
char*** group_anagrams(char** words, int wordsSize, int* returnSize, int** returnColumnSizes) {
    Entry* e = malloc((wordsSize ? wordsSize : 1) * sizeof(Entry));
    for (int i = 0; i < wordsSize; i++) {
        e[i].key = strdup(words[i]);
        qsort(e[i].key, strlen(e[i].key), 1, cmp_char);
        e[i].word = words[i];
    }
    qsort(e, wordsSize, sizeof(Entry), cmp_entry);
    char*** groups = malloc((wordsSize ? wordsSize : 1) * sizeof(char**));
    *returnColumnSizes = malloc((wordsSize ? wordsSize : 1) * sizeof(int));
    int g = 0;
    for (int i = 0; i < wordsSize; ) {
        int j = i;
        while (j < wordsSize && strcmp(e[j].key, e[i].key) == 0) j++;
        groups[g] = malloc((j - i) * sizeof(char*));
        for (int k = i; k < j; k++) groups[g][k - i] = e[k].word;
        (*returnColumnSizes)[g++] = j - i;
        i = j;
    }
    for (int i = 0; i < wordsSize; i++) free(e[i].key);
    free(e);
    *returnSize = g;
    return groups;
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



```judge
{"py":"longest_consecutive","params":[["nums","int[]"]],"returns":"int","cases":[{"args":[[100,4,200,1,3,2]],"expected":"4","label":"nums=[100,4,200,1,3,2]"},{"args":[[0,3,7,2,5,8,4,6,0,1]],"expected":"9","label":"nums=[0,3,7,2,5,8,4,6,0,1]"},{"args":[[]],"expected":"0","label":"nums=[]"},{"args":[[1,2,0,1]],"expected":"3","label":"nums=[1,2,0,1]"},{"args":[[9,-1,-2,-3,10]],"expected":"3","label":"nums=[9,-1,-2,-3,10]"},{"args":[[312,87,341,-418,-4,280,-233,-463,-500,-351,178,100,-19,488,277,252,-118,-173,288,-478,-221,0,321,-298,247,393,-77,432,51,52,198,-404,-303,76,66,216,324,246,-229,178,322,124,202,-410,364,-66,-157,-405,-130,319,-81,324,-244,-45,216,-404,273,-299,217,150,315,-202,-401,474,-454,102,424,-295,347,171,434,-131,-2,455,352,431,-302,27,89,160,493,214,413,324,15,499,438,-471,148,-130,-250,116,-60,-189,-135,103,-378,-409,12,401,194,37,-297,-381,122,178,-226,-181,236,-300,-112,-5,-272,-359,111,-286,354,386,397,214,34,-488,-307,296,-327,-483,163,-160,71,426,187,135,133,-187,-117,-114,40,-102,-204,-371,195,0,-445,-311,-67,108,264,-93,-402,-49,-249,325,-409,413,117,186,391,410,-44,-43,302,351,-111,315,-422,29,-64,-18,-190,222,336,-82,463,-413,-304,264,196,-228,-38,-1,239,302,488,-324,-482,-478,50,-374,-243,103,321,-131,-308,-238,14,-38,-163,449,29,-240,-80,449,400,-69,126,-3,-226,116,-14,172,-10,3,-355,238,-114,8,-187,149,324,-22,-169,-125,175,-334,494,435,445,134,-115,211,117,-228,-173,161,-93,498,-1,246,312,-339,459,347,-203,73,-494,138,-40,487,-442,-314,-470,124,292,83,-386,198,235,-121,-130,460,9,373,103,-437,441,-303,-342,470,-225,128,-485,-68,325,301,319,333,37,3,-423,-20,-263,-398,-121,-130,485,-352,197,140,-251,121,-175,-353,-462,143,184,-401,231,-393,-454,161,-11,-27,241,421,-430,144,-469,218,64,-370,131,352,446,-415,-336,132,146,433,-229,429,358,414,169,-38,11,210,-480,310,152,-360,337,466,-307,430,456,-49,-10,297,-50,-43,71,-217,-12,229,93,-435,351,319,-202,-128,-208,-132,462,-466,-415,14,378,-218,-214,-220,489,-16,-59,-46,444,-120,-468,230,-413,-245,335,119,153,-256,48,263,-467,256,-323,-156,-121,-468,-447,474,257,283,269,472,-286,217,-57,-149,406,-421,-339,249,192,-384,-91,60,-362,-25,260,6,154,-424,-369,-425,-142,32,-469,-310,38,225,-347,-312,-212,256,-346,19,82,370,-103,315,-272,467,-274,212,77,232,432,-372,-71,207,-333,275,-176,-254,74,86,-496,305,324,82,-105,-308,278,-167,375,-110,38,-49,-491,-93,365,43,64,370,177,-361,233,-261,160,56,324,260,-119,-222,182,-311,495,-348,-332,206,140,-363,-107,-424,-438,-488,-460,-17,277,-440,-383,166,228,53,-398,189,-124,109,-468,-439,55,-270,305,-84,-270,281,78,204,444,473,-200,-406,-18,-421,241,87,384,-440,-328,415,177,-52,-378,481,-386,218,-318,-449,200,441,-469,268,360,192,246,-65,166,225,-207,-239,-46,-263,-294,335,379,169,297,48,306,160,-281,-216,106,-487,-239,39,309,249,262,497,492,225,392,200,-162,295,29,-405,98,109,160,-467,-130,-125,207,-381,-269,471,281,-472,-131,443,208,470,-152,-54,202,352,494,-448,-148,-358,-469,-490,-156,-431,-4,-498,-26,348,-230,-411,193,104,130,-221,-265,-365,-372,-71,58,-314,-252,500,178,-107,108,-61,77,29,141,350,-9,450,-224,-241,-360,-194,409,-467,-303,276,-41,-393,327,-320,89,-389,470,450,328,-498,25,-336,-378,-345,106,-98,-15,-3,382,390,43,285,210,54,331,314,-19,-280,362,159,420,-103,-342,288,441,-31,390,432,375,-490,-155,-73,-243,-173,-364,-208,-121,102,375,194,-129,-272,-495,298,-188,-320,-416,-83,137,135,286,-263,448,157,-409,-302,-111,-79,-372,271,432,435,357,-349,32,451,476,-449,32,37,295,491,-1,443,-127,404,-164,361,229,105,-101,388,-221,165,179,316,490,-432,-233,-366,-458,-388,103,117,126,236,-342,339,17,18,-384,301,204,283,297,490,-412,-412,352,180,273,-373,-279,-141,-154,-338,496,245,338,438,-250,-321,488,-312,-270,143,-372,380,-10,256,449,-32,137,-387,243,128,-361,-34,494,323,-299,85,-120,251,-352,494,-160,141,-231,433,-431,-220,270,-499,-438,403,170,-470,-9,145,-34,-175,-438,-489,-219,413,238,-397,-107,456,138,-156,-396,255,355,379,-118,-355,352,273,-350,-121,183,280,-20,261,-86,306,-481,468,44,410,358,-346,-394,-44,-118,-488,414,465,492,-370,194,64,-9,-229,-428,-11,-377,-92,221,-297,313,56,498,382,-326,-52,-162,-239,320,54,293,-146,-199,57,205,405,-221,-37,69,404,235,287,-454,12,264,-245,177,136,494,-497,39,399,337,7,70,49,-240,-326,364,-464,-172,-486,379,-286,84,-189,-305,-343,-216,-441,-221,244,-191,219,403,-117,-278,224,245,-325,108,-498,-408,334,396,347,-135,90,-311,-142,-313,-12,446,154,-274,-13,-107,411,60,137,-133,-375,171,251,-411,494,-60,-445,98,412,133,-292,123,-51,-225,-276,153,495,-443,-6,178,159,15,357,39,-242,33,-228,155,493,-131,-193,305,-64,266,-121,-404,283,58,-76,417,158,-334,460,-216,-438,165,16,-175,337,179,19,-442,-420,180,-386,-438,-51,-60,46,-408,-320,202,-231,-140,-499,-436,-228,232,-184,-146,-103]],"expected":"14","label":"nums=[312,87,341,-418,-4,280,-233,-463,-500,-351,178…"}]}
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



```judge
{"py":"subarrays_with_k_distinct","params":[["nums","int[]"],["k","int"]],"returns":"long","cases":[{"args":[[1,2,1,2,3],2],"expected":"7","label":"nums=[1,2,1,2,3], k=2"},{"args":[[1,2,1,3,4],3],"expected":"3","label":"nums=[1,2,1,3,4], k=3"},{"args":[[1,1,1],1],"expected":"6","label":"nums=[1,1,1], k=1"},{"args":[[1,2],3],"expected":"0","label":"nums=[1,2], k=3"},{"args":[[3,2,4,1,1,1,3,1,2,1,1,4,4,1,2,1,4,1,1,2,1,4,1,2,1,2,3,4,2,1,3,2,1,2,3,1,1,1,2,4,4,3,4,4,3,3,2,2,2,1,3,4,3,4,3,1,1,4,2,3,2,4,4,1,1,3,3,3,4,4,1,1,3,4,1,1,3,4,3,4,3,1,4,3,2,1,4,1,2,3,2,2,4,4,4,1,2,4,4,3,2,4,3,4,3,4,2,2,1,2,2,2,2,1,4,2,3,3,1,2,4,3,3,2,1,4,4,4,4,4,1,4,4,1,2,1,2,4,2,1,3,1,1,1,2,1,3,1,1,2,4,2,3,3,3,4,1,1,4,4,4,4,3,1,2,1,3,3,4,2,1,2,3,2,1,3,1,3,3,2,3,2,3,2,2,2,4,2,2,4,3,1,1,3,4,3,2,3,4,3,3,1,2,1,2,4,2,3,2,4,1,4,3,1,1,4,2,4,2,4,3,1,4,4,4,1,2,2,2,1,2,4,2,4,3,2,2,1,1,1,2,4,2,2,1,3,2,3,2,3,3,4,2,1,3,4,4,2,2,1,4,2,1,2,2,2,4,1,1,3,4,1,1,2,2,3,1,1,4,1,1,4,3,2,3,4,4,2,3,2,4,2,4,1,4,4,3,1,2,4],3],"expected":"1252","label":"nums=[3,2,4,1,1,1,3,1,2,1,1,4,4,1,2,1,4,1,1,2,1,4,1,…, k=3"}]}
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
