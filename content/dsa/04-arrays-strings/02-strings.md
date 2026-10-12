---
title: Strings
minutes: 30
---

A string is an array of characters, with a few twists that vary by language: how characters are encoded, whether strings can be changed in place, and how expensive it is to build them piece by piece.

## Characters are numbers

Every character is stored as a number. In **ASCII**, `'A'` is 65, `'a'` is 97 and `'0'` is 48. Letters and digits are consecutive, which gives you handy tricks:

| Trick | Meaning |
|---|---|
| `c - 'a'` | Position of a lowercase letter in the alphabet (0–25) |
| `c - '0'` | Value of a digit character (`'7'` → 7) |
| `'a' + i` | The `i`th lowercase letter |
| `c ^ 32` | Toggle the case of an ASCII letter |

Real text uses **Unicode**, which has over a million possible characters. Python 3, Java and JavaScript strings are Unicode; in C and C++, `char` is a single byte, so non-ASCII text (`é`, `中`, emoji) takes several bytes in UTF-8. Most algorithm problems use plain ASCII, but keep this in mind for real text.

:::code
```python
print(ord("a"), chr(97))                 # 97 a
print(ord("c") - ord("a"))               # 2
counts = [0] * 26
for ch in "banana":
    counts[ord(ch) - ord("a")] += 1      # letter frequencies in a fixed-size array
print(counts[:3])                        # [3, 1, 0]: a, b, c
```
```c
#include <stdio.h>

int main(void) {
    printf("%d %c\n", 'a', 97);          /* 97 a */
    int counts[26] = {0};
    for (const char *p = "banana"; *p; p++) counts[*p - 'a']++;
    printf("%d %d %d\n", counts[0], counts[1], counts[2]);   /* 3 1 0 */
    return 0;
}
```
```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    cout << int('a') << " " << char(97) << "\n";   // 97 a
    int counts[26] = {0};
    for (char ch : string("banana")) counts[ch - 'a']++;
    cout << counts[0] << " " << counts[1] << " " << counts[2] << "\n";   // 3 1 0
}
```
```java
public class Main {
    public static void main(String[] args) {
        System.out.println((int) 'a' + " " + (char) 97);   // 97 a
        int[] counts = new int[26];
        for (char ch : "banana".toCharArray()) counts[ch - 'a']++;
        System.out.println(counts[0] + " " + counts[1] + " " + counts[2]);   // 3 1 0
    }
}
```
```javascript
console.log("a".charCodeAt(0), String.fromCharCode(97));   // 97 a
const counts = new Array(26).fill(0);
for (const ch of "banana") counts[ch.charCodeAt(0) - 97]++;
console.log(counts.slice(0, 3));                            // [ 3, 1, 0 ]
```
:::

## Mutable or immutable?

| Language | Strings can be changed in place? | To build or edit a string |
|---|---|---|
| Python | No | Collect pieces in a list, then `"".join(parts)` |
| Java | No (`String`) | `StringBuilder` |
| JavaScript | No | Collect in an array and `join("")`, or `+=` (engines optimize it) |
| C | Yes (`char` arrays) | Write into a buffer; remember the `'\0'` terminator |
| C++ | Yes (`std::string`) | `s += ...` or `push_back` is amortized $O(1)$ |

**Immutable** means any "change" creates a brand-new string. So this innocent loop is $O(n^2)$ in Python and Java, because each `+=` copies everything built so far:

```python
s = ""
for word in words:
    s += word        # copies the whole string every time
```

## Building strings efficiently

:::code
```python
def build(n):
    parts = []
    for i in range(n):
        parts.append(str(i))
    return ",".join(parts)       # one O(total length) join at the end

print(build(5))   # 0,1,2,3,4
```
```c
#include <stdio.h>
#include <stdlib.h>

/* Writes "0,1,...,n-1" into a buffer that grows by doubling. */
char *build(int n) {
    size_t cap = 16, len = 0;
    char *buf = malloc(cap);
    buf[0] = '\0';
    for (int i = 0; i < n; i++) {
        char piece[16];
        int k = snprintf(piece, sizeof piece, i ? ",%d" : "%d", i);
        while (len + k + 1 > cap) {
            cap *= 2;
            buf = realloc(buf, cap);
        }
        for (int j = 0; j <= k; j++) buf[len + j] = piece[j];   /* copies the '\0' too */
        len += k;
    }
    return buf;   /* the caller must free() it */
}

int main(void) {
    char *s = build(5);
    printf("%s\n", s);   /* 0,1,2,3,4 */
    free(s);
    return 0;
}
```
```cpp
#include <iostream>
#include <string>
using namespace std;

string build(int n) {
    string s;
    for (int i = 0; i < n; i++) {
        if (i) s += ',';
        s += to_string(i);        // std::string is mutable: amortized O(1) per character
    }
    return s;
}

int main() { cout << build(5) << "\n"; }   // 0,1,2,3,4
```
```java
public class Main {
    static String build(int n) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(',');
            sb.append(i);
        }
        return sb.toString();
    }

    public static void main(String[] args) { System.out.println(build(5)); }   // 0,1,2,3,4
}
```
```javascript
function build(n) {
  const parts = [];
  for (let i = 0; i < n; i++) parts.push(String(i));
  return parts.join(",");
}

console.log(build(5));   // 0,1,2,3,4
```
:::

## Everyday string operations and their cost

| Operation | Python | C++ | Java | JavaScript | Cost |
|---|---|---|---|---|---|
| Length | `len(s)` | `s.size()` | `s.length()` | `s.length` | $O(1)$ (C's `strlen` is $O(n)$!) |
| Character `i` | `s[i]` | `s[i]` | `s.charAt(i)` | `s[i]` | $O(1)$ |
| Substring | `s[a:b]` | `s.substr(a, len)` | `s.substring(a, b)` | `s.slice(a, b)` | $O(\text{length})$ |
| Find | `s.find(t)` | `s.find(t)` | `s.indexOf(t)` | `s.indexOf(t)` | up to $O(n \cdot m)$ |
| Compare | `s == t` | `s == t` | `s.equals(t)` | `s === t` | $O(n)$ |
| Split | `s.split()` | manual or `stringstream` | `s.split(" ")` | `s.split(" ")` | $O(n)$ |

:::warning Java: == is not equality
In Java, `s == t` checks whether two variables point to the **same object**, not whether the text is equal. Always use `s.equals(t)`. In C, compare with `strcmp(s, t) == 0`.
:::

```playground Anagram check two ways
def is_anagram_sort(a, b):          # O(n log n)
    return sorted(a) == sorted(b)

def is_anagram_count(a, b):         # O(n): count letters in a fixed array
    if len(a) != len(b):
        return False
    counts = [0] * 26
    for x, y in zip(a, b):
        counts[ord(x) - 97] += 1
        counts[ord(y) - 97] -= 1
    return all(c == 0 for c in counts)

for a, b in [("listen", "silent"), ("rat", "car"), ("anagram", "nagaram")]:
    print(a, b, is_anagram_sort(a, b), is_anagram_count(a, b))
```

```quiz
? Why is `s += word` in a loop O(n²) in Python and Java?
+ Strings are immutable, so each += copies everything built so far
- Concatenation must search the string first
- Loops over strings are always quadratic
> Use a list and join (Python) or StringBuilder (Java).

? In Java, how should you check whether two strings contain the same text?
- s == t
+ s.equals(t)
- s.compareTo(t) == 1
> == compares object identity, not contents.

? What does `c - '0'` give for the character '7'?
- 55
+ 7
- '7'
> Digit characters are consecutive, starting at '0' (48).
```
