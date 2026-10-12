---
title: Arrays and Memory
minutes: 30
---

The array is the most important data structure there is. Almost every other structure is built on top of one, and understanding *why* arrays are fast tells you a lot about how computers work.

## Contiguous memory

An array stores its elements **side by side** in one block of memory. If an `int` takes 4 bytes and the array starts at address 1000, then:

```text
index:     0      1      2      3      4
address: 1000   1004   1008   1012   1016
value:   [ 7 ] [ 3 ] [ 9 ] [ 1 ] [ 4 ]
```

The address of element `i` is `start + i × size`. One multiplication and one addition, whatever the length: that's why **reading or writing `a[i]` is $O(1)$**.

Contiguous memory is also fast in practice: the CPU loads memory in chunks (cache lines), so reading `a[i]` brings `a[i+1]`, `a[i+2]`… along for free. Looping over an array is one of the fastest things a computer can do.

## The cost of inserting in the middle

To insert at index 1, every element after it must shift one place right:

```text
before: [7, 3, 9, 1, 4]
insert 5 at index 1
after:  [7, 5, 3, 9, 1, 4]     ← 3, 9, 1 and 4 all moved
```

That's $O(n)$. The same goes for deleting from the middle. Appending at the **end** needs no shifting: $O(1)$ (amortized, thanks to doubling, as you saw in module 2).

## Static and dynamic arrays in each language

A **static** array has a fixed size chosen when it's created. A **dynamic** array grows as needed.

:::code
```python
# Python's list is a dynamic array of references.
nums = [7, 3, 9]
nums.append(1)          # O(1) amortized
nums.insert(1, 5)       # O(n): shifts elements
x = nums[2]             # O(1)
nums.pop()              # O(1): remove last
nums.pop(0)             # O(n): remove first, shifts everything
print(nums, len(nums))

grid = [[0] * 4 for _ in range(3)]   # 3 rows × 4 columns
# Never write [[0] * 4] * 3: that's three references to the SAME row.
grid[1][2] = 5
print(grid)
```
```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int fixed[5] = {7, 3, 9, 1, 4};        /* static: size fixed at compile time */
    printf("%d\n", fixed[2]);              /* 9 */

    int n = 3;
    int *nums = malloc(n * sizeof(int));   /* heap array: size chosen at run time */
    for (int i = 0; i < n; i++) nums[i] = i * 10;

    n = 6;                                  /* grow it: realloc may move the block */
    int *bigger = realloc(nums, n * sizeof(int));
    if (!bigger) { free(nums); return 1; }
    nums = bigger;
    for (int i = 3; i < n; i++) nums[i] = i * 10;
    for (int i = 0; i < n; i++) printf("%d ", nums[i]);
    printf("\n");
    free(nums);                             /* C never frees memory for you */

    int grid[3][4] = {0};                   /* 3 rows × 4 columns, row by row in memory */
    grid[1][2] = 5;
    printf("%d\n", grid[1][2]);
    return 0;
}
```
```cpp
#include <array>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    array<int, 5> fixed = {7, 3, 9, 1, 4};   // static size
    vector<int> nums = {7, 3, 9};            // dynamic array
    nums.push_back(1);                       // O(1) amortized
    nums.insert(nums.begin() + 1, 5);        // O(n)
    nums.pop_back();                         // O(1)
    nums.reserve(1000);                      // pre-allocate to avoid repeated growth
    for (int x : nums) cout << x << " ";
    cout << "\nsize " << nums.size() << ", fixed[2] = " << fixed[2] << "\n";

    vector<vector<int>> grid(3, vector<int>(4, 0));   // 3 × 4
    grid[1][2] = 5;
    cout << grid[1][2] << "\n";
}
```
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] fixed = {7, 3, 9, 1, 4};               // static size, primitives stored inline
        List<Integer> nums = new ArrayList<>(List.of(7, 3, 9));   // dynamic, stores Integer objects
        nums.add(1);                                 // O(1) amortized
        nums.add(1, 5);                              // O(n): insert at index 1
        nums.remove(nums.size() - 1);                // O(1): remove last
        System.out.println(nums + " size " + nums.size() + ", fixed[2] = " + fixed[2]);

        int[][] grid = new int[3][4];                // 3 × 4, filled with 0
        grid[1][2] = 5;
        System.out.println(Arrays.deepToString(grid));
    }
}
```
```javascript
const nums = [7, 3, 9];
nums.push(1);              // O(1) amortized
nums.splice(1, 0, 5);      // O(n): insert 5 at index 1
nums.pop();                // O(1)
nums.shift();              // O(n): remove the first element
console.log(nums, nums.length);

const grid = Array.from({ length: 3 }, () => new Array(4).fill(0));   // 3 × 4
// Never write new Array(3).fill(new Array(4).fill(0)): every row would be the SAME array.
grid[1][2] = 5;
console.log(grid);

const typed = new Int32Array(5);   // a true fixed-size contiguous int array
typed[2] = 9;
console.log(typed);
```
:::

:::warning The shared-row trap
In Python, `[[0] * 4] * 3` and in JavaScript `new Array(3).fill(new Array(4).fill(0))` both create **one** row referenced three times. Changing `grid[0][0]` changes every row. Always build each row separately, as shown above.
:::

## Arrays of values vs arrays of references

In C, C++ (`vector<int>`) and Java's `int[]`, numbers are stored **directly** in the array. Python lists, Java's `ArrayList<Integer>` and JavaScript arrays of objects store **references** (pointers) to values living elsewhere. That's more flexible, but uses more memory and loses some cache speed. It's one reason the same algorithm can run 10–50× faster in C++ than in Python.

## 2D arrays in memory

A 2D array is usually stored **row by row** ("row-major" order) in C, C++ and NumPy. Looping row by row reads memory in order and is fast; looping column by column jumps around and can be several times slower on large grids:

```playground Iterating a grid
rows, cols = 3, 4
grid = [[r * cols + c for c in range(cols)] for r in range(rows)]

print("row by row:   ", [grid[r][c] for r in range(rows) for c in range(cols)])
print("column by col:", [grid[r][c] for c in range(cols) for r in range(rows)])

# Flattening: cell (r, c) of a rows × cols grid lives at index r * cols + c
flat = [x for row in grid for x in row]
r, c = 2, 1
print("grid[2][1] =", grid[r][c], "= flat[2 * 4 + 1] =", flat[r * cols + c])
```

## Grid neighbours

Many problems treat a 2D array as a map. The standard way to visit a cell's four neighbours:

```python
DIRECTIONS = [(-1, 0), (1, 0), (0, -1), (0, 1)]   # up, down, left, right

def neighbours(grid, r, c):
    for dr, dc in DIRECTIONS:
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]):   # stay inside the grid
            yield nr, nc
```

You'll use this pattern constantly in the graph module.

```quiz
? Why is reading a[i] O(1)?
- Arrays are always small
+ The address is computed directly as start + i × element size
- The computer searches from the start very quickly
> One multiplication and one addition, regardless of the array's length.

? What does inserting at the front of a dynamic array cost?
- O(1)
- O(log n)
+ O(n)
> Every existing element must shift one position.

? In Python, what's wrong with `grid = [[0] * 4] * 3`?
+ All three rows are the same list object
- It creates a 4 × 3 grid instead of 3 × 4
- Lists can't contain lists
> Multiplying the outer list copies the reference, not the row.
```
