---
title: Gradient Descent
minutes: 35
---

You now know that the negative gradient points downhill. **Gradient descent** is the algorithm that uses it: take a small step downhill, recompute the gradient, repeat. Almost every model in this course, from linear regression to GPT, is trained by some version of this loop.

## The algorithm

$$\theta \leftarrow \theta - \eta \, \nabla_\theta L(\theta)$$

- $\theta$ (theta): all the parameters.
- $\nabla_\theta L$: the gradient of the loss.
- $\eta$ (eta): the **learning rate**, how big a step to take.

```python
for step in range(n_steps):
    grad = compute_gradient(params)
    params = params - lr * grad
```

## The learning rate is everything

- **Too small:** progress is painfully slow.
- **Too large:** you overshoot the valley, bounce around, or even diverge to infinity.
- **Just right:** fast, steady convergence.

```playground Learning rates compared
import numpy as np
import matplotlib.pyplot as plt

def loss(p):   return (p[0] - 1) ** 2 + 8 * (p[1] + 0.5) ** 2     # a stretched bowl
def grad(p):   return np.array([2 * (p[0] - 1), 16 * (p[1] + 0.5)])

def descend(lr, steps=40, start=(-1.5, 1.0)):
    p = np.array(start, dtype=float)
    path = [p.copy()]
    for _ in range(steps):
        p = p - lr * grad(p)
        path.append(p.copy())
    return np.array(path)

W, B = np.meshgrid(np.linspace(-2, 3, 200), np.linspace(-1.6, 1.4, 200))
Z = (W - 1) ** 2 + 8 * (B + 0.5) ** 2

fig, axes = plt.subplots(1, 3, figsize=(14, 4))
for ax, lr in zip(axes, [0.01, 0.1, 0.124]):
    path = descend(lr)
    ax.contour(W, B, Z, levels=25, cmap="viridis", alpha=0.6)
    ax.plot(path[:, 0], path[:, 1], "o-", c="purple", ms=3)
    ax.plot(1, -0.5, "*", c="red", ms=15)
    ax.set_title(f"lr = {lr}: final loss {loss(path[-1]):.4f}")
plt.show()
```

With `lr = 0.01` the path crawls. With `0.1` it arrives smoothly. With `0.124` it zig-zags wildly across the narrow direction of the valley. Try `0.13`: it diverges.

## Stochastic and mini-batch gradient descent

Computing the gradient over the **entire** dataset for every step is expensive when you have millions of examples. Instead:

| Variant | Gradient computed on | Trade-off |
|---|---|---|
| Batch GD | all examples | exact but slow |
| Stochastic GD (SGD) | one example | fast but noisy |
| **Mini-batch GD** | a batch of e.g. 32–512 examples | the standard: fast, GPU-friendly, mildly noisy |

One full pass through the dataset is an **epoch**. A little noise is actually helpful: it can shake the model out of poor, sharp minima.

## Momentum and Adam

Plain gradient descent struggles in long, narrow valleys (like the third chart above). Two improvements fix that:

**Momentum** keeps a running average of past gradients, like a ball rolling downhill that builds up speed in a consistent direction and damps zig-zags:

$$v \leftarrow \beta v + \nabla L \qquad \theta \leftarrow \theta - \eta v$$

**Adam** combines momentum with a separate, adaptive learning rate for every parameter, scaled by how large that parameter's gradients have been. It's the default optimizer for most deep learning today. Start with a learning rate around `1e-3` (or `3e-4` for transformers).

## Local minima and saddle points

Real loss landscapes aren't simple bowls. Gradient descent can get stuck in a **local minimum** or slow down near a **saddle point** (a minimum in one direction, a maximum in another). In practice, high-dimensional neural network landscapes have surprisingly many good solutions, and noise from mini-batches plus momentum usually carries training past the bad spots.

:::exercise Practice
1. In the playground, find the largest learning rate that still converges. (Hint: it's related to the steepest direction's curvature, 16.)
2. Add momentum to `descend` (start with `beta = 0.9`, `lr = 0.02`) and compare the paths.
3. Change the start point. Does gradient descent always reach the same minimum on this bowl? Why?
:::

```quiz
? What happens if the learning rate is far too large?
- Training is slow but stable
+ The updates overshoot, so the loss bounces around or diverges
- The model overfits
> Big steps jump across the valley instead of into it.

? What is an epoch?
- One gradient step
+ One full pass through the training data
- One mini-batch
> With 10,000 examples and batches of 100, an epoch is 100 steps.

? Why is mini-batch gradient descent the standard?
+ It balances accurate gradients with speed and maps well onto GPUs
- It always finds the global minimum
- It doesn't need a learning rate
> Batches are cheap to compute in parallel, and some noise even helps.
```
