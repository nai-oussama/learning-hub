---
title: Clustering and Unsupervised Learning
minutes: 35
---

Most of the world's data has no labels. **Unsupervised learning** finds structure anyway: groups of similar customers, unusual transactions, the main directions of variation. It's also how you explore a new dataset before you know what to predict.

## k-means clustering

**k-means** splits data into $k$ groups. Each group is represented by its centre, the **centroid**.

1. Pick $k$ random points as starting centroids.
2. **Assign** every point to its nearest centroid.
3. **Update** each centroid to the mean of the points assigned to it.
4. Repeat 2–3 until nothing changes.

It minimizes the **inertia**: the total squared distance from each point to its centroid.

$$J = \sum_{i=1}^{n} \|\mathbf{x}_i - \boldsymbol{\mu}_{c(i)}\|^2$$

```playground k-means from scratch
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_blobs

X, _ = make_blobs(n_samples=500, centers=4, cluster_std=0.9, random_state=3)

def kmeans(X, k, steps=20, seed=0):
    rng = np.random.default_rng(seed)
    centroids = X[rng.choice(len(X), k, replace=False)]
    history = [centroids.copy()]
    for _ in range(steps):
        dist = np.linalg.norm(X[:, None] - centroids[None], axis=2)   # (n, k)
        labels = dist.argmin(axis=1)                                  # assign
        new = np.array([X[labels == j].mean(axis=0) for j in range(k)])  # update
        history.append(new.copy())
        if np.allclose(new, centroids):
            break
        centroids = new
    inertia = np.sum((X - centroids[labels]) ** 2)
    return labels, centroids, np.array(history), inertia

labels, C, hist, inertia = kmeans(X, k=4)
print(f"converged after {len(hist) - 1} updates, inertia {inertia:.1f}")

fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 4.2))
a1.scatter(X[:, 0], X[:, 1], c=labels, cmap="tab10", s=10)
for j in range(4):
    a1.plot(hist[:, j, 0], hist[:, j, 1], "k.-", alpha=0.6)    # how each centroid moved
a1.scatter(C[:, 0], C[:, 1], c="red", marker="X", s=200, edgecolor="white")
a1.set_title("k-means: centroid paths and final clusters")

# The elbow method: inertia for k = 1..9
inertias = [kmeans(X, k)[3] for k in range(1, 10)]
a2.plot(range(1, 10), inertias, "o-")
a2.set(title="Elbow method", xlabel="k", ylabel="inertia")
plt.show()
```

## Choosing k

Inertia always decreases as $k$ grows (with $k = n$ it's zero), so you can't just minimize it. Two common approaches:

- **The elbow method:** plot inertia against $k$ and look for the bend where adding clusters stops helping much. In the chart above, it's at 4.
- **The silhouette score:** measures how much closer each point is to its own cluster than to the next nearest one. Higher is better (`sklearn.metrics.silhouette_score`).

Often the best $k$ is the one that's **useful**: five customer segments a marketing team can act on beats twelve that nobody can tell apart.

## k-means' assumptions

k-means works best on round, similar-sized blobs. It struggles with elongated or nested shapes, and it's sensitive to scale (standardize first!) and to the random start (scikit-learn runs it several times with `n_init` and keeps the best). Alternatives:

| Algorithm | Good for |
|---|---|
| **DBSCAN** | arbitrary shapes; finds outliers; no need to choose k |
| **Gaussian mixtures** | soft, probabilistic cluster membership; elliptical clusters |
| **Hierarchical clustering** | a tree of nested clusters (a dendrogram) |

## Anomaly detection

Unusual points (fraud, failing machines, intrusions) are often what matters most. Approaches include points far from every cluster centroid, points DBSCAN labels as noise, and dedicated algorithms like **Isolation Forest**, which isolates anomalies with random splits: outliers take fewer splits to isolate.

```python
from sklearn.ensemble import IsolationForest
flags = IsolationForest(contamination=0.01, random_state=0).fit_predict(X)   # -1 = anomaly
```

## Dimensionality reduction for visualization

You met **PCA** in the linear algebra module. For visualizing complex high-dimensional data like embeddings, nonlinear methods like **t-SNE** and **UMAP** often reveal clusters more clearly. Use them for pictures, not as input features: their axes have no stable meaning.

:::exercise Practice
1. Run the playground with `k=3` and `k=6`. What happens to the clusters?
2. Apply your `kmeans` to `make_moons` data. Why does it fail? Try `sklearn.cluster.DBSCAN(eps=0.2)` instead.
3. Cluster the `load_digits` images into 10 clusters with scikit-learn's `KMeans`, then check how well the clusters match the true digits.
:::

```quiz
? What are the two repeating steps of k-means?
+ Assign points to the nearest centroid, then move each centroid to the mean of its points
- Split the data in two, then merge the closest clusters
- Compute gradients, then update weights
> Repeat until the assignments stop changing.

? Why can't you choose k by minimizing inertia?
- Inertia can't be computed for large k
+ Inertia always decreases as k increases, reaching zero when every point is its own cluster
- Inertia measures accuracy, not cluster quality
> Look for the elbow, or use the silhouette score.

? Which method suits clusters with irregular shapes and outliers?
- k-means
+ DBSCAN
- PCA
> DBSCAN groups dense regions and labels sparse points as noise.
```
