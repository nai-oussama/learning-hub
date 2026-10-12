---
title: Problem Set: Recursion
minutes: 90
---

Solve each of these recursively. For every problem, identify the **base case** and how each call **shrinks** the problem before you write code. Draw the recursion tree for small inputs.

:::easy Fibonacci Number
*Like LeetCode 509, with bigger inputs.*

Return the `n`th Fibonacci number, where `F(0) = 0`, `F(1) = 1` and `F(n) = F(n-1) + F(n-2)`. Inputs go up to `n = 90`, so the naive version is far too slow.

```playground Fibonacci Number
def fib(n):
    # Write your solution here
    pass

# ---- tests ----
tests = [(0, 0), (1, 1), (2, 1), (10, 55), (30, 832040), (90, 2880067194370816120)]
for n, want in tests:
    got = fib(n)
    print("✅" if got == want else "❌", f"fib({n}) = {got}, expected {want}")
```



```judge
{"py":"fib","params":[["n","int"]],"returns":"long","cases":[{"args":[0],"expected":"0","label":"n=0"},{"args":[1],"expected":"1","label":"n=1"},{"args":[2],"expected":"1","label":"n=2"},{"args":[10],"expected":"55","label":"n=10"},{"args":[30],"expected":"832040","label":"n=30"},{"args":[90],"expected":"2880067194370816120","label":"n=90"}]}
```
- [ ] I solved it

:::hint
Cache each result the first time you compute it (memoization), or build up from `F(0)` and `F(1)` with a loop that keeps only the last two values.
:::

:::solution
With memoization, each value is computed once: **time** $O(n)$, **space** $O(n)$. The loop version below keeps only the last two values: **time** $O(n)$, **space** $O(1)$. Use a 64-bit integer; `F(90)` doesn't fit in 32 bits.

:::code
```python
def fib(n):
    a, b = 0, 1            # F(0), F(1)
    for _ in range(n):
        a, b = b, a + b
    return a
```
```c
long long fib(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        long long next = a + b;
        a = b;
        b = next;
    }
    return a;
}
```
```cpp
long long fib(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        long long next = a + b;
        a = b;
        b = next;
    }
    return a;
}
```
```java
class Solution {
    static long fib(int n) {
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) {
            long next = a + b;
            a = b;
            b = next;
        }
        return a;
    }
}
```
```javascript
function fib(n) {
  let a = 0n, b = 1n;          // BigInt keeps F(90) exact
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}
```
:::
:::
:::

:::easy Valid Palindrome
*Like LeetCode 125.*

A phrase is a palindrome if, after lowercasing it and removing everything that isn't a letter or digit, it reads the same forwards and backwards. Return whether `s` is one. Solve it recursively with two indexes.

**Example:** `"A man, a plan, a canal: Panama"` → `True`

```playground Valid Palindrome
def is_palindrome(s):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ("A man, a plan, a canal: Panama", True),
    ("race a car", False),
    (" ", True),
    ("0P", False),
    ("Was it a car or a cat I saw?", True),
]
for s, want in tests:
    got = is_palindrome(s)
    print("✅" if got == want else "❌", f"is_palindrome({s!r}) = {got}, expected {want}")
```



```judge
{"py":"is_palindrome","params":[["s","string"]],"returns":"bool","cases":[{"args":["A man, a plan, a canal: Panama"],"expected":"true","label":"s=\"A man, a plan, a canal: Panama\""},{"args":["race a car"],"expected":"false","label":"s=\"race a car\""},{"args":[" "],"expected":"true","label":"s=\" \""},{"args":["0P"],"expected":"false","label":"s=\"0P\""},{"args":["Was it a car or a cat I saw?"],"expected":"true","label":"s=\"Was it a car or a cat I saw?\""}]}
```
- [ ] I solved it

:::hint
Write a helper `check(lo, hi)`. If `s[lo]` isn't alphanumeric, skip it by calling `check(lo + 1, hi)`; same for `s[hi]`. Otherwise compare the two characters (ignoring case) and move both inward.
:::

