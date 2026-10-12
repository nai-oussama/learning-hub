---
title: 2D Dynamic Programming
minutes: 40
---

When a subproblem needs **two** numbers to describe it, the table becomes a grid: a cell in a grid, a prefix of each of two strings, a range `i..j`. The recipe is the same; you just fill a 2D table in an order that respects the dependencies.

## Grids: counting paths

A robot in an `r × c` grid moves only right or down from the top-left to the bottom-right. Some cells are blocked. How many paths are there?

- **State:** `paths[i][j]` = the number of ways to reach cell `(i, j)`.
- **Recurrence:** you arrive from above or from the left: `paths[i][j] = paths[i-1][j] + paths[i][j-1]`, or 0 if the cell is blocked.
- **Order:** row by row, left to right.

```playground Unique paths with obstacles
grid = [
    [0, 0, 0, 0],
    [0, 1, 0, 0],      # 1 = blocked
    [0, 0, 0, 1],
    [1, 0, 0, 0],
]
R, C = len(grid), len(grid[0])
paths = [[0] * C for _ in range(R)]
for i in range(R):
    for j in range(C):
        if grid[i][j] == 1:
            continue                          # stays 0
        if i == 0 and j == 0:
            paths[i][j] = 1
            continue
        paths[i][j] = (paths[i - 1][j] if i > 0 else 0) + (paths[i][j - 1] if j > 0 else 0)
for row in paths:
    print(row)
print("paths to the corner:", paths[-1][-1])
```

## Two strings: longest common subsequence

The **longest common subsequence (LCS)** of two strings is the longest sequence of characters appearing in both, in order (not necessarily contiguous). `"abcde"` and `"ace"` share `"ace"`: length 3. It's the heart of `diff`, DNA comparison and version control merges.

- **State:** `L[i][j]` = the LCS length of the first `i` characters of `a` and the first `j` characters of `b`.
- **Recurrence:** if `a[i-1] == b[j-1]`, that character extends the LCS: `L[i][j] = L[i-1][j-1] + 1`. Otherwise drop the last character of one string or the other: `L[i][j] = max(L[i-1][j], L[i][j-1])`.
- **Base:** `L[0][j] = L[i][0] = 0` (an empty prefix has nothing in common).

:::code
```python
def lcs(a, b):
    m, n = len(a), len(b)
    L = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                L[i][j] = L[i - 1][j - 1] + 1
            else:
                L[i][j] = max(L[i - 1][j], L[i][j - 1])
    return L[m][n]

print(lcs("abcde", "ace"), lcs("abc", "def"), lcs("AGGTAB", "GXTXAYB"))   # 3 0 4
```
```c
#include <stdio.h>
#include <string.h>

int lcs(const char *a, const char *b) {
    int m = (int)strlen(a), n = (int)strlen(b);
    int L[101][101];                        /* strings up to 100 characters */
    for (int i = 0; i <= m; i++)
        for (int j = 0; j <= n; j++) {
            if (i == 0 || j == 0) L[i][j] = 0;
            else if (a[i - 1] == b[j - 1]) L[i][j] = L[i - 1][j - 1] + 1;
            else L[i][j] = L[i - 1][j] > L[i][j - 1] ? L[i - 1][j] : L[i][j - 1];
        }
    return L[m][n];
}

int main(void) {
    printf("%d %d %d\n", lcs("abcde", "ace"), lcs("abc", "def"), lcs("AGGTAB", "GXTXAYB"));   /* 3 0 4 */
    return 0;
}
```
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int lcs(const string& a, const string& b) {
    vector<vector<int>> L(a.size() + 1, vector<int>(b.size() + 1, 0));
    for (size_t i = 1; i <= a.size(); i++)
        for (size_t j = 1; j <= b.size(); j++)
            L[i][j] = (a[i - 1] == b[j - 1]) ? L[i - 1][j - 1] + 1 : max(L[i - 1][j], L[i][j - 1]);
    return L[a.size()][b.size()];
}

int main() { cout << lcs("abcde", "ace") << " " << lcs("abc", "def") << " " << lcs("AGGTAB", "GXTXAYB") << "\n"; }   // 3 0 4
```
```java
public class Main {
    static int lcs(String a, String b) {
        int[][] L = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++)
            for (int j = 1; j <= b.length(); j++)
                L[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]);
        return L[a.length()][b.length()];
    }

    public static void main(String[] args) {
        System.out.println(lcs("abcde", "ace") + " " + lcs("abc", "def") + " " + lcs("AGGTAB", "GXTXAYB"));   // 3 0 4
    }
}
```
```javascript
function lcs(a, b) {
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      L[i][j] = a[i - 1] === b[j - 1] ? L[i - 1][j - 1] + 1 : Math.max(L[i - 1][j], L[i][j - 1]);
  return L[a.length][b.length];
}

console.log(lcs("abcde", "ace"), lcs("abc", "def"), lcs("AGGTAB", "GXTXAYB"));   // 3 0 4
```
:::

$O(m \cdot n)$ time and space. Each row only uses the row above, so two rows (or one, carefully) bring space down to $O(n)$.

## Recovering the answer itself

The table holds lengths; to get the actual subsequence, **walk back** from `L[m][n]`: on a match, take the character and move diagonally; otherwise move toward the larger neighbour.

```playground Reconstruct the LCS
def lcs_string(a, b):
    m, n = len(a), len(b)
    L = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            L[i][j] = L[i-1][j-1] + 1 if a[i-1] == b[j-1] else max(L[i-1][j], L[i][j-1])
    out, i, j = [], m, n
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            out.append(a[i - 1]); i -= 1; j -= 1
        elif L[i - 1][j] >= L[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return "".join(reversed(out))

print(lcs_string("AGGTAB", "GXTXAYB"))   # GTAB
print(lcs_string("dynamic", "programming"))
```

## Edit distance, briefly

How many single-character **insertions, deletions or substitutions** turn one word into another? That's **edit distance** (Levenshtein distance), used in spell-checkers and fuzzy search. Its table has the same shape as LCS: `D[i][j]` is the distance between the first `i` and first `j` characters, and each cell takes the cheapest of three moves. It's this module's first hard problem.

## Filling order matters

A cell can only be computed once everything it depends on is ready. For LCS and grids, each cell depends on cells above and to the left, so row by row works. Some problems depend on **intervals** (`dp[i][j]` over a substring `i..j` depends on shorter substrings): fill those by increasing length instead.

```quiz
? In LCS, what happens when a[i−1] == b[j−1]?
+ L[i][j] = L[i−1][j−1] + 1
- L[i][j] = max(L[i−1][j], L[i][j−1])
- L[i][j] = 0
> A matching last character extends the LCS of both shorter prefixes.

? What's the time complexity of LCS on strings of lengths m and n?
- O(m + n)
+ O(m · n)
- O(2^(m+n))
> One constant-time cell per pair of prefixes.

? When states depend on shorter intervals dp[i][j] of a string, how do you fill the table?
- Row by row
+ By increasing interval length
- In random order
> Shorter intervals must be computed before longer ones that use them.
```
