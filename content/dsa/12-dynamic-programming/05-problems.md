---
title: Problem Set: Dynamic Programming
minutes: 180
---

For every problem, write the **state in words** before anything else: "`dp[i]` is …". Then the recurrence, the base cases, the order and where the answer lives. If you can't say what a state means, you're not ready to code.

:::easy Pascal's Triangle
*Like LeetCode 118.*

Return the first `n` rows of Pascal's triangle. Each row starts and ends with 1, and every other value is the sum of the two values above it.

**Example:** `n = 5` → `[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]`

```playground Pascal's Triangle
def generate(n):
    # Write your solution here
    pass

# ---- tests ----
tests = [(1, [[1]]), (2, [[1], [1, 1]]), (5, [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]])]
for n, want in tests:
    got = generate(n)
    print("✅" if got == want else "❌", f"generate({n}) = {got}")
got = generate(30)
print("✅" if got is not None and got[29][15] == 77558760 else "❌", "row 30 is right")
```



```judge
{"py":"generate","params":[["n","int"]],"returns":"int[][]","cases":[{"args":[1],"expected":"[[1]]","label":"n=1"},{"args":[2],"expected":"[[1],[1,1]]","label":"n=2"},{"args":[5],"expected":"[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]","label":"n=5"},{"args":[10],"expected":"[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1]]","label":"n=10"}]}
```
- [ ] I solved it

:::hint
Row `r` has `r + 1` values. `row[j] = prev[j - 1] + prev[j]` for the middle entries.
:::

:::solution
Each row is built from the previous one: the simplest kind of DP, where the "table" is the triangle itself. **Time** $O(n^2)$, which is also the output size.

:::code
```python
def generate(n):
    rows = [[1]]
    for r in range(1, n):
        prev = rows[-1]
        rows.append([1] + [prev[j - 1] + prev[j] for j in range(1, r)] + [1])
    return rows[:n]
```
```c
#include <stdlib.h>

int** generate(int n, int* returnSize, int** returnColumnSizes) {
    int** rows = malloc(n * sizeof(int*));
    *returnColumnSizes = malloc(n * sizeof(int));
    for (int r = 0; r < n; r++) {
        rows[r] = malloc((r + 1) * sizeof(int));
        (*returnColumnSizes)[r] = r + 1;
        rows[r][0] = rows[r][r] = 1;
        for (int j = 1; j < r; j++) rows[r][j] = rows[r - 1][j - 1] + rows[r - 1][j];
    }
    *returnSize = n;
    return rows;
}
```
```cpp
#include <vector>
using namespace std;

vector<vector<int>> generate(int n) {
    vector<vector<int>> rows;
    for (int r = 0; r < n; r++) {
        vector<int> row(r + 1, 1);
        for (int j = 1; j < r; j++) row[j] = rows[r - 1][j - 1] + rows[r - 1][j];
        rows.push_back(row);
    }
    return rows;
}
```
```java
import java.util.*;

class Solution {
    static List<List<Integer>> generate(int n) {
        List<List<Integer>> rows = new ArrayList<>();
        for (int r = 0; r < n; r++) {
            List<Integer> row = new ArrayList<>();
            for (int j = 0; j <= r; j++)
                row.add(j == 0 || j == r ? 1 : rows.get(r - 1).get(j - 1) + rows.get(r - 1).get(j));
            rows.add(row);
        }
        return rows;
    }
}
```
```javascript
function generate(n) {
  const rows = [];
  for (let r = 0; r < n; r++) {
    const row = new Array(r + 1).fill(1);
    for (let j = 1; j < r; j++) row[j] = rows[r - 1][j - 1] + rows[r - 1][j];
    rows.push(row);
  }
  return rows;
}
```
:::

The C version updates a single row in place from **right to left**, so `row[j - 1]` still holds the previous row's value: the same trick as the 0/1 knapsack's downward loop.
:::
:::

:::easy Counting Bits
*Like LeetCode 338.*

For every `i` from 0 to `n`, count the number of `1` bits in its binary representation. Return the list. Aim for $O(n)$ overall.

**Example:** `n = 5` → `[0, 1, 1, 2, 1, 2]`

