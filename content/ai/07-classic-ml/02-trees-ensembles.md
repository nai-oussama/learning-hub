---
title: Decision Trees, Random Forests and Boosting
minutes: 45
---

For tabular data (spreadsheets, databases, logs), tree-based models are usually the strongest choice. **Gradient-boosted trees** still win most competitions on that kind of data, often beating neural networks. This lesson builds up to them from a single tree.

## Decision trees

A **decision tree** asks a sequence of yes/no questions about the features:

```text
Is petal length < 2.45 cm?
├── yes → setosa
└── no → Is petal width < 1.75 cm?
         ├── yes → versicolor
         └── no  → virginica
```

To grow a tree, the algorithm tries every feature and every threshold, and picks the split that makes the resulting groups **purest**. Purity is usually measured with **Gini impurity**:

$$\text{Gini} = 1 - \sum_k p_k^2$$

where $p_k$ is the fraction of class $k$ in the group. A pure group scores 0. Then it repeats on each side, recursively.

Trees are easy to explain, need no feature scaling, and handle non-linear relationships naturally. But a deep tree memorizes the training data: it **overfits** badly. You can limit `max_depth` or `min_samples_leaf`, but there's a better fix.

## Random forests: the wisdom of crowds

A **random forest** trains hundreds of trees, each one deliberately different:

- Each tree trains on a **bootstrap sample** (random rows, drawn with replacement).
- At each split, each tree considers only a **random subset of features**.

Then it averages their predictions. Individual trees overfit in different directions, so their errors cancel out. This idea, combining many models to reduce variance, is called **bagging**. Random forests are robust, hard to break, and an excellent default.

## Gradient boosting: learning from mistakes

**Boosting** builds trees **one after another**. Each new, small tree is trained to predict the **errors** (the residuals) of all the trees before it:

1. Start with a simple prediction (the mean).
2. Compute the residuals: how far off is each prediction?
3. Fit a small tree to the residuals.
4. Add it to the model, scaled by a learning rate.
5. Repeat hundreds of times.

That's gradient descent again, but in "function space": each tree is a step that reduces the loss. **XGBoost**, **LightGBM**, **CatBoost** and scikit-learn's `HistGradientBoostingClassifier` are the industrial-strength versions.

```playground Tree vs forest vs boosting
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier

X, y = make_moons(n_samples=600, noise=0.3, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.4, random_state=0)

models = {
    "Deep tree": DecisionTreeClassifier(random_state=0),
    "Tree, max_depth=4": DecisionTreeClassifier(max_depth=4, random_state=0),
    "Random forest": RandomForestClassifier(n_estimators=300, min_samples_leaf=3, random_state=0),
    "Gradient boosting": HistGradientBoostingClassifier(max_iter=200, learning_rate=0.1, random_state=0),
}

gx, gy = np.meshgrid(np.linspace(-2, 3, 250), np.linspace(-1.6, 2.1, 250))
fig, axes = plt.subplots(1, 4, figsize=(16, 3.8))
for ax, (name, m) in zip(axes, models.items()):
    m.fit(X_tr, y_tr)
    Z = m.predict_proba(np.c_[gx.ravel(), gy.ravel()])[:, 1].reshape(gx.shape)
    ax.contourf(gx, gy, Z, levels=20, cmap="PuOr_r", alpha=0.7)
    ax.scatter(X_te[:, 0], X_te[:, 1], c=y_te, cmap="PuOr_r", s=10, edgecolor="white", lw=0.3)
    ax.set_title(f"{name}\ntrain {m.score(X_tr, y_tr):.2f} · test {m.score(X_te, y_te):.2f}")
    ax.set_xticks([]); ax.set_yticks([])
fig.tight_layout(); plt.show()
```

The deep tree scores 1.00 on the training data but only about 0.87 on the test set, carving odd little islands around noisy points. The forest draws a much smoother boundary, and both ensembles beat the single tree on the test set. Notice that boosting also reaches 1.00 on the training data: it can overfit too, which is why its learning rate and number of trees need tuning.

## Feature importance

Tree models tell you which features they relied on:

```python
forest.feature_importances_            # impurity-based: fast but biased toward high-cardinality features
from sklearn.inspection import permutation_importance   # more reliable: shuffle a feature, see how much the score drops
```

## Which to use?

| Situation | Try |
|---|---|
| Need to explain every decision | A shallow decision tree, or logistic regression |
| Want a robust default with little tuning | Random forest |
| Want the best accuracy on tabular data | Gradient boosting (tune learning rate, depth and number of trees) |
| Images, audio, text | Neural networks (modules 8–10) |

:::exercise Practice
1. Plot test accuracy of a decision tree for `max_depth` from 1 to 20. Where does it peak?
2. Train a random forest with 1, 10 and 300 trees. How does the boundary change?
3. On `load_breast_cancer`, compare a random forest and gradient boosting with 5-fold cross-validation, and list the five most important features.
:::

```quiz
? Why does a single deep decision tree overfit?
+ It keeps splitting until it fits every training point, noise included
- It can only draw straight boundaries
- It ignores most of the features
> Limiting depth helps, but ensembles help more.

? How does a random forest make its trees different from each other?
- It uses a different algorithm for each tree
+ Each tree sees a bootstrap sample of rows and random subsets of features
- It trains each tree on the previous tree's errors
> That's bagging; training on errors is boosting.

? In gradient boosting, what does each new tree learn to predict?
- The original target
+ The remaining errors (residuals) of the model so far
- A random subset of labels
> Each tree corrects what the ensemble still gets wrong.
```
