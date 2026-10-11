---
title: Functions
minutes: 30
---

A **function** is a named, reusable block of code. In ML you'll write functions for loading data, computing metrics, running a training step… Good functions keep big projects manageable.

## Defining and calling

```python
def mean(values):
    """Return the average of a list of numbers."""
    return sum(values) / len(values)

print(mean([2, 4, 6]))   # 4.0
```

- `def` starts the definition; the body is indented.
- `return` sends a value back and exits. A function without `return` returns `None`.
- The triple-quoted string under the `def` is a **docstring**. Editors show it when you hover the function.

## Parameters: defaults and keywords

```python
def train(model, epochs=10, lr=0.001, verbose=False):
    ...

train("cnn")                         # uses the defaults
train("cnn", epochs=50)              # keyword argument: clear and order-independent
train("cnn", lr=3e-4, verbose=True)
```

Keyword arguments make calls readable. You'll see them everywhere in ML libraries: `LogisticRegression(C=1.0, max_iter=500)`.

:::warning Never use a mutable default
`def add(item, items=[])` shares the same list between every call. Use `items=None` and create the list inside: `if items is None: items = []`.
:::

## Returning several values

Return a tuple, then **unpack** it:

```python
def min_max(values):
    return min(values), max(values)

low, high = min_max([3, 9, 1, 7])
```

## Type hints

Type hints document what a function expects. Python doesn't enforce them, but editors and tools like `mypy` use them to catch bugs:

```python
def accuracy(predictions: list[int], labels: list[int]) -> float:
    correct = sum(p == y for p, y in zip(predictions, labels))
    return correct / len(labels)
```

## Scope

Variables created inside a function only exist inside it. Functions can read outer variables, but should get their inputs through parameters. That keeps them predictable and easy to test.

## Functions are values

You can pass functions to other functions. This is how you'll customize sorting, plug in a loss function, or pass an activation function to a layer:

```python
def relu(x):
    return max(0.0, x)

def apply(fn, values):
    return [fn(v) for v in values]

apply(relu, [-2, -0.5, 0, 1.5])     # [0.0, 0.0, 0.0, 1.5]
```

A **lambda** is a tiny anonymous function, handy for one-off keys:

```python
runs = [("run-a", 0.82), ("run-b", 0.91), ("run-c", 0.77)]
best_first = sorted(runs, key=lambda r: r[1], reverse=True)
```

## *args and **kwargs

You'll see these in library code. `*args` collects extra positional arguments into a tuple; `**kwargs` collects extra keyword arguments into a dict:

```python
def log(message, *args, **kwargs):
    print(message, args, kwargs)

log("metrics", 0.9, 0.8, epoch=3, split="val")
# metrics (0.9, 0.8) {'epoch': 3, 'split': 'val'}
```

```playground Metrics toolkit
def mean(values: list[float]) -> float:
    return sum(values) / len(values)

def accuracy(preds: list[int], labels: list[int]) -> float:
    return sum(p == y for p, y in zip(preds, labels)) / len(labels)

def mse(preds: list[float], targets: list[float]) -> float:
    """Mean squared error: the average of the squared differences."""
    return mean([(p - t) ** 2 for p, t in zip(preds, targets)])

print(accuracy([1, 0, 1, 1, 0], [1, 0, 0, 1, 0]))   # 0.8
print(mse([2.5, 0.0, 2.1], [3.0, -0.5, 2.0]))

# Your turn: write mae() (mean absolute error) using abs()
```

:::exercise Practice
1. Write `normalize(values)` that rescales a list so the smallest value becomes 0 and the largest 1.
2. Write `clip(x, low=0.0, high=1.0)` that keeps a number within a range.
3. Write `precision(preds, labels)`: of all the times you predicted 1, what fraction were really 1?
:::

```quiz
? What does a function return if it has no return statement?
- 0
- An empty string
+ None
> Python functions return None by default.

? Why use keyword arguments like `train("cnn", epochs=50)`?
+ The call is self-explaining and the order of arguments doesn't matter
- They make the function run faster
- Python requires them for numbers
> Keyword arguments make long parameter lists readable.

? What's wrong with `def add(x, items=[])`?
- Lists can't be parameters
+ The same list is shared between calls, so values leak between them
- Default values must be numbers
> Default values are created once, when the function is defined.
```