```playground Counting Bits
def count_bits(n):
    # Write your solution here
    pass

# ---- tests ----
tests = [(0, [0]), (2, [0, 1, 1]), (5, [0, 1, 1, 2, 1, 2])]
for n, want in tests:
    got = count_bits(n)
    print("✅" if got == want else "❌", f"count_bits({n}) = {got}, expected {want}")
got = count_bits(100_000)
print("✅" if got is not None and all(got[i] == bin(i).count("1") for i in range(0, 100_001, 997)) else "❌", "n = 100,000 spot checks")
```



```judge
{"py":"count_bits","params":[["n","int"]],"returns":"int[]","cases":[{"args":[0],"expected":"[0]","label":"n=0"},{"args":[2],"expected":"[0,1,1]","label":"n=2"},{"args":[5],"expected":"[0,1,1,2,1,2]","label":"n=5"},{"args":[64],"expected":"[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4,1,2,2,3,2,3,3,4,2,3,3,4,3,4,4,5,1,2,2,3,2,3,3,4,2,3,3,4,3,4,4,5,2,3,3,4,3,4,4,5,3,4,4,5,4,5,5,6,1]","label":"n=64"}]}
```
- [ ] I solved it

:::hint
`i >> 1` (i divided by 2) has the same bits as `i`, except the lowest one, which is `i & 1`. And `i >> 1` is smaller than `i`, so its answer is already known.
:::

:::solution
`bits[i] = bits[i >> 1] + (i & 1)`: each answer comes from a smaller, already-computed one. **Time** $O(n)$, **space** $O(n)$ for the output.

:::code
```python
def count_bits(n):
    bits = [0] * (n + 1)
    for i in range(1, n + 1):
        bits[i] = bits[i >> 1] + (i & 1)
    return bits
```
```c
#include <stdlib.h>

int* count_bits(int n, int* returnSize) {
    int* bits = malloc((n + 1) * sizeof(int));
    bits[0] = 0;
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
    *returnSize = n + 1;
    return bits;
}
```
```cpp
#include <vector>
using namespace std;

vector<int> countBits(int n) {
    vector<int> bits(n + 1, 0);
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
    return bits;
}
```
```java
class Solution {
    static int[] countBits(int n) {
        int[] bits = new int[n + 1];
        for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
        return bits;
    }
}
```
```javascript
function countBits(n) {
  const bits = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
  return bits;
}
```
:::
:::
:::

:::medium Decode Ways
*Like LeetCode 91.*

Letters are encoded as numbers: `A = 1`, `B = 2`, …, `Z = 26`. Given a string of digits, count the ways to decode it. `"0"` alone isn't a letter, and `"06"` isn't either.

**Example:** `"226"` → `3` (`2 2 6`, `22 6`, `2 26`)

```playground Decode Ways
def num_decodings(s):
    # Write your solution here
    pass

# ---- tests ----
tests = [("12", 2), ("226", 3), ("06", 0), ("10", 1), ("2101", 1), ("11106", 2), ("1" * 40, 165580141), ("30", 0)]
for s, want in tests:
    got = num_decodings(s)
    print("✅" if got == want else "❌", f"num_decodings({s!r}) = {got}, expected {want}")
```



```judge
{"py":"num_decodings","params":[["s","string"]],"returns":"long","cases":[{"args":["12"],"expected":"2","label":"s=\"12\""},{"args":["226"],"expected":"3","label":"s=\"226\""},{"args":["06"],"expected":"0","label":"s=\"06\""},{"args":["10"],"expected":"1","label":"s=\"10\""},{"args":["2101"],"expected":"1","label":"s=\"2101\""},{"args":["11106"],"expected":"2","label":"s=\"11106\""},{"args":["1111111111111111111111111111111111111111"],"expected":"165580141","label":"s=\"1111111111111111111111111111111111111111\""},{"args":["30"],"expected":"0","label":"s=\"30\""}]}
```
- [ ] I solved it

