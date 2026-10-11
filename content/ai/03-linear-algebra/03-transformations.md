---
title: Matrices as Transformations
minutes: 30
---

So far a matrix has been a table of data. There's a second, deeper way to see it: **a matrix is a function that transforms space**. Multiplying a vector by a matrix moves it: it rotates, stretches, flips or squashes it. This view explains what neural network layers actually *do*.

## Watching a matrix move space

Apply a 2×2 matrix to every point of a grid and see where the points land:

```playground Matrices transform space
import numpy as np
import matplotlib.pyplot as plt

# A grid of points and a unit square
g = np.linspace(-1, 1, 9)
pts = np.array([[x, y] for x in g for y in g])
square = np.array([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]])

theta = np.pi / 6
transforms = {
    "Scale x by 2":   np.array([[2, 0], [0, 1]]),
    "Rotate 30°":     np.array([[np.cos(theta), -np.sin(theta)], [np.sin(theta), np.cos(theta)]]),
    "Shear":          np.array([[1, 0.8], [0, 1]]),
    "Squash to line": np.array([[1, 2], [0.5, 1]]),
}

fig, axes = plt.subplots(1, 4, figsize=(13, 3.4))
for ax, (name, A) in zip(axes, transforms.items()):
    moved = pts @ A.T                 # apply A to every point (rows are points)
    sq = square @ A.T
    ax.scatter(pts[:, 0], pts[:, 1], s=6, c="lightgray")
    ax.scatter(moved[:, 0], moved[:, 1], s=8, c="teal")
    ax.plot(sq[:, 0], sq[:, 1], c="purple", lw=2)
    ax.set_title(f"{name}\ndet = {np.linalg.det(A):.2f}")
    ax.set_aspect("equal"); ax.set_xlim(-3, 3); ax.set_ylim(-3, 3)
fig.tight_layout()
plt.show()
```

## The columns tell you everything

Where do the basis vectors $\hat{\imath} = [1, 0]$ and $\hat{\jmath} = [0, 1]$ go? To the **columns** of the matrix:

$$\begin{bmatrix} a & b \\ c & d \end{bmatrix} \begin{bmatrix} 1 \\ 0 \end{bmatrix} = \begin{bmatrix} a \\ c \end{bmatrix} \qquad \begin{bmatrix} a & b \\ c & d \end{bmatrix} \begin{bmatrix} 0 \\ 1 \end{bmatrix} = \begin{bmatrix} b \\ d \end{bmatrix}$$

Every other point is a combination of those two, so knowing where the columns land tells you where everything lands.

## The determinant: how much area changes

The **determinant** says how much a transformation scales area (or volume in higher dimensions):

$$\det \begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc$$

- $\det = 2$: areas double.
- $\det < 0$: space gets flipped.
- $\det = 0$: space is squashed into a lower dimension (the last example above). Information is lost and the matrix has **no inverse**.

## Composition: layers stacked

Applying $B$ and then $A$ is the same as applying the single matrix $AB$. That has a big consequence for neural networks:

$$A(B\mathbf{x}) = (AB)\mathbf{x}$$

**Stacking linear layers without anything in between collapses into one linear layer.** A 100-layer network of pure matrix multiplies is no more powerful than a single matrix. That's why networks put a **non-linear activation function** (like ReLU) between layers. It's what lets them bend space into the complex shapes needed to separate real data. You'll see this in action in module 8.

## Rank: how many dimensions survive

The **rank** of a matrix is the number of dimensions its output spans. A 2×2 matrix with determinant 0 has rank 1: everything lands on a line. In ML, low rank shows up in compression (next lesson) and in efficient fine-tuning methods like **LoRA**, which update a huge weight matrix using the product of two thin, low-rank matrices.

```python
np.linalg.matrix_rank(np.array([[1, 2], [0.5, 1]]))   # 1
```

:::exercise Practice
1. Write a matrix that reflects points across the x-axis. What's its determinant?
2. Apply "Rotate 30°" three times. Which single matrix does the same thing? Check it with `np.linalg.matrix_power`.
3. Show numerically that two stacked linear layers `W2 @ (W1 @ x)` equal one layer `(W2 @ W1) @ x`.
:::

```quiz
? Where does the vector [1, 0] go when multiplied by a 2×2 matrix?
+ To the matrix's first column
- To the matrix's first row
- It stays where it is
> Basis vectors land on the columns.

? A matrix has determinant 0. What does that mean?
- It's the identity matrix
+ It squashes space into fewer dimensions and can't be inverted
- It rotates space by 0 degrees
> Zero area means information is lost.

? Why do neural networks need activation functions between layers?
- To make training faster
+ Without them, stacked linear layers collapse into a single linear transformation
- To keep the weights small
> Non-linearity is what lets deep networks model complex patterns.
```
