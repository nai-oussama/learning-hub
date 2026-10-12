---
title: Backtracking
minutes: 35
---

Some problems ask you to **generate** or **search** among all combinations: every permutation, every subset that sums to a target, a filled-in Sudoku. **Backtracking** builds a candidate one choice at a time, and as soon as a partial candidate can't possibly lead to a valid answer, it **abandons** it and undoes the last choice. You met it in module 3 with subsets and N-Queens; this lesson turns it into a template.

## The template

```text
def backtrack(state):
    if state is a complete solution:
        record it
        return
    for each choice available from state:
        if the choice is valid:
            make the choice        (modify state)
            backtrack(state)
            undo the choice        (restore state)
```

The **undo** step is what makes it backtracking: one shared `state` is reused by every branch, so it must be restored exactly before trying the next choice.

## Permutations

:::code
```python
def permutations(nums):
    result, current, used = [], [], [False] * len(nums)

    def backtrack():
        if len(current) == len(nums):
            result.append(current[:])          # record a copy
            return
        for i, x in enumerate(nums):
            if used[i]:
                continue
            used[i] = True; current.append(x)   # choose
            backtrack()                         # explore
            current.pop(); used[i] = False      # un-choose

    backtrack()
    return result

print(permutations([1, 2, 3]))
# [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
```
```c
#include <stdbool.h>
#include <stdio.h>

static void backtrack(const int *nums, int n, int *current, int depth, bool *used) {
    if (depth == n) {
        for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", current[i]);
        printf("\n");
        return;
    }
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        used[i] = true; current[depth] = nums[i];
        backtrack(nums, n, current, depth + 1, used);
        used[i] = false;
    }
}

int main(void) {
    int nums[] = {1, 2, 3}, current[3];
    bool used[3] = {false};
    backtrack(nums, 3, current, 0, used);
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

void backtrack(const vector<int>& nums, vector<int>& current, vector<bool>& used, vector<vector<int>>& result) {
    if (current.size() == nums.size()) { result.push_back(current); return; }
    for (size_t i = 0; i < nums.size(); i++) {
        if (used[i]) continue;
        used[i] = true; current.push_back(nums[i]);
        backtrack(nums, current, used, result);
        current.pop_back(); used[i] = false;
    }
}

int main() {
    vector<int> nums = {1, 2, 3}, current;
    vector<bool> used(3, false);
    vector<vector<int>> result;
    backtrack(nums, current, used, result);
    cout << result.size() << "\n";   // 6
}
```
```java
import java.util.*;

public class Main {
    static void backtrack(int[] nums, List<Integer> current, boolean[] used, List<List<Integer>> result) {
        if (current.size() == nums.length) { result.add(new ArrayList<>(current)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true; current.add(nums[i]);
            backtrack(nums, current, used, result);
            current.remove(current.size() - 1); used[i] = false;
        }
    }

    public static void main(String[] args) {
        List<List<Integer>> result = new ArrayList<>();
        backtrack(new int[]{1, 2, 3}, new ArrayList<>(), new boolean[3], result);
        System.out.println(result);   // [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
    }
}
```
```javascript
function permutations(nums) {
  const result = [], current = [], used = new Array(nums.length).fill(false);
  const backtrack = () => {
    if (current.length === nums.length) { result.push([...current]); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; current.push(nums[i]);
      backtrack();
      current.pop(); used[i] = false;
    }
  };
  backtrack();
  return result;
}

console.log(JSON.stringify(permutations([1, 2, 3])));   // [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
```
:::

There are $n!$ permutations, each built in $O(n)$: $O(n \cdot n!)$. That's unavoidable when the output itself is that large.

## Pruning: the secret to speed

Backtracking is only fast if it **cuts branches early**. Find all combinations from `candidates` that sum to `target`:

```playground Combination sum with pruning
def combination_sum(candidates, target):
    candidates.sort()
    result, current = [], []
    calls = 0

    def backtrack(start, remaining):
        nonlocal calls
        calls += 1
        if remaining == 0:
            result.append(current[:])
            return
        for i in range(start, len(candidates)):
            c = candidates[i]
            if c > remaining:
                break                     # sorted, so every later candidate is too big too: prune
            current.append(c)
            backtrack(i, remaining - c)   # i, not i + 1: a number may be reused
            current.pop()

    backtrack(0, target)
    return result, calls

combos, calls = combination_sum([2, 3, 6, 7], 7)
print(combos, "found in", calls, "calls")   # [[2, 2, 3], [7]]
```

Sorting first lets one comparison prune every remaining candidate. Other pruning ideas: stop when the partial cost already exceeds the best complete answer (branch and bound), and check constraints as early as possible (N-Queens checks attacks when placing each queen, not at the end).

## Avoiding duplicate answers

With repeated values (`[1, 1, 2]`), naive permutations produce duplicates. Sort, then skip a value that equals the previous one **when the previous one isn't currently in use**:

```python
if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:
    continue
```

The same "sort, then skip equal neighbours at the same level" trick removes duplicate subsets and combinations.

## Backtracking or dynamic programming?

| Question | Usually |
|---|---|
| "List **all** the solutions" | Backtracking (the output is exponential anyway) |
| "Count the solutions" or "find the best one", with overlapping subproblems | Dynamic programming |
| A constraint puzzle (Sudoku, N-Queens, crosswords) | Backtracking with strong pruning |

```quiz
? What makes backtracking different from plain recursion over choices?
+ It undoes each choice after exploring it, and abandons partial candidates that can't succeed
- It never uses recursion
- It always runs in polynomial time
> Choose, explore, un-choose, and prune early.

? In combination sum, why does the recursive call pass i rather than i + 1?
+ The same number may be used again
- To avoid duplicates
- To make it faster
> Passing i + 1 would allow each number at most once.

? Why sort candidates before backtracking in combination sum?
- Sorted output is required
+ Once one candidate exceeds the remaining sum, all later ones do too, so the loop can stop
- Sorting removes duplicates automatically
> Sorting enables a single comparison to prune a whole range.
```
