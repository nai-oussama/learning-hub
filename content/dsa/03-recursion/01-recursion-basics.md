---
title: Thinking Recursively
minutes: 30
---

A **recursive** function solves a problem by calling itself on a smaller version of the same problem. It sounds circular, but it's one of the most powerful ideas in computer science: trees, graphs, sorting, backtracking and dynamic programming are all built on it.

## The two parts of every recursive function

1. **Base case:** an input small enough to answer directly, with no further calls.
2. **Recursive case:** shrink the problem, call yourself on the smaller piece, and combine the result.

Factorial is the classic example: $n! = n \times (n-1)!$, and $0! = 1$.

:::code
```python
def factorial(n):
    if n == 0:                       # base case
        return 1
    return n * factorial(n - 1)      # recursive case: a smaller problem

print(factorial(5))   # 120
```
```c
#include <stdio.h>

long long factorial(int n) {
    if (n == 0) return 1;            /* base case */
    return n * factorial(n - 1);     /* recursive case */
}

int main(void) {
    printf("%lld\n", factorial(5));  /* 120 */
    return 0;
}
```
```cpp
#include <iostream>

long long factorial(int n) {
    if (n == 0) return 1;            // base case
    return n * factorial(n - 1);     // recursive case
}

int main() {
    std::cout << factorial(5) << "\n";   // 120
}
```
```java
public class Main {
    static long factorial(int n) {
        if (n == 0) return 1;            // base case
        return n * factorial(n - 1);     // recursive case
    }

    public static void main(String[] args) {
        System.out.println(factorial(5));   // 120
    }
}
```
```javascript
function factorial(n) {
  if (n === 0) return 1;           // base case
  return n * factorial(n - 1);     // recursive case
}

console.log(factorial(5));   // 120
```
:::

## The leap of faith

The trick to writing recursion is to **trust the recursive call**. Don't try to trace every level in your head. Instead:

1. Assume `factorial(n - 1)` already works correctly.
2. Ask: given that answer, how do I build the answer for `n`?
3. Make sure the base case is right and that every call moves toward it.

If all three hold, the function is correct for every `n`. (This is exactly a proof by induction.)

## More examples

Each of these shrinks the problem by one element or character:

```playground Recursion warm-ups
def total(nums):
    if not nums:                      # base: empty list sums to 0
        return 0
    return nums[0] + total(nums[1:])  # first + sum of the rest

def reverse(s):
    if len(s) <= 1:                   # base: empty or one char is its own reverse
        return s
    return reverse(s[1:]) + s[0]      # reverse the rest, then put the first char last

def is_palindrome(s):
    if len(s) <= 1:
        return True
    return s[0] == s[-1] and is_palindrome(s[1:-1])   # outer chars match, inside is a palindrome

def count_digits(n):
    if n < 10:
        return 1
    return 1 + count_digits(n // 10)  # drop the last digit

print(total([3, 1, 4, 1, 5]))         # 14
print(reverse("recursion"))           # noisrucer
print(is_palindrome("racecar"), is_palindrome("rocket"))
print(count_digits(2026))             # 4
```

:::warning Slicing has a hidden cost
`nums[1:]` creates a new list each call, which makes `total` $O(n^2)$ overall. It's fine for learning; in real code, pass an **index** instead of slicing, as the versions below do.
:::

:::code
```python
def is_palindrome(s, lo=0, hi=None):
    if hi is None:
        hi = len(s) - 1
    if lo >= hi:
        return True
    return s[lo] == s[hi] and is_palindrome(s, lo + 1, hi - 1)
```
```c
#include <stdbool.h>
#include <string.h>

bool is_palindrome_range(const char *s, int lo, int hi) {
    if (lo >= hi) return true;
    return s[lo] == s[hi] && is_palindrome_range(s, lo + 1, hi - 1);
}

bool is_palindrome(const char *s) {
    return is_palindrome_range(s, 0, (int)strlen(s) - 1);
}
```
```cpp
#include <string>
using namespace std;

bool isPalindrome(const string& s, int lo, int hi) {
    if (lo >= hi) return true;
    return s[lo] == s[hi] && isPalindrome(s, lo + 1, hi - 1);
}

bool isPalindrome(const string& s) { return isPalindrome(s, 0, (int)s.size() - 1); }
```
```java
class Solution {
    static boolean isPalindrome(String s) { return isPalindrome(s, 0, s.length() - 1); }

    static boolean isPalindrome(String s, int lo, int hi) {
        if (lo >= hi) return true;
        return s.charAt(lo) == s.charAt(hi) && isPalindrome(s, lo + 1, hi - 1);
    }
}
```
```javascript
function isPalindrome(s, lo = 0, hi = s.length - 1) {
  if (lo >= hi) return true;
  return s[lo] === s[hi] && isPalindrome(s, lo + 1, hi - 1);
}
```
:::

## Common mistakes

- **Missing base case**, or one that's never reached: infinite recursion, then a stack overflow.
- **Not shrinking the problem:** `f(n)` calling `f(n)` again.
- **Forgetting to return** the recursive result: `factorial(n - 1)` on its own line computes the answer and throws it away.
- **Overlapping base cases** that disagree: test the smallest inputs (0, 1, empty) by hand.

:::exercise Write these recursively
1. `power(x, n)`: $x^n$ for $n \ge 0$, using $x^n = x \cdot x^{n-1}$.
2. `count(nums, target)`: how many times `target` appears in a list (pass an index).
3. `binary(n)`: the binary representation of $n$ as a string (`binary(6)` → `"110"`).
:::

```quiz
? What happens if a recursive function has no reachable base case?
- It returns None
+ It calls itself until the call stack overflows
- It runs forever without using memory
> Every pending call uses a stack frame, so the stack eventually runs out.

? In the "leap of faith", what do you assume?
+ That the recursive call on the smaller input already returns the right answer
- That the base case will never be reached
- That the input is always sorted
> Assume the smaller problem is solved, then build the bigger answer from it.

? Why is `total(nums[1:])` O(n²) in Python?
- Recursion is always quadratic
+ Each slice copies the rest of the list
- Addition of integers is slow
> n calls, each copying up to n elements.
```
