---
title: The Benchmark Lab
difficulty: Beginner
time: 4–6 hours
summary: Build a small benchmarking tool in your language that times functions on growing inputs, estimates their complexity from the measurements, and produces a report comparing your predictions with reality.
---

Big O is a prediction. In this project you'll test your predictions against real measurements, and learn to spot an accidental $O(n^2)$ before it reaches production.

## What you'll build

A command-line tool that:

1. Runs a function on inputs of size $n, 2n, 4n, 8n, \dots$
2. Times each run (repeating small ones to get a stable measurement)
3. Estimates the growth rate from the timings
4. Prints a table, and optionally saves a CSV you can chart

## Timing code in each language

:::code
```python
import time

def time_it(f, arg, repeats=3):
    best = float("inf")
    for _ in range(repeats):
        t = time.perf_counter()
        f(arg)
        best = min(best, time.perf_counter() - t)
    return best
```
```c
#include <time.h>

double now_seconds(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return ts.tv_sec + ts.tv_nsec / 1e9;
}

double time_it(void (*f)(int), int n) {
    double t = now_seconds();
    f(n);
    return now_seconds() - t;
}
```
```cpp
#include <chrono>
#include <functional>

double timeIt(const std::function<void(int)>& f, int n) {
    auto t = std::chrono::steady_clock::now();
    f(n);
    std::chrono::duration<double> d = std::chrono::steady_clock::now() - t;
    return d.count();
}
```
```java
import java.util.function.IntConsumer;

class Bench {
    static double timeIt(IntConsumer f, int n) {
        long t = System.nanoTime();
        f.accept(n);
        return (System.nanoTime() - t) / 1e9;
    }
}
```
```javascript
function timeIt(f, n) {
  const t = performance.now();
  f(n);
  return (performance.now() - t) / 1000;
}
```
:::

## Estimating the growth rate

If doubling $n$ multiplies the time by about 2, the code is probably $O(n)$; by about 4, $O(n^2)$; by about 8, $O(n^3)$; by a bit more than 2, $O(n \log n)$; and if the time barely changes, $O(1)$ or $O(\log n)$. More precisely, the exponent is roughly $\log_2(t_{2n} / t_n)$.

## Requirements

- [ ] A `benchmark(f, sizes)` function that times `f` on each size, repeating fast runs and keeping the best time
- [ ] At least six functions benchmarked: one each of $O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$, $O(n^2)$, plus one "mystery" function from the lessons
- [ ] For each, your **prediction** written down before running, then the measured ratios and the estimated exponent
- [ ] One example of a hidden $O(n^2)$ from your language (for example, inserting at the front of a dynamic array, or building a string with `+=` in a loop) and its fixed $O(n)$ version, with timings
- [ ] A results table in the README with an explanation of any prediction that turned out wrong

## Quality checklist

- [ ] Inputs are generated before timing starts, so you're not timing the setup
- [ ] Compiled languages are built with optimizations on (`-O2`), and results are used (printed or summed) so the compiler can't skip the work
- [ ] Very fast runs are repeated so timer resolution doesn't dominate

## Stretch goals

- [ ] Plot time against $n$ on log-log axes: a straight line's slope is the exponent
- [ ] Benchmark the same algorithm in two languages and compare the constant factors
- [ ] Measure memory too, and compare the recursive and iterative sum from the space lesson
