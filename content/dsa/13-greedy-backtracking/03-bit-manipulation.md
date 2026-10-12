---
title: Bit Manipulation
minutes: 30
---

Integers are stored as bits, and operating on those bits directly gives some of the fastest, most elegant solutions in programming: sets of up to 64 items in a single number, parity checks, and tricks that look like magic until you see the binary.

## The operators

| Operator | Name | Example (with 6 = `0110`, 3 = `0011`) |
|---|---|---|
| `a & b` | AND: 1 where both are 1 | `6 & 3 = 2` (`0010`) |
| `a \| b` | OR: 1 where either is 1 | `6 \| 3 = 7` (`0111`) |
| `a ^ b` | XOR: 1 where they differ | `6 ^ 3 = 5` (`0101`) |
| `~a` | NOT: flip every bit | `~6 = -7` (two's complement) |
| `a << k` | Shift left: multiply by $2^k$ | `3 << 2 = 12` |
| `a >> k` | Shift right: divide by $2^k$ (rounding down) | `12 >> 2 = 3` |

## Language differences that bite

| Language | Integer width | Watch out for |
|---|---|---|
| Python | Unlimited | Negative numbers behave as if they had infinitely many leading 1s; mask with `& 0xFFFFFFFF` to emulate 32 bits |
| C / C++ | Fixed (`int` is usually 32 bits) | Shifting by ≥ the width, or shifting negatives, is undefined or implementation-defined: use `unsigned` for bit tricks; use `1ULL << k` for $k \ge 31$ |
| Java | Fixed (`int` 32, `long` 64) | `>>` keeps the sign, `>>>` fills with zeros; use `1L << k` for 64-bit masks |
| JavaScript | Bitwise operators work on **32-bit** signed integers | `x >>> 0` gives the unsigned value; use `BigInt` for wider masks |

## Tricks worth knowing

:::code
```python
x = 0b10110100                     # 180

print(x & 1)                       # 0: lowest bit (is x odd?)
print((x >> 3) & 1)                # 0: bit 3
print(x | (1 << 3))                # 188: set bit 3
print(x & ~(1 << 2))               # 176: clear bit 2
print(x ^ (1 << 0))                # 181: toggle bit 0
print(x & (x - 1))                 # 176: clear the lowest set bit
print(x & -x)                      # 4: isolate the lowest set bit
print(bin(x).count("1"))           # 4: number of set bits (Python 3.10+: x.bit_count())
print(x > 0 and x & (x - 1) == 0)  # False: is x a power of two?
```
```c
#include <stdio.h>

int main(void) {
    unsigned x = 180;                          /* 0b10110100 */
    printf("%u\n", x & 1);                     /* 0 */
    printf("%u\n", x | (1u << 3));             /* 188 */
    printf("%u\n", x & ~(1u << 2));            /* 176 */
    printf("%u\n", x & (x - 1));               /* 176 */
    printf("%u\n", x & -x);                    /* 4 */
    printf("%d\n", __builtin_popcount(x));     /* 4 (GCC/Clang built-in) */
    printf("%d\n", x && !(x & (x - 1)));       /* 0: not a power of two */
    return 0;
}
```
```cpp
#include <bitset>
#include <iostream>

int main() {
    unsigned x = 180;
    std::cout << (x & 1) << "\n";                       // 0
    std::cout << (x | (1u << 3)) << "\n";               // 188
    std::cout << (x & (x - 1)) << "\n";                 // 176
    std::cout << (x & -x) << "\n";                      // 4
    std::cout << std::bitset<32>(x).count() << "\n";    // 4
    std::cout << std::bitset<8>(x) << "\n";             // 10110100
}
```
```java
public class Main {
    public static void main(String[] args) {
        int x = 180;
        System.out.println(x & 1);                  // 0
        System.out.println(x | (1 << 3));           // 188
        System.out.println(x & (x - 1));            // 176
        System.out.println(x & -x);                 // 4
        System.out.println(Integer.bitCount(x));    // 4
        System.out.println(Integer.toBinaryString(x));   // 10110100
        System.out.println(-8 >> 1);                // -4: sign-preserving
        System.out.println(-8 >>> 28);              // 15: zero-filling
    }
}
```
```javascript
const x = 180;
console.log(x & 1);                 // 0
console.log(x | (1 << 3));          // 188
console.log(x & (x - 1));           // 176
console.log(x & -x);                // 4
console.log(x.toString(2));         // 10110100
console.log(1 << 31);               // -2147483648: JavaScript bitwise ops are 32-bit signed
console.log((1 << 31) >>> 0);       // 2147483648
```
:::

**Why does `x & (x - 1)` clear the lowest set bit?** Subtracting 1 flips the lowest 1 to 0 and all the 0s below it to 1s. ANDing with the original keeps everything above that bit and zeroes the rest. Repeating it until `x` is 0 counts the set bits in as many steps as there are ones.

## XOR: the cancelling operator

XOR has three properties that make it surprisingly useful: $a \oplus a = 0$, $a \oplus 0 = a$, and order doesn't matter. So XORing a list where every value appears twice except one leaves exactly that one. You saw it in module 2's Missing Number; this module's problems use it again.

## A set in a single integer

With $n \le 64$ items, bit `i` can mean "item `i` is in the set". Union is `|`, intersection is `&`, and looping `mask` from `0` to `2^n - 1` visits **every subset**:

```playground Every subset with bitmasks
items = ["a", "b", "c"]
n = len(items)
for mask in range(1 << n):
    subset = [items[i] for i in range(n) if mask >> i & 1]
    print(f"{mask:03b}", subset)
```

This is the foundation of the bitmask DP from module 12 (travelling salesman), and a compact alternative to recursive subset generation when $n$ is small.

```quiz
? What does x & (x − 1) do?
+ Clears the lowest set bit of x
- Doubles x
- Sets the lowest bit of x
> Subtracting 1 flips the lowest 1 and the zeros below it.

? In Java, what's the difference between >> and >>>?
+ >> keeps the sign bit; >>> shifts in zeros
- There is none
- >>> is a rotation
> -8 >> 1 is -4, while -8 >>> 1 is a large positive number.

? Every number in a list appears twice except one. What's the fastest way to find it?
- Sort and scan
- Count with a hash map
+ XOR all the numbers together
> Pairs cancel to 0, leaving the single number: O(n) time, O(1) space.
```
