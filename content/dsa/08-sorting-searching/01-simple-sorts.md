---
title: Simple Sorts and Stability
minutes: 30
---

You'll almost always call your language's built-in sort. But knowing how sorting works teaches you loop invariants, trade-offs and the vocabulary (stable, in place, adaptive) that interviewers use. We start with three simple $O(n^2)$ sorts.

## Selection sort

Find the smallest element and swap it to the front. Then the smallest of the rest goes second, and so on.

```text
[5, 2, 4, 1, 3]
 ^           min is 1 → swap      [1 | 2, 4, 5, 3]
     ^       min is 2 → in place  [1, 2 | 4, 5, 3]
        ^    min is 3 → swap      [1, 2, 3 | 5, 4]
           ^ min is 4 → swap      [1, 2, 3, 4 | 5]
```

Always $O(n^2)$ comparisons, even on sorted input, but at most $n - 1$ swaps. That's useful when writes are expensive.

## Bubble sort

Repeatedly swap adjacent elements that are out of order; after each pass the largest remaining element has "bubbled" to the end. Stop early if a pass makes no swaps. It's mostly famous for being taught, not used.

## Insertion sort

Take each element and slide it left into its place among the already-sorted elements before it, like sorting a hand of cards.

:::code
```python
def insertion_sort(a):
    for i in range(1, len(a)):
        x = a[i]
        j = i - 1
        while j >= 0 and a[j] > x:     # shift bigger elements right
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x                   # drop x into the gap
    return a

print(insertion_sort([5, 2, 4, 1, 3]))   # [1, 2, 3, 4, 5]
```
```c
#include <stdio.h>

void insertion_sort(int *a, int n) {
    for (int i = 1; i < n; i++) {
        int x = a[i], j = i - 1;
        while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
        a[j + 1] = x;
    }
}

int main(void) {
    int a[] = {5, 2, 4, 1, 3};
    insertion_sort(a, 5);
    for (int i = 0; i < 5; i++) printf("%d ", a[i]);   /* 1 2 3 4 5 */
    printf("\n");
    return 0;
}
```
```cpp
#include <iostream>
#include <vector>
using namespace std;

void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int x = a[i], j = i - 1;
        while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
        a[j + 1] = x;
    }
}

int main() {
    vector<int> a = {5, 2, 4, 1, 3};
    insertionSort(a);
    for (int x : a) cout << x << " ";   // 1 2 3 4 5
    cout << "\n";
}
```
```java
import java.util.*;

public class Main {
    static void insertionSort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int x = a[i], j = i - 1;
            while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
            a[j + 1] = x;
        }
    }

    public static void main(String[] args) {
        int[] a = {5, 2, 4, 1, 3};
        insertionSort(a);
        System.out.println(Arrays.toString(a));   // [1, 2, 3, 4, 5]
    }
}
```
```javascript
function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const x = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > x) { a[j + 1] = a[j]; j--; }
    a[j + 1] = x;
  }
  return a;
}

console.log(insertionSort([5, 2, 4, 1, 3]));   // [ 1, 2, 3, 4, 5 ]
```
:::

Insertion sort is $O(n^2)$ in the worst case, but it's **adaptive**: on nearly sorted input each element moves only a little, so it runs in close to $O(n)$. It's also very fast on tiny arrays, which is why real-world sorts (Timsort, introsort) switch to insertion sort for small pieces.

## Loop invariants: how to know a sort is correct

A **loop invariant** is a statement that's true before and after every iteration. For insertion sort: *at the start of iteration `i`, `a[0..i-1]` contains the original first `i` elements, in sorted order.* It's true at the start (one element is sorted), each iteration keeps it true, and at the end `i = n`, so the whole array is sorted. Thinking in invariants is the most reliable way to write tricky loops, especially binary search.

## Stability

A sort is **stable** if elements that compare equal keep their original order. It matters when you sort by one key after another:

```playground Why stability matters
people = [("Ana", 31), ("Omar", 25), ("Lina", 31), ("Sam", 25)]

by_name = sorted(people)                          # first by name
by_age = sorted(by_name, key=lambda p: p[1])      # then by age, stably
print(by_age)   # within each age, names stay in alphabetical order
```

Because Python's sort is stable, sorting by name and then by age gives "by age, then by name". An unstable sort could scramble the names within each age.

| Sort | Stable? | In place? | Worst case | Best case |
|---|---|---|---|---|
| Selection | No | Yes | $O(n^2)$ | $O(n^2)$ |
| Bubble | Yes | Yes | $O(n^2)$ | $O(n)$ with early exit |
| Insertion | Yes | Yes | $O(n^2)$ | $O(n)$ |
| Merge sort | Yes | No ($O(n)$ extra) | $O(n \log n)$ | $O(n \log n)$ |
| Quicksort | No | Yes | $O(n^2)$ | $O(n \log n)$ |
| Heap sort | No | Yes | $O(n \log n)$ | $O(n \log n)$ |

```quiz
? Which simple sort is fastest on an almost-sorted array?
- Selection sort
+ Insertion sort
- They're all the same
> Insertion sort only moves each element a short distance when the input is nearly sorted.

? What does it mean for a sort to be stable?
+ Equal elements keep their original relative order
- It never crashes
- It always takes the same time
> Stability lets you sort by several keys one after another.

? What is a loop invariant?
- A variable that never changes
+ A statement that holds before and after every iteration of a loop
- A loop that runs a fixed number of times
> Proving the invariant holds is how you prove the loop correct.
```
