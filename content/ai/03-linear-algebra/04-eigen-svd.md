---
title: Eigenvectors, SVD and PCA
minutes: 40
---

Some directions are special for a matrix: it only stretches them, never turns them. Finding those directions reveals the structure hidden in data, and it powers compression, dimensionality reduction and recommender systems.

## Eigenvectors and eigenvalues

An **eigenvector** $\mathbf{v}$ of a square matrix $A$ is a non-zero vector that $A$ only scales:

$$A\mathbf{v} = \lambda \mathbf{v}$$

The scale factor $\lambda$ is the **eigenvalue**. Most vectors get knocked off their line by $A$; eigenvectors stay on it.

```python
A = np.array([[3, 1],
              [0, 2]])
values, vectors = np.linalg.eig(A)
# values: [3. 2.]; each column of `vectors` is an eigenvector
```

For a **symmetric** matrix (like a covariance matrix), the eigenvectors are perpendicular to each other. That's the key fact behind PCA.

## The covariance matrix

For data $X$ with $n$ rows and the mean subtracted from each column, the **covariance matrix** is

$$C = \frac{1}{n-1} X^T X$$

Entry $C_{ij}$ says how features $i$ and $j$ vary together. Its eigenvectors point along the directions where the data **spreads out the most**, and each eigenvalue says how much variance lies along that direction.

## PCA: Principal Component Analysis

**PCA** finds those directions (the **principal components**) and lets you keep only the most important ones:

1. Centre the data (subtract each column's mean).
2. Find the directions of greatest variance (the top eigenvectors of the covariance matrix).
3. Project the data onto the top $k$ directions.

You go from many features to $k$, keeping as much of the variation as possible. It's used to visualize high-dimensional data, speed up models, and remove noise.

## SVD: the Swiss army knife

The **Singular Value Decomposition** factors *any* matrix (not just square ones) into three pieces:

$$A = U \Sigma V^T$$

- $U$ and $V$ have perpendicular columns: they're rotations.
- $\Sigma$ is diagonal; its entries, the **singular values**, are sorted from largest to smallest.

Every matrix is a rotation, a stretch along the axes, and another rotation. Keeping only the top $k$ singular values gives the **best possible rank-$k$ approximation** of $A$. In practice, PCA is computed with SVD because it's more numerically stable.

```playground PCA from scratch on handwritten digits
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits

digits = load_digits()
X, y = digits.data, digits.target          # 1797 images, 8×8 = 64 pixels each
print("data shape:", X.shape)

# PCA with SVD, by hand
Xc = X - X.mean(axis=0)                    # 1. centre
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
explained = S**2 / np.sum(S**2)
print("variance explained by first 10 components:", explained[:10].round(3))
print(f"first 2 components keep {explained[:2].sum():.0%} of the variance")

Z = Xc @ Vt[:2].T                          # 3. project 64-D → 2-D

fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 4.2))
sc = a1.scatter(Z[:, 0], Z[:, 1], c=y, cmap="tab10", s=8)
a1.set_title("64-dimensional digits, projected to 2-D")
fig.colorbar(sc, ax=a1, label="digit")
a2.plot(np.cumsum(explained), marker=".")
a2.set(title="Cumulative variance explained", xlabel="components kept", ylabel="fraction")
a2.grid(alpha=0.3)
plt.show()
```

Even squashed from 64 dimensions to 2, the digits form visible clusters. PCA found the directions that matter, with no labels at all.

:::tip In practice
You'll normally write `from sklearn.decomposition import PCA; Z = PCA(n_components=2).fit_transform(X)`. But now you know what it does inside.
:::

:::exercise Practice
1. Verify $A\mathbf{v} = \lambda\mathbf{v}$ for each eigenvector that `np.linalg.eig` returns for a random symmetric matrix.
2. In the playground, how many components do you need to keep 90% of the variance?
3. Reconstruct the digits from only 10 components (`Z10 @ Vt[:10] + mean`) and plot an original next to its reconstruction.
:::

```quiz
? What does it mean for v to be an eigenvector of A?
- A turns v by 90 degrees
+ A only stretches or shrinks v, without changing its direction
- v is a column of A
> Av = λv: same line, scaled by λ.

? What do the principal components of a dataset point along?
+ The directions in which the data varies the most
- The original feature axes
- The directions of the class labels
> PCA is unsupervised. It looks only at the spread of the data.

? Why keep only the largest singular values?
- They're easier to compute
+ They capture the most important structure, giving the best low-rank approximation
- Small singular values are always errors
> Dropping the small ones compresses the matrix with the least possible loss.
```
