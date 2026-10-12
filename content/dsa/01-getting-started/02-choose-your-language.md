---
title: Choose and Set Up Your Language
minutes: 30
---

You can learn everything in this course in any of the five languages. This lesson helps you choose one, set it up, and learn the handful of language features you'll use in every problem.

## Which language should you pick?

| Language | Strengths for DSA | Watch out for |
|---|---|---|
| **Python** | Shortest code, huge standard library, easiest to read. The default in many interviews | Slower; integers never overflow (which hides bugs you'd hit elsewhere) |
| **C** | Shows exactly what happens in memory. Nothing is hidden | No built-in dynamic arrays, hash maps or sorting by key; you build them yourself |
| **C++** | Fast, with a powerful standard library (STL). The favourite of competitive programmers | Large language; error messages can be long |
| **Java** | Strong typing, rich collections, common in university courses and big companies | Verbose; primitives vs objects (`int` vs `Integer`) |
| **JavaScript** | Runs everywhere, good if you're a web developer | No built-in heap or ordered map; numbers are 64-bit floats |

:::tip Our recommendation
If you're unsure, pick **Python** for interviews and fast learning, or **C++** if you want speed and competitive programming. Learning in **C** is excellent for understanding memory, and you can always switch later: the algorithms don't change.
:::

## Install and run

Use VS Code (or any editor) with the extension for your language. Then:

```bash
# Python 3.11+ (python.org or: brew install python)
python3 solution.py

# C (gcc or clang; on macOS: xcode-select --install; on Windows: MSYS2 or WSL)
gcc -std=c11 -Wall -O2 solution.c -o solution && ./solution

# C++ (g++ or clang++)
g++ -std=c++17 -Wall -O2 solution.cpp -o solution && ./solution

# Java 17+ (adoptium.net or: brew install openjdk)
javac Main.java && java Main          # or simply: java Main.java

# JavaScript (Node.js 18+ from nodejs.org)
node solution.js
```

:::warning Turn on warnings
Always compile C and C++ with `-Wall`. Many bugs (using a variable before setting it, comparing signed and unsigned numbers) show up as warnings long before they become mysterious wrong answers.
:::

## Reading input and printing output

Coding platforms and competitions give you input on **standard input** and read your answer from **standard output**. Here's the standard pattern: read whitespace-separated integers and print their sum.

:::code
```python
import sys

def main():
    data = sys.stdin.read().split()
    nums = list(map(int, data))
    print(sum(nums))

main()
```
```c
#include <stdio.h>

int main(void) {
    long long sum = 0;
    int x;
    while (scanf("%d", &x) == 1) sum += x;
    printf("%lld\n", sum);
    return 0;
}
```
```cpp
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);   // makes cin/cout fast
    cin.tie(nullptr);
    long long sum = 0;
    int x;
    while (cin >> x) sum += x;
    cout << sum << "\n";
}
```
```java
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        long sum = 0;
        String line;
        while ((line = in.readLine()) != null) {
            StringTokenizer st = new StringTokenizer(line);
            while (st.hasMoreTokens()) sum += Integer.parseInt(st.nextToken());
        }
        System.out.println(sum);
    }
}
```
```javascript
const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
const nums = data.map(Number);
console.log(nums.reduce((a, b) => a + b, 0));
```
:::

Notice `long long` in C and C++ and `long` in Java: a sum of many `int`s can **overflow** 32 bits (about ±2.1 billion). Python's integers grow as needed, and JavaScript's numbers are exact up to $2^{53}$.

## Your language's toolbox

You'll use these building blocks in almost every problem. Bookmark this table; each one gets its own module later.

| Structure | Python | C | C++ | Java | JavaScript |
|---|---|---|---|---|---|
| Dynamic array | `list` | build it (module 4) | `vector<T>` | `ArrayList<T>` | `Array` |
| Hash map | `dict` | build it (module 5) | `unordered_map<K,V>` | `HashMap<K,V>` | `Map` |
| Hash set | `set` | build it | `unordered_set<T>` | `HashSet<T>` | `Set` |
| Stack | `list` (`append`/`pop`) | array + top index | `stack<T>` or `vector` | `ArrayDeque<T>` | `Array` (`push`/`pop`) |
| Queue | `collections.deque` | circular array | `queue<T>` / `deque<T>` | `ArrayDeque<T>` | array + head index |
| Priority queue | `heapq` | build it (module 10) | `priority_queue<T>` | `PriorityQueue<T>` | build it (module 10) |
| Ordered map | `sortedcontainers` (3rd party) | build it | `map<K,V>` | `TreeMap<K,V>` | none built in |
| Sort | `sorted(a)`, `a.sort()` | `qsort` | `sort(a.begin(), a.end())` | `Arrays.sort(a)` | `a.sort((x, y) => x - y)` |

:::warning JavaScript's default sort
`[10, 9, 1].sort()` gives `[1, 10, 9]` because JavaScript sorts as **strings** by default. Always pass a comparator for numbers: `a.sort((x, y) => x - y)`.
:::

## Sorting in every language

Sorting with a custom order comes up constantly. Here's sorting people by age, then by name:

:::code
```python
people = [("Lina", 31), ("Omar", 25), ("Ana", 31)]
people.sort(key=lambda p: (p[1], p[0]))
print(people)   # [('Omar', 25), ('Ana', 31), ('Lina', 31)]
```
```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { const char *name; int age; } Person;

int by_age_then_name(const void *a, const void *b) {
    const Person *p = a, *q = b;
    if (p->age != q->age) return (p->age > q->age) - (p->age < q->age);
    return strcmp(p->name, q->name);
}

int main(void) {
    Person people[] = {{"Lina", 31}, {"Omar", 25}, {"Ana", 31}};
    qsort(people, 3, sizeof(Person), by_age_then_name);
    for (int i = 0; i < 3; i++) printf("%s %d\n", people[i].name, people[i].age);
    return 0;
}
```
```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    vector<pair<string, int>> people = {{"Lina", 31}, {"Omar", 25}, {"Ana", 31}};
    sort(people.begin(), people.end(), [](const auto& a, const auto& b) {
        if (a.second != b.second) return a.second < b.second;
        return a.first < b.first;
    });
    for (auto& [name, age] : people) cout << name << " " << age << "\n";
}
```
```java
import java.util.*;

public class Main {
    record Person(String name, int age) {}

    public static void main(String[] args) {
        List<Person> people = new ArrayList<>(List.of(
            new Person("Lina", 31), new Person("Omar", 25), new Person("Ana", 31)));
        people.sort(Comparator.comparingInt(Person::age).thenComparing(Person::name));
        System.out.println(people);
    }
}
```
```javascript
const people = [["Lina", 31], ["Omar", 25], ["Ana", 31]];
people.sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
console.log(people);   // [ [ 'Omar', 25 ], [ 'Ana', 31 ], [ 'Lina', 31 ] ]
```
:::

In C, the comparator returns a negative number, zero or a positive number. The `(a > b) - (a < b)` trick does this without the overflow you'd risk with `a - b`.

:::exercise Set up your environment
1. Install your chosen language and run the "sum of numbers" program above with your own input: `echo "3 4 5" | python3 sum.py` (or the equivalent).
2. Make a folder called `dsa-practice` with a subfolder per module. You'll fill it as you go.
3. Write a program that reads numbers and prints the largest one, without using a built-in `max`.
:::

```quiz
? Why do the C, C++ and Java examples sum into a `long long` or `long`?
- It makes the program faster
+ A sum of many 32-bit ints can overflow
- Integers can't be printed directly
> 32-bit ints overflow just past 2.1 billion. 64-bit integers go far beyond that.

? What does `[10, 9, 1].sort()` return in JavaScript?
- [1, 9, 10]
+ [1, 10, 9]
- [10, 9, 1]
> Without a comparator, JavaScript compares the values as strings.

? Which language gives you a hash map and a priority queue without writing them yourself?
- C
- JavaScript
+ Java
> Java has HashMap and PriorityQueue. C has neither; JavaScript has Map but no heap.
```