:::solution
Two indexes move inward, skipping non-alphanumeric characters. Each call advances at least one index, so there are at most $n$ calls: **time** $O(n)$, **space** $O(n)$ for the call stack. (A `while` loop does the same in $O(1)$ space; for very long strings, prefer it.)

:::code
```python
def is_palindrome(s):
    def check(lo, hi):
        if lo >= hi:
            return True
        if not s[lo].isalnum():
            return check(lo + 1, hi)
        if not s[hi].isalnum():
            return check(lo, hi - 1)
        return s[lo].lower() == s[hi].lower() and check(lo + 1, hi - 1)
    return check(0, len(s) - 1)
```
```c
#include <ctype.h>
#include <stdbool.h>
#include <string.h>

static bool check(const char *s, int lo, int hi) {
    if (lo >= hi) return true;
    if (!isalnum((unsigned char)s[lo])) return check(s, lo + 1, hi);
    if (!isalnum((unsigned char)s[hi])) return check(s, lo, hi - 1);
    return tolower((unsigned char)s[lo]) == tolower((unsigned char)s[hi]) && check(s, lo + 1, hi - 1);
}

bool is_palindrome(const char *s) { return check(s, 0, (int)strlen(s) - 1); }
```
```cpp
#include <cctype>
#include <string>
using namespace std;

bool check(const string& s, int lo, int hi) {
    if (lo >= hi) return true;
    if (!isalnum((unsigned char)s[lo])) return check(s, lo + 1, hi);
    if (!isalnum((unsigned char)s[hi])) return check(s, lo, hi - 1);
    return tolower((unsigned char)s[lo]) == tolower((unsigned char)s[hi]) && check(s, lo + 1, hi - 1);
}

bool isPalindrome(const string& s) { return check(s, 0, (int)s.size() - 1); }
```
```java
class Solution {
    static boolean isPalindrome(String s) { return check(s, 0, s.length() - 1); }

    static boolean check(String s, int lo, int hi) {
        if (lo >= hi) return true;
        if (!Character.isLetterOrDigit(s.charAt(lo))) return check(s, lo + 1, hi);
        if (!Character.isLetterOrDigit(s.charAt(hi))) return check(s, lo, hi - 1);
        return Character.toLowerCase(s.charAt(lo)) == Character.toLowerCase(s.charAt(hi))
            && check(s, lo + 1, hi - 1);
    }
}
```
```javascript
function isPalindrome(s) {
  const ok = (c) => /[a-z0-9]/i.test(c);
  function check(lo, hi) {
    if (lo >= hi) return true;
    if (!ok(s[lo])) return check(lo + 1, hi);
    if (!ok(s[hi])) return check(lo, hi - 1);
    return s[lo].toLowerCase() === s[hi].toLowerCase() && check(lo + 1, hi - 1);
  }
  return check(0, s.length - 1);
}
```
:::
:::
:::

:::medium Subsets
*Like LeetCode 78.*

Given a list of **distinct** integers, return all possible subsets (the power set), in any order.

**Example:** `[1, 2, 3]` → `[[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]`

```playground Subsets
def subsets(nums):
    # Write your solution here
    pass

# ---- tests ----
def normalize(result):
    return sorted(sorted(s) for s in result) if result is not None else None
tests = [
    ([1, 2, 3], [[], [1], [2], [3], [1, 2], [1, 3], [2, 3], [1, 2, 3]]),
    ([0], [[], [0]]),
    ([], [[]]),
    ([5, 1], [[], [1], [5], [1, 5]]),
]
for nums, want in tests:
    got = subsets(list(nums))
    print("✅" if normalize(got) == normalize(want) else "❌", f"subsets({nums}) = {got}")
print("✅" if len(subsets(list(range(10)))) == 1024 else "❌", "10 elements give 1024 subsets")
```



