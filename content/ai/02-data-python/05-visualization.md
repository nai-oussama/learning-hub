---
title: Visualizing Data with matplotlib
minutes: 30
---

A good chart shows you in seconds what a table hides: outliers, skew, clusters, a learning curve that's flattening out. **matplotlib** is Python's standard plotting library, and the one most other plotting tools build on.

## The basic pattern

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 4))   # a figure with one set of axes
ax.plot(x, y, label="train loss")
ax.set_xlabel("epoch")
ax.set_ylabel("loss")
ax.set_title("Training curve")
ax.legend()
plt.show()
```

Use the `fig, ax = plt.subplots()` style. It scales cleanly to grids of charts.

## The five charts you'll use most

| Question | Chart | matplotlib |
|---|---|---|
| How does a value change over time or steps? | Line | `ax.plot` |
| How is a single variable distributed? | Histogram | `ax.hist` |
| How do two variables relate? | Scatter | `ax.scatter` |
| How do categories compare? | Bar | `ax.bar` |
| How are values spread per group? | Box plot | `ax.boxplot` |

```playground Five essential charts
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import load_iris

rng = np.random.default_rng(1)
iris = load_iris()
X, y = iris.data, iris.target

fig, axes = plt.subplots(2, 2, figsize=(9, 7))

# 1. Line: a training curve
epochs = np.arange(1, 31)
train = 1.2 * np.exp(-epochs / 6) + 0.05 + rng.normal(0, 0.01, 30)
val = 1.2 * np.exp(-epochs / 7) + 0.15 + 0.004 * epochs + rng.normal(0, 0.02, 30)
axes[0, 0].plot(epochs, train, label="train")
axes[0, 0].plot(epochs, val, label="validation")
axes[0, 0].set(title="Loss curve", xlabel="epoch", ylabel="loss")
axes[0, 0].legend()

# 2. Histogram: distribution of one feature
axes[0, 1].hist(X[:, 2], bins=20, color="teal", edgecolor="white")
axes[0, 1].set(title="Petal length", xlabel="cm", ylabel="count")

# 3. Scatter: two features, coloured by class
for k, name in enumerate(iris.target_names):
    axes[1, 0].scatter(X[y == k, 2], X[y == k, 3], label=name, alpha=0.7)
axes[1, 0].set(title="Petals by species", xlabel="length", ylabel="width")
axes[1, 0].legend()

# 4. Bar: comparing categories
models = ["logreg", "tree", "forest", "boost"]
axes[1, 1].bar(models, [0.81, 0.78, 0.86, 0.88], color="slateblue")
axes[1, 1].set(title="Validation accuracy", ylim=(0.7, 0.9))

fig.tight_layout()
plt.show()
```

Look at the scatter plot: one species is completely separate and the other two overlap slightly. You can already guess a classifier will find this easy, but not perfect. That's what exploratory plots are for.

## Reading a loss curve

The line chart above is the one you'll look at most as an ML engineer:

- **Both curves falling:** the model is still learning. Train longer.
- **Training falls, validation rises:** the model is **overfitting**, memorizing instead of generalizing.
- **Both flat and high:** the model is **underfitting**. It's too simple or the learning rate is wrong.

## Chart hygiene

- Always label axes, with units.
- Start bar charts at zero unless you say otherwise, or small differences look huge.
- Use colour to encode meaning, not decoration.
- Save figures for reports with `fig.savefig("chart.png", dpi=150, bbox_inches="tight")`.

:::tip seaborn
**seaborn** builds on matplotlib and makes statistical charts one-liners: `sns.histplot`, `sns.scatterplot(hue=...)`, `sns.heatmap`. Learn matplotlib first; then seaborn will feel effortless.
:::

:::exercise Practice
1. Make a histogram of 10,000 samples from `rng.normal(0, 1)` and overlay a second from `rng.exponential(1)`. How do the shapes differ?
2. Plot `sigmoid(x) = 1 / (1 + exp(-x))` for x between −6 and 6. You'll meet this function many times.
3. Make a box plot of sepal width for each Iris species.
:::

```quiz
? Which chart best shows how a single feature is distributed?
- Line chart
+ Histogram
- Bar chart
> Histograms bucket values to show the shape of a distribution.

? Training loss keeps falling but validation loss starts rising. What's happening?
- Underfitting
+ Overfitting
- The learning rate is too small
> The model is memorizing training data instead of learning patterns that generalize.

? Why use `fig, ax = plt.subplots()`?
+ It gives explicit handles to the figure and axes, which scales to multi-chart layouts
- It's the only way to make a plot
- It makes plots render faster
> The object-oriented style keeps complex figures manageable.
```
