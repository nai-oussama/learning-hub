---
title: What Data Structures and Algorithms Are
minutes: 20
---

Welcome to Big O. By the end of this path you'll be able to look at a problem, pick the right data structure, design an efficient algorithm, prove roughly how fast it is, and write it in the language of your choice. That's the skill behind fast software, and it's what most technical interviews test.

## Two words, one idea

- A **data structure** is a way of organizing data in memory so that certain operations are fast. An array, a hash table, a tree and a graph are all data structures.
- An **algorithm** is a precise, step-by-step procedure for solving a problem. Sorting a list, finding the shortest route on a map and checking whether a word is spelled correctly are all solved by algorithms.

The two always go together. The right structure makes an algorithm simple and fast; the wrong one makes it slow or impossible.

| You want to… | A good structure | Why |
|---|---|---|
| Look up a phone number by name instantly | Hash table | Finds any key in about one step |
| Keep a leaderboard always sorted | Balanced tree or heap | Inserts stay fast as it grows |
| Undo the last action in an editor | Stack | The last thing in is the first thing out |
| Find the shortest route between two cities | Graph | Places and roads are nodes and edges |
| Autocomplete as someone types | Trie | Every word sharing a prefix shares a path |

## Why it matters: a tale of two searches

Imagine a sorted list of a million names, and you want to know if "Zara" is in it.

- **Linear search** checks names one by one. In the worst case that's a million checks.
- **Binary search** checks the middle name, throws away the half that can't contain "Zara", and repeats. That's at most **20** checks.

Same data, same question, a 50,000× difference. Run it and see:

```playground Linear vs binary search
names = [f"name{i:07d}" for i in range(1_000_000)]   # a sorted list of a million names
target = "name0999999"

# Linear search: check every name in order
steps = 0
for name in names:
    steps += 1
    if name == target:
        break
print("Linear search steps:", steps)

# Binary search: halve the search space each time
lo, hi, steps = 0, len(names) - 1, 0
while lo <= hi:
    steps += 1
    mid = (lo + hi) // 2
    if names[mid] == target:
        break
    if names[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
print("Binary search steps:", steps)
```

:::note The first run takes a few seconds
Your browser downloads a full Python interpreter the first time you press Run. After that, runs are almost instant.
:::

## Code in five languages

DSA ideas don't belong to any one language. Throughout this course, important code is shown in **Python, C, C++, Java and JavaScript**. Pick your language from the tabs below, and every code example on the site will switch to it and remember your choice.

:::code
```python
def total(nums):
    result = 0
    for x in nums:
        result += x
    return result

print(total([3, 1, 4, 1, 5]))   # 14
```
```c
#include <stdio.h>

int total(const int *nums, int n) {
    int result = 0;
    for (int i = 0; i < n; i++) result += nums[i];
    return result;
}

int main(void) {
    int nums[] = {3, 1, 4, 1, 5};
    printf("%d\n", total(nums, 5));   // 14
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

int total(const vector<int>& nums) {
    int result = 0;
    for (int x : nums) result += x;
    return result;
}

int main() {
    cout << total({3, 1, 4, 1, 5}) << "\n";   // 14
}
```
```java
public class Main {
    static int total(int[] nums) {
        int result = 0;
        for (int x : nums) result += x;
        return result;
    }

    public static void main(String[] args) {
        System.out.println(total(new int[]{3, 1, 4, 1, 5}));   // 14
    }
}
```
```javascript
function total(nums) {
  let result = 0;
  for (const x of nums) result += x;
  return result;
}

console.log(total([3, 1, 4, 1, 5]));   // 14
```
:::

Notice how similar they are. The ideas (a loop, a running total) are identical; only the syntax changes. Once you understand an algorithm, translating it between languages is the easy part.

## How this course works

Every module follows the same loop:

1. **Learn:** short lessons, one idea at a time, with code in all five languages.
2. **Run:** edit and run Python right in the lesson to see the idea working.
3. **Solve:** each module ends with **Easy, Medium and Hard** problems. Each one has a playground with tests you can solve in **Python, JavaScript, C, C++ or Java**, a hint, and a full solution in every language. Python and JavaScript run right in your browser; C, C++ and Java are compiled and run on our server once you sign in.
4. **Build:** a project where you implement a structure yourself and use it for something real.

:::tip Struggle first, then peek
The learning happens while you're stuck. Give each problem a real attempt (20–40 minutes for medium ones) before opening the hint, and try again before opening the solution. Then re-solve it from scratch a few days later.
:::

```quiz
? What is a data structure?
- A programming language feature for drawing diagrams
+ A way of organizing data in memory so certain operations are fast
- Any algorithm that uses arrays
> Structures organize data; algorithms are the procedures that use them.

? Binary search on a sorted list of 1,000,000 items needs at most about how many checks?
- 1,000,000
- 1,000
+ 20
> Each check halves the remaining items: 2^20 is just over a million.

? Why does this course show code in several languages?
+ Algorithms are language-independent; you can follow along in whichever you use
- Each language needs a different algorithm
- Interviews require all five languages
> The ideas are the same everywhere. Pick your language and stick with it.
```