```judge
{"py":"subsets","params":[["nums","int[]"]],"returns":"int[][]","compare":"nested","cases":[{"args":[[1,2,3]],"expected":"[[1,2,3],[1,2],[1,3],[1],[2,3],[2],[3],[]]","label":"nums=[1,2,3]"},{"args":[[0]],"expected":"[[0],[]]","label":"nums=[0]"},{"args":[[]],"expected":"[[]]","label":"nums=[]"},{"args":[[5,1]],"expected":"[[1,5],[1],[5],[]]","label":"nums=[5,1]"},{"args":[[0,1,2,3,4,5,6,7]],"expected":"[[0,1,2,3,4,5,6,7],[0,1,2,3,4,5,6],[0,1,2,3,4,5,7],[0,1,2,3,4,5],[0,1,2,3,4,6,7],[0,1,2,3,4,6],[0,1,2,3,4,7],[0,1,2,3,4],[0,1,2,3,5,6,7],[0,1,2,3,5,6],[0,1,2,3,5,7],[0,1,2,3,5],[0,1,2,3,6,7],[0,1,2,3,6],[0,1,2,3,7],[0,1,2,3],[0,1,2,4,5,6,7],[0,1,2,4,5,6],[0,1,2,4,5,7],[0,1,2,4,5],[0,1,2,4,6,7],[0,1,2,4,6],[0,1,2,4,7],[0,1,2,4],[0,1,2,5,6,7],[0,1,2,5,6],[0,1,2,5,7],[0,1,2,5],[0,1,2,6,7],[0,1,2,6],[0,1,2,7],[0,1,2],[0,1,3,4,5,6,7],[0,1,3,4,5,6],[0,1,3,4,5,7],[0,1,3,4,5],[0,1,3,4,6,7],[0,1,3,4,6],[0,1,3,4,7],[0,1,3,4],[0,1,3,5,6,7],[0,1,3,5,6],[0,1,3,5,7],[0,1,3,5],[0,1,3,6,7],[0,1,3,6],[0,1,3,7],[0,1,3],[0,1,4,5,6,7],[0,1,4,5,6],[0,1,4,5,7],[0,1,4,5],[0,1,4,6,7],[0,1,4,6],[0,1,4,7],[0,1,4],[0,1,5,6,7],[0,1,5,6],[0,1,5,7],[0,1,5],[0,1,6,7],[0,1,6],[0,1,7],[0,1],[0,2,3,4,5,6,7],[0,2,3,4,5,6],[0,2,3,4,5,7],[0,2,3,4,5],[0,2,3,4,6,7],[0,2,3,4,6],[0,2,3,4,7],[0,2,3,4],[0,2,3,5,6,7],[0,2,3,5,6],[0,2,3,5,7],[0,2,3,5],[0,2,3,6,7],[0,2,3,6],[0,2,3,7],[0,2,3],[0,2,4,5,6,7],[0,2,4,5,6],[0,2,4,5,7],[0,2,4,5],[0,2,4,6,7],[0,2,4,6],[0,2,4,7],[0,2,4],[0,2,5,6,7],[0,2,5,6],[0,2,5,7],[0,2,5],[0,2,6,7],[0,2,6],[0,2,7],[0,2],[0,3,4,5,6,7],[0,3,4,5,6],[0,3,4,5,7],[0,3,4,5],[0,3,4,6,7],[0,3,4,6],[0,3,4,7],[0,3,4],[0,3,5,6,7],[0,3,5,6],[0,3,5,7],[0,3,5],[0,3,6,7],[0,3,6],[0,3,7],[0,3],[0,4,5,6,7],[0,4,5,6],[0,4,5,7],[0,4,5],[0,4,6,7],[0,4,6],[0,4,7],[0,4],[0,5,6,7],[0,5,6],[0,5,7],[0,5],[0,6,7],[0,6],[0,7],[0],[1,2,3,4,5,6,7],[1,2,3,4,5,6],[1,2,3,4,5,7],[1,2,3,4,5],[1,2,3,4,6,7],[1,2,3,4,6],[1,2,3,4,7],[1,2,3,4],[1,2,3,5,6,7],[1,2,3,5,6],[1,2,3,5,7],[1,2,3,5],[1,2,3,6,7],[1,2,3,6],[1,2,3,7],[1,2,3],[1,2,4,5,6,7],[1,2,4,5,6],[1,2,4,5,7],[1,2,4,5],[1,2,4,6,7],[1,2,4,6],[1,2,4,7],[1,2,4],[1,2,5,6,7],[1,2,5,6],[1,2,5,7],[1,2,5],[1,2,6,7],[1,2,6],[1,2,7],[1,2],[1,3,4,5,6,7],[1,3,4,5,6],[1,3,4,5,7],[1,3,4,5],[1,3,4,6,7],[1,3,4,6],[1,3,4,7],[1,3,4],[1,3,5,6,7],[1,3,5,6],[1,3,5,7],[1,3,5],[1,3,6,7],[1,3,6],[1,3,7],[1,3],[1,4,5,6,7],[1,4,5,6],[1,4,5,7],[1,4,5],[1,4,6,7],[1,4,6],[1,4,7],[1,4],[1,5,6,7],[1,5,6],[1,5,7],[1,5],[1,6,7],[1,6],[1,7],[1],[2,3,4,5,6,7],[2,3,4,5,6],[2,3,4,5,7],[2,3,4,5],[2,3,4,6,7],[2,3,4,6],[2,3,4,7],[2,3,4],[2,3,5,6,7],[2,3,5,6],[2,3,5,7],[2,3,5],[2,3,6,7],[2,3,6],[2,3,7],[2,3],[2,4,5,6,7],[2,4,5,6],[2,4,5,7],[2,4,5],[2,4,6,7],[2,4,6],[2,4,7],[2,4],[2,5,6,7],[2,5,6],[2,5,7],[2,5],[2,6,7],[2,6],[2,7],[2],[3,4,5,6,7],[3,4,5,6],[3,4,5,7],[3,4,5],[3,4,6,7],[3,4,6],[3,4,7],[3,4],[3,5,6,7],[3,5,6],[3,5,7],[3,5],[3,6,7],[3,6],[3,7],[3],[4,5,6,7],[4,5,6],[4,5,7],[4,5],[4,6,7],[4,6],[4,7],[4],[5,6,7],[5,6],[5,7],[5],[6,7],[6],[7],[]]","label":"nums=[0,1,2,3,4,5,6,7]"}]}
```
- [ ] I solved it

