---
title: Partial Derivatives and Gradients
minutes: 30
---

Real models have many parameters: a linear model has one weight per feature, and GPT-class models have billions. We need derivatives of functions with **many inputs**.

## Partial derivatives

A **partial derivative** asks: how does $f$ change if I nudge just **one** input and hold the rest still?

For $f(w, b) = w^2 + 3wb + b^2$:

$$\frac{\partial f}{\partial w} = 2w + 3b \qquad \frac{\partial f}{\partial b} = 3w + 2b$$

Treat every other variable as a constant and differentiate as usual. The curly $\partial$ just signals "partial".

## The gradient

Stack all the partial derivatives into a vector and you get the **gradient**:

$$\nabla f = \begin{bmatrix} \partial f / \partial w \\ \partial f / \partial b \end{bmatrix}$$

The gradient has a beautiful property: **it points in the direction of steepest ascent**. Its length says how steep that is. So if you want to go *downhill* as fast as possible, step in the direction of $-\nabla f$.

That single fact is the foundation of how nearly every neural network is trained.

## The loss landscape

Picture the loss of a model with two parameters as a landscape: the parameters are your position, the loss is the height. Training means walking downhill to the lowest valley you can find.

```playground A loss landscape and its gradients
import numpy as np
import matplotlib.pyplot as plt

def loss(w, b):
    return (w - 1) ** 2 + 2 * (b + 0.5) ** 2 + 0.5 * w * b

def grad(w, b):                      # partial derivatives, worked out by hand
    dw = 2 * (w - 1) + 0.5 * b
    db = 4 * (b + 0.5) + 0.5 * w
    return np.array([dw, db])

# Check the hand-derived gradient numerically
h = 1e-5
w0, b0 = 0.3, 0.7
numeric = np.array([(loss(w0 + h, b0) - loss(w0 - h, b0)) / (2 * h),
                    (loss(w0, b0 + h) - loss(w0, b0 - h)) / (2 * h)])
print("analytic:", grad(w0, b0).round(5), " numeric:", numeric.round(5))

W, B = np.meshgrid(np.linspace(-2, 3, 200), np.linspace(-2.5, 1.5, 200))
fig, ax = plt.subplots(figsize=(7, 5))
cs = ax.contourf(W, B, loss(W, B), levels=30, cmap="viridis")
fig.colorbar(cs, label="loss")

# Arrows show the negative gradient: the downhill direction
gw, gb = np.meshgrid(np.linspace(-1.8, 2.8, 12), np.linspace(-2.3, 1.3, 10))
G = grad(gw, gb)
ax.quiver(gw, gb, -G[0], -G[1], color="white", alpha=0.8)
ax.set(xlabel="w", ylabel="b", title="Arrows = −gradient (steepest descent)")
plt.show()
```

The arrows all point toward the valley. Follow them and you reach the minimum.

## Gradients of a real loss

For linear regression with $n$ examples, predictions $\hat{y}_i = w x_i + b$, and mean squared error

$$L(w, b) = \frac{1}{n} \sum_{i=1}^{n} (w x_i + b - y_i)^2$$

the gradient is

$$\frac{\partial L}{\partial w} = \frac{2}{n} \sum_{i=1}^{n} (\hat{y}_i - y_i)\, x_i \qquad \frac{\partial L}{\partial b} = \frac{2}{n} \sum_{i=1}^{n} (\hat{y}_i - y_i)$$

In NumPy, with `err = y_hat - y`:

```python
dw = 2 * np.mean(err * x)
db = 2 * np.mean(err)
```

Each term is "how wrong was this prediction" times "how much did $w$ contribute to it". You'll use these exact lines to train your first model in module 6.

## Vectorized: many features

With a feature matrix $X$ and weight vector $\mathbf{w}$, the whole gradient is one line:

$$\nabla_{\mathbf{w}} L = \frac{2}{n} X^T (X\mathbf{w} + b - \mathbf{y})$$

```python
grad_w = 2 / n * X.T @ (X @ w + b - y)
```

:::exercise Practice
1. Find both partial derivatives of $f(x, y) = x^2 y + \sin(y)$.
2. In the playground, change `loss` to a different bowl shape and update `grad` to match. Use the numerical check to confirm you got it right.
3. Implement the vectorized MSE gradient and check it against a numerical gradient for random `X`, `w` and `y`.
:::

```quiz
? What does a partial derivative ∂f/∂w measure?
- The total change of f
+ How f changes when only w changes, with other inputs held fixed
- The second derivative of f
> Freeze everything except w.

? Which direction does the gradient point?
+ Uphill: the direction of steepest increase
- Downhill: the direction of steepest decrease
- Toward the origin
> That's why optimization steps along the negative gradient.

? For a model with 1,000 parameters, how many entries does the gradient of the loss have?
- 1
+ 1,000
- 1,000,000
> One partial derivative per parameter.
```
