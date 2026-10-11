---
title: Vectorization, Broadcasting and Aggregation
minutes: 35
---

The secret to fast numerical Python is **vectorization**: replacing Python loops with whole-array operations. This lesson covers the three tools that make it possible.

## Element-wise operations

Arithmetic and maths functions apply to every element:

```python
x = np.array([1.0, 2.0, 3.0])
y = np.array([10.0, 20.0, 30.0])

x + y           # [11. 22. 33.]
x * y           # [10. 40. 90.]
np.sqrt(x)
np.exp(x)       # e^x for each element
np.log(y)
np.maximum(0, x - 2)   # ReLU! [0. 0. 1.]
```

## Aggregations and the axis argument

Aggregations reduce an array to fewer numbers: `sum`, `mean`, `std`, `min`, `max`, `argmax`…

```python
X = np.array([[1, 2, 3],
              [4, 5, 6]])

X.sum()             # 21        everything
X.sum(axis=0)       # [5 7 9]   down the rows → one value per column
X.sum(axis=1)       # [ 6 15]   across the columns → one value per row
X.mean(axis=0)      # the average of each feature
np.argmax([0.1, 0.7, 0.2])   # 1 → the index of the largest value
```

:::tip Remembering axis
`axis=0` collapses the rows (the first dimension), leaving one result per column. `axis=1` collapses the columns. Think: "the axis you name is the one that disappears."
:::

`argmax` is how a classifier picks its answer: the model outputs a score per class, and the prediction is the index of the highest score.

## Broadcasting

**Broadcasting** lets NumPy combine arrays of different shapes by stretching the smaller one, without copying data:

```python
X = np.array([[1, 2, 3],
              [4, 5, 6]])        # shape (2, 3)

X + 10                          # the scalar is applied to every element
X - X.mean(axis=0)              # (2, 3) - (3,) → subtract each column's mean from that column
```

The rule: compare shapes from the right. Two dimensions are compatible if they're **equal** or one of them is **1**.

| Shape A | Shape B | Result |
|---|---|---|
| (2, 3) | (3,) | (2, 3) ✅ |
| (2, 3) | (2, 1) | (2, 3) ✅ |
| (2, 3) | (2,) | ❌ error: 3 vs 2 |

Use `keepdims=True` or `[:, None]` to add a size-1 dimension when you need to broadcast per row:

```python
row_sums = X.sum(axis=1, keepdims=True)   # shape (2, 1)
X / row_sums                              # each row now sums to 1
```

## Standardization: your first preprocessing step

Many ML algorithms work best when every feature has mean 0 and standard deviation 1. With broadcasting, that's one line:

$$z = \frac{x - \mu}{\sigma}$$

```python
X_std = (X - X.mean(axis=0)) / X.std(axis=0)
```

## How much faster is it?

```playground Loops vs vectorization
import numpy as np
import time

rng = np.random.default_rng(0)
a = rng.random(1_000_000)
b = rng.random(1_000_000)

t = time.perf_counter()
out = [a[i] * b[i] for i in range(len(a))]
loop_time = time.perf_counter() - t

t = time.perf_counter()
out = a * b
vec_time = time.perf_counter() - t

print(f"Python loop: {loop_time*1000:.1f} ms")
print(f"NumPy:       {vec_time*1000:.2f} ms  ({loop_time/vec_time:.0f}× faster)")

# Standardize a feature matrix with broadcasting
X = rng.normal(loc=[50, 0.5, 1000], scale=[10, 0.1, 300], size=(500, 3))
X_std = (X - X.mean(axis=0)) / X.std(axis=0)
print("means after:", X_std.mean(axis=0).round(3))
print("stds after: ", X_std.std(axis=0).round(3))
```

## Softmax: putting it together

Classifiers turn raw scores (called **logits**) into probabilities with **softmax**:

$$\text{softmax}(z)_i = \frac{e^{z_i}}{\sum_j e^{z_j}}$$

```python
def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)    # subtract the max for numerical stability
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

softmax(np.array([2.0, 1.0, 0.1]))   # [0.659 0.242 0.099]
```

That uses element-wise ops, an aggregation along an axis, and broadcasting in four lines. You'll meet softmax again in neural networks and transformers.

:::exercise Practice
1. Given scores of shape `(4, 3)` (4 examples, 3 classes), use `argmax` to get a predicted class for each example.
2. Min-max scale each column of a matrix to the range 0–1 using broadcasting.
3. Compute the Euclidean distance from one point `p` (shape `(2,)`) to 100 points `P` (shape `(100, 2)`) without a loop.
:::

```quiz
? For X of shape (100, 5), what's the shape of `X.mean(axis=0)`?
+ (5,)
- (100,)
- (100, 5)
> axis=0 collapses the 100 rows, leaving one mean per feature.

? Can shapes (4, 3) and (4,) broadcast together?
- Yes, always
+ No: comparing from the right, 3 and 4 don't match and neither is 1
- Only for addition
> Reshape to (4, 1) to broadcast per row.

? Why subtract the max inside softmax?
- It changes the result to be more accurate
+ It prevents overflow in exp() without changing the output
- It makes the probabilities sum to 1
> Softmax is unchanged by subtracting a constant, and smaller exponents can't overflow.
```
