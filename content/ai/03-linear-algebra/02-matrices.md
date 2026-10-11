---
title: Matrices and Matrix Multiplication
minutes: 40
---

A **matrix** is a rectangular grid of numbers: a stack of vectors. Your whole dataset is a matrix, every layer of a neural network holds a matrix of weights, and training a model is mostly multiplying matrices together, very fast, on a GPU.

## Matrices as data

A matrix with $m$ rows and $n$ columns has **shape** $m \times n$:

$$X = \begin{bmatrix} 3 & 120 & 15 \\ 2 & 85 & 40 \\ 4 & 200 & 5 \end{bmatrix}$$

Here each row is a house and each column a feature. Notation: $X_{ij}$ is row $i$, column $j$.

## Transpose

The **transpose** $X^T$ flips rows and columns: shape $m \times n$ becomes $n \times m$.

```python
X.T
```

## Matrix–vector multiplication

Multiplying a matrix by a vector takes the **dot product of each row with the vector**:

$$\begin{bmatrix} 1 & 2 \\ 3 & 4 \\ 5 & 6 \end{bmatrix} \begin{bmatrix} 10 \\ 1 \end{bmatrix} = \begin{bmatrix} 1\cdot10 + 2\cdot1 \\ 3\cdot10 + 4\cdot1 \\ 5\cdot10 + 6\cdot1 \end{bmatrix} = \begin{bmatrix} 12 \\ 34 \\ 56 \end{bmatrix}$$

This is how a linear model predicts for **every example at once**. With data $X$ (one row per house) and weights $\mathbf{w}$:

$$\hat{\mathbf{y}} = X\mathbf{w} + b$$

One line of code replaces a loop over every house: `y_hat = X @ w + b`.

## Matrix–matrix multiplication

To multiply $A$ (shape $m \times n$) by $B$ (shape $n \times p$), each entry of the result is the dot product of a row of $A$ with a column of $B$:

$$(AB)_{ij} = \sum_{k=1}^{n} A_{ik} B_{kj}$$

The result has shape $m \times p$. **The inner dimensions must match:**

| A | B | A @ B |
|---|---|---|
| (3, 2) | (2, 4) | (3, 4) ✅ |
| (3, 2) | (3, 4) | ❌ error: 2 ≠ 3 |

:::warning @ is not *
In NumPy, `A @ B` is matrix multiplication. `A * B` multiplies element by element, and only works when the shapes broadcast. Mixing them up is one of the most common bugs in ML code.
:::

Matrix multiplication is **not commutative**: in general $AB \neq BA$. It is associative: $(AB)C = A(BC)$.

## A neural network layer is a matrix multiply

A dense layer takes a batch of inputs $X$ (shape: batch × inputs) and a weight matrix $W$ (shape: inputs × outputs):

$$H = XW + \mathbf{b}$$

Each column of $W$ holds one neuron's weights. One `@` computes every neuron's output for every example in the batch.

```playground A layer as one matrix multiply
import numpy as np
rng = np.random.default_rng(0)

batch, n_in, n_out = 4, 3, 2
X = rng.normal(size=(batch, n_in))      # 4 examples, 3 features each
W = rng.normal(size=(n_in, n_out))      # 3 inputs → 2 neurons
b = np.zeros(n_out)

H = X @ W + b                           # (4, 3) @ (3, 2) → (4, 2)
print("X shape", X.shape, "@ W shape", W.shape, "→ H shape", H.shape)
print(H.round(3))

# The same thing with loops, to prove what @ is doing
H_loop = np.zeros((batch, n_out))
for i in range(batch):
    for j in range(n_out):
        H_loop[i, j] = sum(X[i, k] * W[k, j] for k in range(n_in)) + b[j]
print("matches loop version:", np.allclose(H, H_loop))

try:
    X @ X
except ValueError as e:
    print("\nShape error, as expected:", e)
```

## Special matrices

- **Identity** $I$: ones on the diagonal, zeros elsewhere. $AI = A$, like multiplying by 1.
- **Inverse** $A^{-1}$: undoes $A$, so $AA^{-1} = I$. Only square matrices can have one, and not all do. In practice you rarely compute it directly; use `np.linalg.solve`.
- **Diagonal**: only the diagonal is non-zero. It scales each axis independently.

:::exercise Practice
1. By hand, multiply $\begin{bmatrix}1 & 2\\3 & 4\end{bmatrix}$ by $\begin{bmatrix}0 & 1\\1 & 0\end{bmatrix}$. Check with NumPy. What did the second matrix do?
2. A network maps 784 inputs → 128 hidden → 10 outputs. What shapes are the two weight matrices? How many weights in total?
3. Show with code that `A @ B` and `B @ A` give different results for two random 3×3 matrices.
:::

```quiz
? What's the shape of (32, 784) @ (784, 128)?
+ (32, 128)
- (784, 784)
- It's an error
> The inner 784s match and disappear; the outer dimensions remain.

? What does `A * B` do in NumPy?
- Matrix multiplication
+ Element-wise multiplication
- The dot product of the first rows
> Use @ for matrix multiplication.

? Why can a whole layer be computed with one matrix multiply?
+ Each output is a dot product of an input row with a weight column, which is exactly what matrix multiplication computes
- Because neural networks are linear
- It can't; you need a loop over neurons
> And GPUs are built to do huge matrix multiplies in parallel.
```
