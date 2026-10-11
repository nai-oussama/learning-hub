---
title: k-Nearest Neighbours
minutes: 25
---

**k-nearest neighbours (kNN)** is the simplest learning algorithm there is, and a great way to understand what "learning from examples" means. To classify a new point, find the $k$ training points closest to it and take a vote.

## The algorithm

1. **Training:** store the training data. That's it.
2. **Prediction:** for a new point, compute its distance to every training point, take the $k$ nearest, and return the most common label (or, for regression, their average).

Distance is usually **Euclidean**, the straight-line distance from the vectors lesson:

$$d(\mathbf{a}, \mathbf{b}) = \|\mathbf{a} - \mathbf{b}\| = \sqrt{\sum_i (a_i - b_i)^2}$$

## Build it in NumPy

```playground kNN from scratch
import numpy as np
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier

class KNN:
    def __init__(self, k=5):
        self.k = k

    def fit(self, X, y):
        self.X_, self.y_ = X, y          # "training" is just remembering
        return self

    def predict(self, X):
        # distances from every test point to every training point: shape (n_test, n_train)
        d = np.linalg.norm(X[:, None, :] - self.X_[None, :, :], axis=2)
        nearest = np.argsort(d, axis=1)[:, :self.k]        # indices of the k closest
        votes = self.y_[nearest]                            # their labels
        return np.array([np.bincount(v).argmax() for v in votes])

X, y = load_iris(return_X_y=True)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.4, random_state=1, stratify=y)

for k in (1, 5, 15, 45):
    ours = np.mean(KNN(k).fit(X_tr, y_tr).predict(X_te) == y_te)
    theirs = KNeighborsClassifier(k).fit(X_tr, y_tr).score(X_te, y_te)
    print(f"k={k:2d}  ours {ours:.3f}   scikit-learn {theirs:.3f}")
```

The broadcasting trick `X[:, None, :] - self.X_[None, :, :]` computes every pairwise difference at once. That's the vectorization from module 2 doing real work.

## Choosing k

- **Small k** (like 1): a jagged boundary that follows every point, including noise. Overfits.
- **Large k**: a smooth boundary that may wash out real structure. Underfits.

Pick $k$ with cross-validation. Odd values avoid ties in binary problems.

## Scale your features!

kNN is all about distance, so a feature measured in thousands (salary) completely drowns one measured in single digits (years of experience). **Always standardize** before kNN, SVMs, k-means, PCA, and anything else based on distance.

## Strengths and weaknesses

| 👍 | 👎 |
|---|---|
| No training time | Prediction is slow: it compares against every training point |
| Simple to understand and explain | Needs scaled features |
| Naturally handles many classes | Struggles in high dimensions |

That last point is called the **curse of dimensionality**: in hundreds of dimensions, every point is roughly equally far from every other, so "nearest" stops meaning much.

## Where you'll see it again

Nearest-neighbour search is the heart of **vector databases** and **retrieval-augmented generation (RAG)**. To find documents related to a question, you embed both as vectors and look up the nearest neighbours. Production systems use approximate algorithms (like HNSW) to search billions of vectors in milliseconds. You'll build this in module 11.

:::exercise Practice
1. Add a `predict_proba` method that returns the fraction of the k neighbours voting for each class.
2. Use `cross_val_score` to choose k from 1 to 30 on the Iris data.
3. Turn `KNN` into a regressor that returns the mean of the neighbours' targets, and test it on `load_diabetes`.
:::

```quiz
? What does kNN do during training?
- Learns a weight for each feature
+ Simply stores the training data
- Builds a tree of decisions
> All the work happens at prediction time.

? Why must you scale features before using kNN?
+ Otherwise features with large ranges dominate the distance
- kNN only accepts values between 0 and 1
- Scaling reduces the number of neighbours needed
> Distance treats every unit equally, so units matter.

? What happens with k = 1?
- The model underfits
+ The model follows every training point, noise included, and tends to overfit
- The model always predicts the majority class
> One neighbour gives the most jagged possible boundary.
```