:::hint
For each element there are exactly two choices: leave it out, or put it in. Recurse on index `i` with the subset built so far; when `i` reaches the end, record a copy of the subset.
:::

:::solution
At each index, branch twice: once without `nums[i]`, once with it. The recursion tree has $2^n$ leaves, one per subset, and copying each subset costs up to $O(n)$: **time** $O(n \cdot 2^n)$, which is optimal since the output itself is that big. The C version prints each subset instead of building a list of lists.

:::code
```python
def subsets(nums):
    result, current = [], []

    def go(i):
        if i == len(nums):
            result.append(current[:])     # record a copy
            return
        go(i + 1)                         # skip nums[i]
        current.append(nums[i])           # take nums[i]
        go(i + 1)
        current.pop()                     # undo, so the caller sees current unchanged

    go(0)
    return result
```
```c
#include <stdlib.h>
#include <string.h>

static void go(int* nums, int n, int i, int* current, int size, int** out, int* cols, int* count) {
    if (i == n) {
        out[*count] = malloc((size ? size : 1) * sizeof(int));
        memcpy(out[*count], current, size * sizeof(int));
        cols[(*count)++] = size;
        return;
    }
    go(nums, n, i + 1, current, size, out, cols, count);       /* skip nums[i] */
    current[size] = nums[i];                                     /* take nums[i] */
    go(nums, n, i + 1, current, size + 1, out, cols, count);
}

int** subsets(int* nums, int numsSize, int* returnSize, int** returnColumnSizes) {
    int total = 1 << numsSize;
    int** out = malloc(total * sizeof(int*));
    *returnColumnSizes = malloc(total * sizeof(int));
    int current[32];
    *returnSize = 0;
    go(nums, numsSize, 0, current, 0, out, *returnColumnSizes, returnSize);
    return out;
}
```
```cpp
#include <vector>
using namespace std;

void go(const vector<int>& nums, size_t i, vector<int>& current, vector<vector<int>>& result) {
    if (i == nums.size()) { result.push_back(current); return; }
    go(nums, i + 1, current, result);          // skip
    current.push_back(nums[i]);                // take
    go(nums, i + 1, current, result);
    current.pop_back();
}

vector<vector<int>> subsets(const vector<int>& nums) {
    vector<vector<int>> result;
    vector<int> current;
    go(nums, 0, current, result);
    return result;
}
```
```java
import java.util.*;

class Solution {
    static List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> result = new ArrayList<>();
        go(nums, 0, new ArrayList<>(), result);
        return result;
    }

    static void go(int[] nums, int i, List<Integer> current, List<List<Integer>> result) {
        if (i == nums.length) { result.add(new ArrayList<>(current)); return; }
        go(nums, i + 1, current, result);              // skip
        current.add(nums[i]);                          // take
        go(nums, i + 1, current, result);
        current.remove(current.size() - 1);
    }
}
```
```javascript
function subsets(nums) {
  const result = [], current = [];
  function go(i) {
    if (i === nums.length) { result.push([...current]); return; }
    go(i + 1);                 // skip
    current.push(nums[i]);     // take
    go(i + 1);
    current.pop();
  }
  go(0);
  return result;
}
```
:::
:::
:::

