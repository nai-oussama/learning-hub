---
title: NumPy Arrays
minutes: 35
---

**NumPy** is the foundation of scientific Python. pandas, scikit-learn and PyTorch are all built on its central idea: the **n-dimensional array** (`ndarray`), a grid of numbers of the same type stored in one block of memory.

## Why not just use lists?

```python
import numpy as np

prices = [10.0, 20.0, 30.0]
# lists: prices * 2 → [10.0, 20.0, 30.0, 10.0, 20.0, 30.0]  (repeats the list!)
# you'd need a loop: [p * 2 for p in prices]

arr = np.array(prices)
arr * 2         # array([20., 40., 60.])  ← maths on every element at once
```

NumPy operations run in compiled C, often **10–100× faster** than a Python loop. In ML you'll process millions of numbers, so this matters.

## Creating arrays

```python
np.array([1, 2, 3])                 # from a list
np.zeros((2, 3))                    # 2 rows × 3 columns of 0.0
np.ones(5)
np.arange(0, 10, 2)                 # like range: [0 2 4 6 8]
np.linspace(0, 1, 5)                # 5 evenly spaced: [0. 0.25 0.5 0.75 1.]
np.eye(3)                           # 3×3 identity matrix

rng = np.random.default_rng(seed=42)   # reproducible randomness
rng.random((2, 2))                     # uniform in [0, 1)
rng.normal(loc=0, scale=1, size=1000)  # standard normal samples
```

:::tip Always seed your randomness
Passing a `seed` makes "random" results reproducible. Your experiments give the same numbers every run, so you can tell whether a change really helped.
:::

## Shape, dimensions and dtype

```python
X = np.array([[1, 2, 3],
              [4, 5, 6]])
X.shape      # (2, 3)   → 2 rows, 3 columns
X.ndim       # 2
X.size       # 6
X.dtype      # int64
```

In ML, data usually lives in a 2-D array `X` of shape `(n_samples, n_features)`: one row per example, one column per feature. A batch of colour images is 4-D: `(batch, height, width, channels)`.

## Indexing and slicing

```python
X[0, 1]         # row 0, column 1 → 2
X[1]            # the whole second row → [4 5 6]
X[:, 0]         # every row, column 0 → [1 4]
X[:, 1:]        # every row, columns 1 onward
X[-1, -1]       # last element → 6
```

**Boolean masks** select elements that match a condition. This is incredibly useful for filtering data:

```python
scores = np.array([0.2, 0.9, 0.55, 0.7])
scores > 0.5              # [False  True  True  True]
scores[scores > 0.5]      # [0.9  0.55 0.7 ]
```

## Reshaping

```python
a = np.arange(12)         # shape (12,)
a.reshape(3, 4)           # shape (3, 4)
a.reshape(-1, 2)          # -1 means "work it out": shape (6, 2)
a.reshape(3, 4).T         # transpose: shape (4, 3)
```

Images are often flattened before going into a simple model: a 28×28 image becomes a vector of 784 numbers with `img.reshape(-1)`.

```playground Arrays lab
import numpy as np

rng = np.random.default_rng(0)

# A fake dataset: 6 students × 3 features (hours studied, hours slept, coffees)
X = rng.integers(0, 10, size=(6, 3))
print("X =\n", X)
print("shape:", X.shape, "dtype:", X.dtype)

print("first student:", X[0])
print("hours studied (column 0):", X[:, 0])
print("students who studied > 5 hours:\n", X[X[:, 0] > 5])

# Vectorized maths: no loops
print("total hours per student:", X[:, 0] + X[:, 1])
print("as floats scaled 0-1:\n", (X / 9).round(2))
```

:::exercise Practice
1. Create a 5×5 array of the numbers 1–25 using `arange` and `reshape`. Select its centre 3×3 block.
2. Generate 1,000 samples from a normal distribution with mean 170 and standard deviation 10 (heights in cm). How many are above 190?
3. Turn a 4×4×3 array (a tiny RGB image) into a flat vector. What's its length?
:::

```quiz
? What does `X.shape` return for 100 samples with 8 features?
+ (100, 8)
- (8, 100)
- 800
> The convention is (n_samples, n_features).

? What does `arr[arr > 0]` do?
- Sets negative values to 0
+ Returns only the elements greater than 0
- Returns True or False
> A boolean mask selects matching elements.

? In `a.reshape(-1, 4)`, what does -1 mean?
- Reverse the array
+ Let NumPy calculate that dimension from the array's size
- Take the last 4 elements
> NumPy infers the missing dimension so the total size stays the same.
```