:::hint
`ways[i]` = the number of decodings of the first `i` digits. The last letter used either one digit (valid if it isn't `0`) or two digits (valid if they form 10–26). Add the corresponding counts.
:::

:::solution
Like climbing stairs with conditions: a one-digit step is allowed when the digit isn't `0`, and a two-digit step when the pair is between 10 and 26. Only the last two states matter. **Time** $O(n)$, **space** $O(1)$. Counts grow like Fibonacci numbers, so use 64-bit integers.

:::code
```python
def num_decodings(s):
    prev2, prev1 = 1, 1                   # ways[i-2], ways[i-1]; ways[0] = 1 (empty prefix)
    for i in range(1, len(s) + 1):
        cur = 0
        if s[i - 1] != "0":
            cur += prev1                  # last letter uses one digit
        if i >= 2 and 10 <= int(s[i - 2:i]) <= 26:
            cur += prev2                  # last letter uses two digits
        prev2, prev1 = prev1, cur
    return prev1 if s else 0
```
```c
#include <string.h>

long long num_decodings(const char *s) {
    int n = (int)strlen(s);
    if (n == 0) return 0;
    long long prev2 = 1, prev1 = 1;
    for (int i = 1; i <= n; i++) {
        long long cur = 0;
        if (s[i - 1] != '0') cur += prev1;
        if (i >= 2) {
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (two >= 10 && two <= 26) cur += prev2;
        }
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
```
```cpp
#include <string>
using namespace std;

long long numDecodings(const string& s) {
    if (s.empty()) return 0;
    long long prev2 = 1, prev1 = 1;
    for (size_t i = 1; i <= s.size(); i++) {
        long long cur = 0;
        if (s[i - 1] != '0') cur += prev1;
        if (i >= 2) {
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (two >= 10 && two <= 26) cur += prev2;
        }
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
```
```java
class Solution {
    static long numDecodings(String s) {
        if (s.isEmpty()) return 0;
        long prev2 = 1, prev1 = 1;
        for (int i = 1; i <= s.length(); i++) {
            long cur = 0;
            if (s.charAt(i - 1) != '0') cur += prev1;
            if (i >= 2) {
                int two = Integer.parseInt(s.substring(i - 2, i));
                if (two >= 10 && two <= 26) cur += prev2;
            }
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}
```
```javascript
function numDecodings(s) {
  if (!s.length) return 0;
  let prev2 = 1, prev1 = 1;
  for (let i = 1; i <= s.length; i++) {
    let cur = 0;
    if (s[i - 1] !== "0") cur += prev1;
    if (i >= 2) {
      const two = Number(s.slice(i - 2, i));
      if (two >= 10 && two <= 26) cur += prev2;
    }
    [prev2, prev1] = [prev1, cur];
  }
  return prev1;
}
```
:::
:::
:::

:::medium Word Break
*Like LeetCode 139.*

Can string `s` be split into a sequence of one or more words from the dictionary? Words can be reused.

**Example:** `s = "applepenapple"`, dictionary `["apple", "pen"]` → `True`

```playground Word Break
def word_break(s, words):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ("leetcode", ["leet", "code"], True),
    ("applepenapple", ["apple", "pen"], True),
    ("catsandog", ["cats", "dog", "sand", "and", "cat"], False),
    ("", ["a"], True),
    ("a" * 150 + "b", ["a", "aa", "aaa", "aaaa", "aaaaa"], False),
]
for s, words, want in tests:
    got = word_break(s, list(words))
    label = s if len(s) < 30 else f"<{len(s)} chars>"
    print("✅" if got == want else "❌", f"word_break({label!r}) = {got}, expected {want}")
```



```judge
{"py":"word_break","params":[["s","string"],["words","string[]",{"java":"List<String>"}]],"returns":"bool","cases":[{"args":["leetcode",["leet","code"]],"expected":"true","label":"s=\"leetcode\", words=[\"leet\",\"code\"]"},{"args":["applepenapple",["apple","pen"]],"expected":"true","label":"s=\"applepenapple\", words=[\"apple\",\"pen\"]"},{"args":["catsandog",["cats","dog","sand","and","cat"]],"expected":"false","label":"s=\"catsandog\", words=[\"cats\",\"dog\",\"sand\",\"and\",\"cat\"]"},{"args":["",["a"]],"expected":"true","label":"s=\"\", words=[\"a\"]"},{"args":["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab",["a","aa","aaa","aaaa","aaaaa"]],"expected":"false","label":"s=\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa…, words=[\"a\",\"aa\",\"aaa\",\"aaaa\",\"aaaaa\"]"}]}
```
- [ ] I solved it

:::hint
`ok[i]` = can the first `i` characters be split into words? `ok[i]` is true if some word ends exactly at `i` and `ok` was true where that word starts. The last test is designed to make plain recursion without memoization explode.
:::

:::solution
For each end position `i`, try every word length `L` from the dictionary: if `s[i-L:i]` is a word and `ok[i-L]` is true, then `ok[i]` is true. **Time** $O(n \cdot k \cdot L)$ for $k$ distinct word lengths, **space** $O(n)$. Checking only the lengths that actually occur in the dictionary keeps it fast.

:::code
```python
def word_break(s, words):
    word_set = set(words)
    lengths = {len(w) for w in words}
    ok = [True] + [False] * len(s)              # ok[0]: the empty prefix
    for i in range(1, len(s) + 1):
        ok[i] = any(L <= i and ok[i - L] and s[i - L:i] in word_set for L in lengths)
    return ok[len(s)]
```
```c
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

bool word_break(char* s, char** words, int k) {
    int n = (int)strlen(s);
    bool *ok = calloc(n + 1, sizeof(bool));
    ok[0] = true;
    for (int i = 1; i <= n; i++)
        for (int w = 0; w < k && !ok[i]; w++) {
            int L = (int)strlen(words[w]);
            if (L <= i && ok[i - L] && strncmp(s + i - L, words[w], L) == 0) ok[i] = true;
        }
    bool result = ok[n];
    free(ok);
    return result;
}
```
```cpp
#include <set>
#include <string>
#include <unordered_set>
#include <vector>
using namespace std;

bool wordBreak(const string& s, const vector<string>& words) {
    unordered_set<string> wordSet(words.begin(), words.end());
    set<size_t> lengths;
    for (auto& w : words) lengths.insert(w.size());
    vector<bool> ok(s.size() + 1, false);
    ok[0] = true;
    for (size_t i = 1; i <= s.size(); i++)
        for (size_t L : lengths)
            if (L <= i && ok[i - L] && wordSet.count(s.substr(i - L, L))) { ok[i] = true; break; }
    return ok[s.size()];
}
```
```java
import java.util.*;

class Solution {
    static boolean wordBreak(String s, List<String> words) {
        Set<String> wordSet = new HashSet<>(words);
        Set<Integer> lengths = new TreeSet<>();
        for (String w : words) lengths.add(w.length());
        boolean[] ok = new boolean[s.length() + 1];
        ok[0] = true;
        for (int i = 1; i <= s.length(); i++)
            for (int L : lengths)
                if (L <= i && ok[i - L] && wordSet.contains(s.substring(i - L, i))) { ok[i] = true; break; }
        return ok[s.length()];
    }
}
```
```javascript
function wordBreak(s, words) {
  const wordSet = new Set(words);
  const lengths = [...new Set(words.map((w) => w.length))];
  const ok = new Array(s.length + 1).fill(false);
  ok[0] = true;
  for (let i = 1; i <= s.length; i++)
    ok[i] = lengths.some((L) => L <= i && ok[i - L] && wordSet.has(s.slice(i - L, i)));
  return ok[s.length];
}
```
:::
:::
:::

:::medium Maximum Product Subarray
*Like LeetCode 152.*

Find the contiguous subarray with the largest **product**, and return the product.

**Example:** `[2, 3, -2, 4]` → `6` (`[2, 3]`); `[-2, 3, -4]` → `24` (the whole array)

```playground Maximum Product Subarray
def max_product(nums):
    # Write your solution here
    pass

# ---- tests ----
tests = [([2, 3, -2, 4], 6), ([-2, 0, -1], 0), ([-2, 3, -4], 24), ([-2], -2), ([0, 2], 2), ([-1, -2, -3, 0, 4, -5, -6], 120)]
for nums, want in tests:
    got = max_product(list(nums))
    print("✅" if got == want else "❌", f"max_product({nums}) = {got}, expected {want}")
```



```judge
{"py":"max_product","params":[["nums","int[]"]],"returns":"long","cases":[{"args":[[2,3,-2,4]],"expected":"6","label":"nums=[2,3,-2,4]"},{"args":[[-2,0,-1]],"expected":"0","label":"nums=[-2,0,-1]"},{"args":[[-2,3,-4]],"expected":"24","label":"nums=[-2,3,-4]"},{"args":[[-2]],"expected":"-2","label":"nums=[-2]"},{"args":[[0,2]],"expected":"2","label":"nums=[0,2]"},{"args":[[-1,-2,-3,0,4,-5,-6]],"expected":"120","label":"nums=[-1,-2,-3,0,4,-5,-6]"}]}
```
- [ ] I solved it

:::hint
Like Kadane's algorithm, but a negative number can turn the **smallest** product into the largest. So track both the maximum and the minimum product of a subarray ending at the current position.
:::

:::solution
State: the largest and smallest products of a subarray **ending here**. For a new `x`, the candidates are `x`, `x × previous max` and `x × previous min`; take the max and min of those three. **Time** $O(n)$, **space** $O(1)$. (Use 64-bit types in C/C++/Java if products can exceed 32 bits.)

:::code
```python
def max_product(nums):
    best = hi = lo = nums[0]
    for x in nums[1:]:
        candidates = (x, hi * x, lo * x)
        hi, lo = max(candidates), min(candidates)
        best = max(best, hi)
    return best
```
```c
long long max_product(const int *nums, int n) {
    long long best = nums[0], hi = nums[0], lo = nums[0];
    for (int i = 1; i < n; i++) {
        long long x = nums[i], a = hi * x, b = lo * x;
        hi = x; if (a > hi) hi = a; if (b > hi) hi = b;
        lo = x; if (a < lo) lo = a; if (b < lo) lo = b;
        if (hi > best) best = hi;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

long long maxProduct(const vector<int>& nums) {
    long long best = nums[0], hi = nums[0], lo = nums[0];
    for (size_t i = 1; i < nums.size(); i++) {
        long long x = nums[i], a = hi * x, b = lo * x;
        hi = max({x, a, b});
        lo = min({x, a, b});
        best = max(best, hi);
    }
    return best;
}
```
```java
class Solution {
    static long maxProduct(int[] nums) {
        long best = nums[0], hi = nums[0], lo = nums[0];
        for (int i = 1; i < nums.length; i++) {
            long x = nums[i], a = hi * x, b = lo * x;
            hi = Math.max(x, Math.max(a, b));
            lo = Math.min(x, Math.min(a, b));
            best = Math.max(best, hi);
        }
        return best;
    }
}
```
```javascript
function maxProduct(nums) {
  let best = nums[0], hi = nums[0], lo = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i], a = hi * x, b = lo * x;
    hi = Math.max(x, a, b);
    lo = Math.min(x, a, b);
    best = Math.max(best, hi);
  }
  return best;
}
```
:::
:::
:::

:::hard Edit Distance
*Like LeetCode 72.*

Return the minimum number of single-character **insertions, deletions or replacements** needed to turn `word1` into `word2`.

**Example:** `"horse"` → `"ros"` takes `3` (replace h→r, delete r, delete e)

```playground Edit Distance
def min_distance(word1, word2):
    # Write your solution here
    pass

# ---- tests ----
tests = [("horse", "ros", 3), ("intention", "execution", 5), ("", "abc", 3), ("abc", "", 3), ("same", "same", 0), ("kitten", "sitting", 3)]
for a, b, want in tests:
    got = min_distance(a, b)
    print("✅" if got == want else "❌", f"min_distance({a!r}, {b!r}) = {got}, expected {want}")
long_a, long_b = "ab" * 500, "ba" * 500
got = min_distance(long_a, long_b)
print("✅" if got == 2 else "❌", f"1000-character strings: {got}, expected 2")
```



```judge
{"py":"min_distance","params":[["word1","string"],["word2","string"]],"returns":"int","cases":[{"args":["horse","ros"],"expected":"3","label":"word1=\"horse\", word2=\"ros\""},{"args":["intention","execution"],"expected":"5","label":"word1=\"intention\", word2=\"execution\""},{"args":["","abc"],"expected":"3","label":"word1=\"\", word2=\"abc\""},{"args":["abc",""],"expected":"3","label":"word1=\"abc\", word2=\"\""},{"args":["same","same"],"expected":"0","label":"word1=\"same\", word2=\"same\""},{"args":["kitten","sitting"],"expected":"3","label":"word1=\"kitten\", word2=\"sitting\""},{"args":["abababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababab","babababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababababa"],"expected":"2","label":"word1=\"ababababababababababababababababababababababab…, word2=\"bababababababababababababababababababababababa…"}]}
```
- [ ] I solved it

:::hint
`D[i][j]` = the distance between the first `i` characters of `word1` and the first `j` of `word2`. If the last characters match, `D[i][j] = D[i-1][j-1]`. Otherwise it's 1 + the minimum of replace (`D[i-1][j-1]`), delete (`D[i-1][j]`) and insert (`D[i][j-1]`). Base cases: turning a prefix into the empty string takes that many deletions.
:::

:::solution
Fill the table row by row; each cell takes the cheapest of the three operations, or the free diagonal move on a match. **Time** $O(m \cdot n)$. Keeping only the previous row gives **space** $O(n)$, as below.

:::code
```python
def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    prev = list(range(n + 1))                  # row 0: insert j characters
    for i in range(1, m + 1):
        cur = [i] + [0] * n                    # column 0: delete i characters
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j - 1], prev[j], cur[j - 1])   # replace, delete, insert
        prev = cur
    return prev[n]
```
```c
#include <stdlib.h>
#include <string.h>

int min_distance(const char *a, const char *b) {
    int m = (int)strlen(a), n = (int)strlen(b);
    int *prev = malloc((n + 1) * sizeof(int)), *cur = malloc((n + 1) * sizeof(int));
    for (int j = 0; j <= n; j++) prev[j] = j;
    for (int i = 1; i <= m; i++) {
        cur[0] = i;
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) cur[j] = prev[j - 1];
            else {
                int best = prev[j - 1];
                if (prev[j] < best) best = prev[j];
                if (cur[j - 1] < best) best = cur[j - 1];
                cur[j] = best + 1;
            }
        }
        int *t = prev; prev = cur; cur = t;
    }
    int result = prev[n];
    free(prev); free(cur);
    return result;
}
```
```cpp
#include <algorithm>
#include <string>
#include <vector>
using namespace std;

int minDistance(const string& a, const string& b) {
    int m = a.size(), n = b.size();
    vector<int> prev(n + 1), cur(n + 1);
    for (int j = 0; j <= n; j++) prev[j] = j;
    for (int i = 1; i <= m; i++) {
        cur[0] = i;
        for (int j = 1; j <= n; j++)
            cur[j] = a[i - 1] == b[j - 1] ? prev[j - 1] : 1 + min({prev[j - 1], prev[j], cur[j - 1]});
        swap(prev, cur);
    }
    return prev[n];
}
```
```java
class Solution {
    static int minDistance(String a, String b) {
        int m = a.length(), n = b.length();
        int[] prev = new int[n + 1], cur = new int[n + 1];
        for (int j = 0; j <= n; j++) prev[j] = j;
        for (int i = 1; i <= m; i++) {
            cur[0] = i;
            for (int j = 1; j <= n; j++)
                cur[j] = a.charAt(i - 1) == b.charAt(j - 1) ? prev[j - 1]
                        : 1 + Math.min(prev[j - 1], Math.min(prev[j], cur[j - 1]));
            int[] t = prev; prev = cur; cur = t;
        }
        return prev[n];
    }
}
```
```javascript
function minDistance(a, b) {
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++)
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[n];
}
```
:::
:::
:::

:::hard Regular Expression Matching
*Like LeetCode 10.*

Implement matching of a string `s` against a pattern `p` where `.` matches any single character and `*` means **zero or more** of the preceding element. The match must cover the **entire** string.

**Examples:** `("aa", "a")` → `False`; `("aa", "a*")` → `True`; `("ab", ".*")` → `True`; `("aab", "c*a*b")` → `True`

```playground Regular Expression Matching
def is_match(s, p):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ("aa", "a", False), ("aa", "a*", True), ("ab", ".*", True), ("aab", "c*a*b", True),
    ("mississippi", "mis*is*p*.", False), ("mississippi", "mis*is*ip*.", True),
    ("", "a*b*", True), ("ab", ".*c", False), ("aaa", "ab*a*c*a", True),
    ("a" * 30 + "b", "a*" * 15 + "c", False),
]
for s, p, want in tests:
    got = is_match(s, p)
    print("✅" if got == want else "❌", f"is_match({s!r}, {p!r}) = {got}, expected {want}")
```



```judge
{"py":"is_match","params":[["s","string"],["p","string"]],"returns":"bool","cases":[{"args":["aa","a"],"expected":"false","label":"s=\"aa\", p=\"a\""},{"args":["aa","a*"],"expected":"true","label":"s=\"aa\", p=\"a*\""},{"args":["ab",".*"],"expected":"true","label":"s=\"ab\", p=\".*\""},{"args":["aab","c*a*b"],"expected":"true","label":"s=\"aab\", p=\"c*a*b\""},{"args":["mississippi","mis*is*p*."],"expected":"false","label":"s=\"mississippi\", p=\"mis*is*p*.\""},{"args":["mississippi","mis*is*ip*."],"expected":"true","label":"s=\"mississippi\", p=\"mis*is*ip*.\""},{"args":["","a*b*"],"expected":"true","label":"s=\"\", p=\"a*b*\""},{"args":["ab",".*c"],"expected":"false","label":"s=\"ab\", p=\".*c\""},{"args":["aaa","ab*a*c*a"],"expected":"true","label":"s=\"aaa\", p=\"ab*a*c*a\""},{"args":["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaab","a*a*a*a*a*a*a*a*a*a*a*a*a*a*a*c"],"expected":"false","label":"s=\"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaab\", p=\"a*a*a*a*a*a*a*a*a*a*a*a*a*a*a*c\""}]}
```
- [ ] I solved it

:::hint
`M[i][j]` = does `s[i:]` match `p[j:]`? Let `first` = whether `s[i]` matches `p[j]` (equal, or `p[j]` is `.`). If `p[j + 1]` is `*`: either skip `x*` entirely (`M[i][j + 2]`), or, if `first`, consume one character and stay on the same pattern (`M[i + 1][j]`). Otherwise: `first and M[i + 1][j + 1]`. The last test makes unmemoized recursion take forever.
:::

:::solution
Fill the table from the ends of both strings backwards. The base case `M[len(s)][len(p)]` is true (empty matches empty); an empty remaining string can still match a pattern like `a*b*`. **Time** $O(m \cdot n)$, **space** $O(m \cdot n)$. Without the table, the two choices at each `*` branch exponentially.

:::code
```python
def is_match(s, p):
    m, n = len(s), len(p)
    M = [[False] * (n + 1) for _ in range(m + 1)]
    M[m][n] = True
    for i in range(m, -1, -1):
        for j in range(n - 1, -1, -1):
            first = i < m and p[j] in (s[i], ".")
            if j + 1 < n and p[j + 1] == "*":
                M[i][j] = M[i][j + 2] or (first and M[i + 1][j])
            else:
                M[i][j] = first and M[i + 1][j + 1]
    return M[0][0]
```
```c
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

bool is_match(const char *s, const char *p) {
    int m = (int)strlen(s), n = (int)strlen(p);
    bool *M = calloc((m + 1) * (n + 1), sizeof(bool));      /* M[i * (n + 1) + j] */
    #define AT(i, j) M[(i) * (n + 1) + (j)]
    AT(m, n) = true;
    for (int i = m; i >= 0; i--)
        for (int j = n - 1; j >= 0; j--) {
            bool first = i < m && (p[j] == s[i] || p[j] == '.');
            if (j + 1 < n && p[j + 1] == '*') AT(i, j) = AT(i, j + 2) || (first && AT(i + 1, j));
            else AT(i, j) = first && AT(i + 1, j + 1);
        }
    bool result = AT(0, 0);
    #undef AT
    free(M);
    return result;
}
```
```cpp
#include <string>
#include <vector>
using namespace std;

bool isMatch(const string& s, const string& p) {
    int m = s.size(), n = p.size();
    vector<vector<bool>> M(m + 1, vector<bool>(n + 1, false));
    M[m][n] = true;
    for (int i = m; i >= 0; i--)
        for (int j = n - 1; j >= 0; j--) {
            bool first = i < m && (p[j] == s[i] || p[j] == '.');
            if (j + 1 < n && p[j + 1] == '*') M[i][j] = M[i][j + 2] || (first && M[i + 1][j]);
            else M[i][j] = first && M[i + 1][j + 1];
        }
    return M[0][0];
}
```
```java
class Solution {
    static boolean isMatch(String s, String p) {
        int m = s.length(), n = p.length();
        boolean[][] M = new boolean[m + 1][n + 1];
        M[m][n] = true;
        for (int i = m; i >= 0; i--)
            for (int j = n - 1; j >= 0; j--) {
                boolean first = i < m && (p.charAt(j) == s.charAt(i) || p.charAt(j) == '.');
                if (j + 1 < n && p.charAt(j + 1) == '*') M[i][j] = M[i][j + 2] || (first && M[i + 1][j]);
                else M[i][j] = first && M[i + 1][j + 1];
            }
        return M[0][0];
    }
}
```
```javascript
function isMatch(s, p) {
  const m = s.length, n = p.length;
  const M = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(false));
  M[m][n] = true;
  for (let i = m; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--) {
      const first = i < m && (p[j] === s[i] || p[j] === ".");
      if (j + 1 < n && p[j + 1] === "*") M[i][j] = M[i][j + 2] || (first && M[i + 1][j]);
      else M[i][j] = first && M[i + 1][j + 1];
    }
  return M[0][0];
}
```
:::
:::
:::