:::medium Generate Parentheses
*Like LeetCode 22.*

Given `n` pairs of parentheses, return every string of `n` opening and `n` closing parentheses that is **well-formed** (every `(` is matched by a later `)`), in any order.

**Example:** `n = 3` → `["((()))", "(()())", "(())()", "()(())", "()()()"]`

```playground Generate Parentheses
def generate_parentheses(n):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    (1, ["()"]),
    (2, ["(())", "()()"]),
    (3, ["((()))", "(()())", "(())()", "()(())", "()()()"]),
]
for n, want in tests:
    got = generate_parentheses(n)
    print("✅" if got is not None and sorted(got) == sorted(want) else "❌", f"generate_parentheses({n}) = {got}")
got = generate_parentheses(8)
print("✅" if got is not None and len(set(got)) == 1430 else "❌", "n = 8 gives 1430 distinct strings")
```



```judge
{"py":"generate_parentheses","name":"generateParenthesis","params":[["n","int"]],"returns":"string[]","compare":"unordered","cases":[{"args":[1],"expected":"[\"()\"]","label":"n=1"},{"args":[2],"expected":"[\"(())\",\"()()\"]","label":"n=2"},{"args":[3],"expected":"[\"((()))\",\"(()())\",\"(())()\",\"()(())\",\"()()()\"]","label":"n=3"},{"args":[5],"expected":"[\"((((()))))\",\"(((()())))\",\"(((())()))\",\"(((()))())\",\"(((())))()\",\"((()(())))\",\"((()()()))\",\"((()())())\",\"((()()))()\",\"((())(()))\",\"((())()())\",\"((())())()\",\"((()))(())\",\"((()))()()\",\"(()((())))\",\"(()(()()))\",\"(()(())())\",\"(()(()))()\",\"(()()(()))\",\"(()()()())\",\"(()()())()\",\"(()())(())\",\"(()())()()\",\"(())((()))\",\"(())(()())\",\"(())(())()\",\"(())()(())\",\"(())()()()\",\"()(((())))\",\"()((()()))\",\"()((())())\",\"()((()))()\",\"()(()(()))\",\"()(()()())\",\"()(()())()\",\"()(())(())\",\"()(())()()\",\"()()((()))\",\"()()(()())\",\"()()(())()\",\"()()()(())\",\"()()()()()\"]","label":"n=5"}]}
```
- [ ] I solved it

:::hint
Build the string one character at a time, tracking how many `(` and `)` you've used. You can add `(` while you've used fewer than `n`. You can add `)` only while there are more `(` than `)` so far.
:::

