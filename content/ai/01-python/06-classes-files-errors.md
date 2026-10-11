---
title: Classes, Modules, Files and Errors
minutes: 40
---

This lesson covers the last four pieces you need before diving into data: **classes** (PyTorch models are classes), **modules** (organizing code), **files** (loading data) and **exceptions** (handling things going wrong).

## Classes

A **class** bundles data (**attributes**) and behaviour (**methods**). Each object made from a class is an **instance**:

```python
class LinearModel:
    def __init__(self, weight=0.0, bias=0.0):   # runs when you create an instance
        self.weight = weight
        self.bias = bias

    def predict(self, x):
        return self.weight * x + self.bias

    def __repr__(self):                           # how it prints
        return f"LinearModel(w={self.weight}, b={self.bias})"

model = LinearModel(weight=2.0, bias=1.0)
model.predict(3)       # 7.0
print(model)           # LinearModel(w=2.0, b=1.0)
```

`self` is the instance itself. Methods use it to read and change the object's data.

## Inheritance

A class can **inherit** from another, reusing its code and adding or overriding behaviour. In PyTorch every model inherits from `nn.Module`:

```python
class Model:
    def fit(self, X, y):
        raise NotImplementedError

class MeanModel(Model):
    """Always predicts the training mean. A useful baseline!"""
    def fit(self, X, y):
        self.mean_ = sum(y) / len(y)
        return self

    def predict(self, X):
        return [self.mean_ for _ in X]
```

:::tip The fit/predict convention
scikit-learn models all have `.fit(X, y)` and `.predict(X)`. Attributes learned during fitting end in an underscore (`coef_`, `mean_`). Learning this convention now pays off in module 6.
:::

## Dataclasses

For classes that mostly hold data, a `dataclass` writes `__init__` and `__repr__` for you:

```python
from dataclasses import dataclass

@dataclass
class TrainConfig:
    lr: float = 1e-3
    epochs: int = 10
    batch_size: int = 32

cfg = TrainConfig(epochs=50)
print(cfg)    # TrainConfig(lr=0.001, epochs=50, batch_size=32)
```

## Modules and imports

Any `.py` file is a **module**. Import code from the standard library, installed packages, or your own files:

```python
import math
from statistics import mean, stdev
import numpy as np                  # the community-standard alias
from my_project.metrics import accuracy   # your own module
```

Code under `if __name__ == "__main__":` only runs when the file is executed directly, not when it's imported.

## Reading and writing files

Always open files with `with`. It closes the file for you, even if an error happens:

```python
with open("notes.txt", "w") as f:
    f.write("epoch,loss\n1,0.9\n2,0.6\n")

with open("notes.txt") as f:
    for line in f:
        print(line.strip())
```

For structured data, use the `json` and `csv` modules, or pandas (next module). `pathlib` is the modern way to handle paths:

```python
import json
from pathlib import Path

Path("runs").mkdir(exist_ok=True)
Path("runs/config.json").write_text(json.dumps({"lr": 0.001}, indent=2))
config = json.loads(Path("runs/config.json").read_text())
```

## Exceptions

When something goes wrong, Python **raises an exception**. Catch the ones you expect with `try/except`:

```python
try:
    value = float("not a number")
except ValueError as e:
    print("Could not convert:", e)
```

Raise your own exceptions to reject bad input early, with a clear message:

```python
def batch_count(n_samples, batch_size):
    if batch_size <= 0:
        raise ValueError(f"batch_size must be positive, got {batch_size}")
    return -(-n_samples // batch_size)    # ceiling division
```

**Read tracebacks from the bottom up.** The last line says what went wrong; the lines above say where.

```playground Classes, files and errors together
from dataclasses import dataclass
import json

@dataclass
class Example:
    text: str
    label: int

class Dataset:
    def __init__(self, examples):
        self.examples = examples

    def __len__(self):                 # lets you call len(dataset)
        return len(self.examples)

    def __getitem__(self, i):          # lets you write dataset[i]
        return self.examples[i]

    def save(self, path):
        with open(path, "w") as f:
            json.dump([vars(e) for e in self.examples], f)

    @classmethod
    def load(cls, path):
        with open(path) as f:
            return cls([Example(**row) for row in json.load(f)])

ds = Dataset([Example("great film", 1), Example("dull plot", 0)])
ds.save("data.json")
loaded = Dataset.load("data.json")
print(len(loaded), loaded[0])

try:
    Dataset.load("missing.json")
except FileNotFoundError as e:
    print("Handled:", e)
```

`__len__` and `__getitem__` are exactly the methods a PyTorch `Dataset` needs. You've just written one.

:::exercise Practice
1. Add an `accuracy(preds)` method to `Dataset` that compares a list of predictions with the stored labels.
2. Write a `Counter` class with `add(word)` and `most_common(n)` methods.
3. Wrap `int(input_text)` in a function that returns `None` instead of crashing on bad input.
:::

```quiz
? What is `self` inside a method?
- The class itself
+ The particular instance the method was called on
- A reserved keyword for the parent class
> self lets a method read and change that object's attributes.

? Why open files with `with open(...) as f:`?
+ The file is closed automatically, even if an error occurs
- It's the only way to read files
- It makes reading faster
> The with block guarantees cleanup.

? Where should you start reading a Python traceback?
- At the top
+ At the bottom: the last line names the error
- In the middle
> The bottom line is the exception; the frames above show how you got there.
```
