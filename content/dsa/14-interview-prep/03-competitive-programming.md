---
title: Competitive Programming
minutes: 30
---

Competitive programming is solving algorithmic problems against the clock, often against thousands of others. It's the fastest way to sharpen everything in this course, and contest results are respected by many employers. This lesson covers the platforms, the practical tricks, and a few tools you'll need that interviews rarely ask for.

## Where to compete and practise

| Platform | What it's like |
|---|---|
| **Codeforces** | Frequent contests (2–3 a week), a rating system, problems from very easy to world-class |
| **AtCoder** | Very clean problems; the Beginner Contests are an excellent start |
| **LeetCode** | Weekly contests in interview style |
| **CSES Problem Set** | 300 classic problems grouped by topic, a superb structured path |
| **Kattis, SPOJ, UVa** | Large archives, many from university contests |
| **ICPC, IOI, Google/Meta coding competitions** | Team (ICPC) and individual (IOI) championships |

## Fast input and output

Contest inputs can have millions of numbers, and slow I/O alone can exceed the time limit.

:::code
```python
import sys

def main():
    data = sys.stdin.buffer.read().split()   # read everything at once
    if not data:
        return
    n = int(data[0])
    nums = list(map(int, data[1:1 + n]))
    out = [str(x * 2) for x in nums]
    sys.stdout.write("\n".join(out) + "\n")  # write everything at once

main()
```
```c
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;      /* scanf/printf are fast enough for most contests */
    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        printf("%d\n", x * 2);
    }
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (auto& x : nums) cin >> x;
    for (int x : nums) cout << x * 2 << '\n';   // a newline character, not endl, which flushes every time
}
```
```java
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        if (st.nextToken() == StreamTokenizer.TT_EOF) return;
        int n = (int) st.nval;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) {
            st.nextToken();
            out.append((int) st.nval * 2).append('\n');
        }
        System.out.print(out);
    }
}
```
```javascript
const data = require("fs").readFileSync(0, "utf8").split(/\s+/).filter(Boolean).map(Number);
const n = data[0] ?? 0;
const out = [];
for (let i = 1; i <= n; i++) out.push(data[i] * 2);
process.stdout.write(out.join("\n") + (out.length ? "\n" : ""));
```
:::

:::warning bits/stdc++.h
Many contest solutions start with `#include <bits/stdc++.h>`, which pulls in the whole standard library at once. It's a GCC convenience and doesn't exist with every compiler (for example Apple's clang on macOS). It's fine on contest judges that use GCC; in normal code, include the headers you need, as above.
:::

## Modular arithmetic

"Output the answer modulo $10^9 + 7$" means the true answer is astronomically large. Reduce after **every** operation, and use **fast power** (module 2) for exponents and modular inverses.

```playground Counting with a modulus
MOD = 10**9 + 7

def mod_pow(base, exp, mod=MOD):
    result = 1
    base %= mod
    while exp:
        if exp & 1:
            result = result * base % mod
        base = base * base % mod
        exp >>= 1
    return result

# n choose k mod p, using Fermat's little theorem for the inverse: a^(p-2) is 1/a mod p
def n_choose_k(n, k):
    num = den = 1
    for i in range(k):
        num = num * (n - i) % MOD
        den = den * (i + 1) % MOD
    return num * mod_pow(den, MOD - 2) % MOD

print(mod_pow(2, 10**18))         # instantly, despite the huge exponent
print(n_choose_k(100_000, 50_000))
print(n_choose_k(5, 2))           # 10
```

In C, C++ and Java, multiply in 64 bits (`long long` / `long`) before taking the modulus: two numbers below $10^9 + 7$ multiply to about $10^{18}$, which fits in 64 bits but not 32.

## Data structures contests love: the Fenwick tree

A **Fenwick tree** (binary indexed tree) supports "add to one element" and "sum of a prefix" both in $O(\log n)$: what prefix sums can't do once values change. It's about ten lines:

```playground Fenwick tree
class Fenwick:
    def __init__(self, n):
        self.tree = [0] * (n + 1)          # 1-indexed

    def add(self, i, delta):               # nums[i] += delta  (i is 0-indexed)
        i += 1
        while i < len(self.tree):
            self.tree[i] += delta
            i += i & -i                    # move to the next node responsible for i

    def prefix_sum(self, i):               # sum of nums[0..i]
        i += 1
        total = 0
        while i > 0:
            total += self.tree[i]
            i -= i & -i                    # strip the lowest set bit
        return total

f = Fenwick(8)
for i, x in enumerate([5, 2, 9, -3, 5, 20, 10, -7]):
    f.add(i, x)
print(f.prefix_sum(3))                     # 13: 5 + 2 + 9 - 3
f.add(2, -9)                               # nums[2] becomes 0
print(f.prefix_sum(3), f.prefix_sum(7))    # 4 32
```

Its big sibling, the **segment tree**, supports range minimums, range updates and much more. This module's problem set uses the Fenwick tree twice.

## A practice plan

1. Work through **CSES** or AtCoder Beginner Contest archives by topic, matching this course's modules.
2. Enter a **live contest every week**. The time pressure is the point.
3. After each contest, **upsolve**: solve the problems you couldn't, using the editorial if needed.
4. Keep a personal **template file** (fast I/O, DSU, Dijkstra, Fenwick tree, mod power) in your language, and know it well.

```quiz
? Why multiply in 64 bits before applying the modulus 10^9 + 7?
+ The product of two values below 10^9 + 7 can reach about 10^18, overflowing 32 bits
- The modulus requires floating point
- 64-bit arithmetic is faster
> Overflow before the modulus gives silently wrong answers.

? What does a Fenwick tree support in O(log n)?
- Sorting
+ Point updates and prefix sums
- Shortest paths
> Unlike a plain prefix sum array, it stays correct when values change.

? After a contest, what's "upsolving"?
+ Solving the problems you didn't manage during the contest, afterwards
- Retaking the contest
- Submitting faster solutions to problems you already solved
> It's where most of the learning from a contest happens.
```