:::solution
Recurse with counts `open` and `close`. Only ever making valid moves means every complete string is well-formed, and no time is wasted on invalid ones. The number of results is the $n$th **Catalan number**, about $\frac{4^n}{n^{3/2}}$, and each takes $O(n)$ to build. The C version prints each string.

:::code
```python
def generate_parentheses(n):
    result = []

    def go(current, open_, close):
        if len(current) == 2 * n:
            result.append(current)
            return
        if open_ < n:
            go(current + "(", open_ + 1, close)
        if close < open_:
            go(current + ")", open_, close + 1)

    go("", 0, 0)
    return result
```
```c
#include <stdlib.h>
#include <string.h>

static void go(char* buf, int pos, int n, int open, int close, char*** out, int* count, int* cap) {
    if (pos == 2 * n) {
        if (*count == *cap) { *cap *= 2; *out = realloc(*out, *cap * sizeof(char*)); }
        buf[pos] = '\0';
        (*out)[(*count)++] = strdup(buf);
        return;
    }
    if (open < n) { buf[pos] = '('; go(buf, pos + 1, n, open + 1, close, out, count, cap); }
    if (close < open) { buf[pos] = ')'; go(buf, pos + 1, n, open, close + 1, out, count, cap); }
}

char** generate_parentheses(int n, int* returnSize) {
    int cap = 16;
    char** out = malloc(cap * sizeof(char*));
    char buf[64];
    *returnSize = 0;
    go(buf, 0, n, 0, 0, &out, returnSize, &cap);
    return out;
}
```
```cpp
#include <string>
#include <vector>
using namespace std;

void go(string& cur, int n, int open, int close, vector<string>& result) {
    if ((int)cur.size() == 2 * n) { result.push_back(cur); return; }
    if (open < n) { cur.push_back('('); go(cur, n, open + 1, close, result); cur.pop_back(); }
    if (close < open) { cur.push_back(')'); go(cur, n, open, close + 1, result); cur.pop_back(); }
}

vector<string> generateParenthesis(int n) {
    vector<string> result;
    string cur;
    go(cur, n, 0, 0, result);
    return result;
}
```
```java
import java.util.*;

class Solution {
    static List<String> generateParenthesis(int n) {
        List<String> result = new ArrayList<>();
        go(new StringBuilder(), n, 0, 0, result);
        return result;
    }

    static void go(StringBuilder cur, int n, int open, int close, List<String> result) {
        if (cur.length() == 2 * n) { result.add(cur.toString()); return; }
        if (open < n) { cur.append('('); go(cur, n, open + 1, close, result); cur.deleteCharAt(cur.length() - 1); }
        if (close < open) { cur.append(')'); go(cur, n, open, close + 1, result); cur.deleteCharAt(cur.length() - 1); }
    }
}
```
```javascript
function generateParenthesis(n) {
  const result = [];
  function go(cur, open, close) {
    if (cur.length === 2 * n) { result.push(cur); return; }
    if (open < n) go(cur + "(", open + 1, close);
    if (close < open) go(cur + ")", open, close + 1);
  }
  go("", 0, 0);
  return result;
}
```
:::
:::
:::

:::hard N-Queens Count
*Like LeetCode 52.*

Place `n` queens on an `n × n` chessboard so that no two attack each other (no two share a row, column or diagonal). Return the **number** of distinct arrangements.

**Examples:** `n = 4` → `2`, `n = 8` → `92`

```playground N-Queens Count
def total_n_queens(n):
    # Write your solution here
    pass

# ---- tests ----
tests = [(1, 1), (2, 0), (3, 0), (4, 2), (5, 10), (6, 4), (8, 92), (9, 352)]
for n, want in tests:
    got = total_n_queens(n)
    print("✅" if got == want else "❌", f"total_n_queens({n}) = {got}, expected {want}")
```



```judge
{"py":"total_n_queens","params":[["n","int"]],"returns":"int","cases":[{"args":[1],"expected":"1","label":"n=1"},{"args":[2],"expected":"0","label":"n=2"},{"args":[3],"expected":"0","label":"n=3"},{"args":[4],"expected":"2","label":"n=4"},{"args":[5],"expected":"10","label":"n=5"},{"args":[6],"expected":"4","label":"n=6"},{"args":[8],"expected":"92","label":"n=8"},{"args":[9],"expected":"352","label":"n=9"}]}
```
- [ ] I solved it

