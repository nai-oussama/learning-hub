---
title: Variables, Types and Operators
minutes: 25
---

Programs work with **values**: numbers, text, true/false. A **variable** is a name that points to a value so you can use it later.

## Variables

```python
learning_rate = 0.01
model_name = "gpt-mini"
epochs = 10
is_training = True
```

- Create a variable by assigning with `=`. There's no `let` or `var`.
- Names use `snake_case`: lowercase words joined by underscores.
- Variables can be reassigned, even to a different type. Python is **dynamically typed**.

## The core types

| Type | Example | What it holds |
|---|---|---|
| `int` | `42`, `-7` | Whole numbers (any size) |
| `float` | `3.14`, `1e-3` | Decimal numbers |
| `str` | `"hello"` | Text |
| `bool` | `True`, `False` | Yes/no |
| `None` | `None` | "No value" |

Use `type()` to check what you have:

```python
type(42)        # <class 'int'>
type(0.5)       # <class 'float'>
type("hi")      # <class 'str'>
```

## Arithmetic

```python
7 + 2    # 9
7 - 2    # 5
7 * 2    # 14
7 / 2    # 3.5   ← true division always gives a float
7 // 2   # 3     ← floor division
7 % 2    # 1     ← remainder (modulo)
7 ** 2   # 49    ← power
```

:::warning Floats are approximate
`0.1 + 0.2` gives `0.30000000000000004`. Computers store decimals in binary, so tiny rounding errors appear. This matters in ML: never compare floats with `==`. Use `abs(a - b) < 1e-9` or `math.isclose(a, b)`.
:::

## Strings

```python
name = "Ada"
greeting = "Hello, " + name           # concatenation
shout = name.upper()                  # 'ADA'
length = len(name)                    # 3
first = name[0]                       # 'A'   (indexing starts at 0)
last = name[-1]                       # 'a'   (negative counts from the end)
part = "transformer"[0:5]             # 'trans' (slicing: start up to, not including, end)
```

**f-strings** are the easiest way to build text from values. Put `f` before the quotes and expressions in `{}`:

```python
accuracy = 0.9234
epoch = 3
print(f"Epoch {epoch}: accuracy = {accuracy:.2%}")   # Epoch 3: accuracy = 92.34%
print(f"Loss: {0.123456:.3f}")                       # Loss: 0.123
```

## Comparisons and booleans

```python
5 > 3          # True
5 == 5         # True  (== compares; = assigns)
5 != 3         # True
"a" < "b"      # True  (alphabetical)

loss = 0.04
done = loss < 0.05 and epoch >= 3   # and, or, not
```

## Converting between types

```python
int("42")       # 42
float("3.5")    # 3.5
str(100)        # '100'
int(3.99)       # 3   (truncates, doesn't round)
round(3.99)     # 4
```

```playground Types lab
dataset_size = 60_000          # underscores make big numbers readable
batch_size = 128
batches_per_epoch = dataset_size // batch_size
leftover = dataset_size % batch_size

print(f"{batches_per_epoch} full batches, {leftover} samples left over")
print(type(dataset_size), type(0.001), type("adam"), type(True))
print(0.1 + 0.2, 0.1 + 0.2 == 0.3)

import math
print(math.isclose(0.1 + 0.2, 0.3))

model = "transformer"
print(model.upper(), len(model), model[:5], model[-6:])
```

:::exercise Practice
1. A model has 7 billion parameters stored as 16-bit floats (2 bytes each). Compute its size in gigabytes (1 GB = 1e9 bytes) and print it with an f-string to one decimal place.
2. Given `text = "Machine Learning"`, print it reversed (hint: slicing with a step, `[::-1]`).
3. Convert the string `"0.85"` to a float, multiply by 100 and print `"85.0%"`.
:::

```quiz
? What does `7 / 2` give in Python 3?
- 3
+ 3.5
- 3.0
> / is always true division and returns a float. Use // for floor division.

? What is `"python"[1:4]`?
+ 'yth'
- 'pyth'
- 'ytho'
> Slices include the start index and stop before the end index.

? Why shouldn't you compare floats with `==`?
- Python doesn't allow it
+ Floats carry tiny rounding errors, so equal-looking values can differ
- It's slower than other comparisons
> 0.1 + 0.2 == 0.3 is False. Compare with a tolerance instead.
```