:::hint
Exactly one queen goes in each row. Place queens row by row: for row `r`, try each column `c` that isn't attacked, place the queen, recurse on row `r + 1`, then remove it. Squares on the same `\` diagonal share `r - c`; squares on the same `/` diagonal share `r + c`.
:::

:::solution
Go row by row, keeping three sets of attacked columns, `r - c` diagonals and `r + c` diagonals, so checking a square is $O(1)$. When row `n` is reached, one arrangement is complete. This is **backtracking**: place, recurse, undo. It explores far fewer than $n^n$ boards because attacked squares are pruned immediately. The time is roughly $O(n!)$ in the worst case, and $n = 9$ runs in well under a second.

:::code
```python
def total_n_queens(n):
    cols, diag1, diag2 = set(), set(), set()

    def place(r):
        if r == n:
            return 1
        count = 0
        for c in range(n):
            if c in cols or r - c in diag1 or r + c in diag2:
                continue
            cols.add(c); diag1.add(r - c); diag2.add(r + c)
            count += place(r + 1)
            cols.remove(c); diag1.remove(r - c); diag2.remove(r + c)
        return count

    return place(0)
```
```c
#include <stdbool.h>

static int n_size;
static bool col[32], d1[64], d2[64];   /* d1 index: r - c + n - 1 (never negative) */

static int place(int r) {
    if (r == n_size) return 1;
    int count = 0;
    for (int c = 0; c < n_size; c++) {
        if (col[c] || d1[r - c + n_size - 1] || d2[r + c]) continue;
        col[c] = d1[r - c + n_size - 1] = d2[r + c] = true;
        count += place(r + 1);
        col[c] = d1[r - c + n_size - 1] = d2[r + c] = false;
    }
    return count;
}

int total_n_queens(int n) {
    n_size = n;
    return place(0);
}
```
```cpp
#include <vector>
using namespace std;

int place(int r, int n, vector<bool>& col, vector<bool>& d1, vector<bool>& d2) {
    if (r == n) return 1;
    int count = 0;
    for (int c = 0; c < n; c++) {
        if (col[c] || d1[r - c + n - 1] || d2[r + c]) continue;
        col[c] = d1[r - c + n - 1] = d2[r + c] = true;
        count += place(r + 1, n, col, d1, d2);
        col[c] = d1[r - c + n - 1] = d2[r + c] = false;
    }
    return count;
}

int totalNQueens(int n) {
    vector<bool> col(n), d1(2 * n), d2(2 * n);
    return place(0, n, col, d1, d2);
}
```
```java
class Solution {
    static int totalNQueens(int n) {
        return place(0, n, new boolean[n], new boolean[2 * n], new boolean[2 * n]);
    }

    static int place(int r, int n, boolean[] col, boolean[] d1, boolean[] d2) {
        if (r == n) return 1;
        int count = 0;
        for (int c = 0; c < n; c++) {
            if (col[c] || d1[r - c + n - 1] || d2[r + c]) continue;
            col[c] = d1[r - c + n - 1] = d2[r + c] = true;
            count += place(r + 1, n, col, d1, d2);
            col[c] = d1[r - c + n - 1] = d2[r + c] = false;
        }
        return count;
    }
}
```
```javascript
function totalNQueens(n) {
  const col = new Array(n).fill(false);
  const d1 = new Array(2 * n).fill(false), d2 = new Array(2 * n).fill(false);
  function place(r) {
    if (r === n) return 1;
    let count = 0;
    for (let c = 0; c < n; c++) {
      if (col[c] || d1[r - c + n - 1] || d2[r + c]) continue;
      col[c] = d1[r - c + n - 1] = d2[r + c] = true;
      count += place(r + 1);
      col[c] = d1[r - c + n - 1] = d2[r + c] = false;
    }
    return count;
  }
  return place(0);
}
```
:::
:::
:::
