---
title: Backpropagation in Matrix Form
minutes: 45
---

In module 4 you built an autograd engine that worked one number at a time. Real networks need gradients for whole weight **matrices**, computed for a whole **batch** at once. This lesson derives them for the 2-layer network from the last lesson. It's the most important derivation in the course, so take it slowly.

## The setup

For a batch of $n$ examples with one-hot labels $Y$:

$$Z_1 = XW_1 + \mathbf{b}_1 \qquad H = \text{ReLU}(Z_1) \qquad Z_2 = HW_2 + \mathbf{b}_2 \qquad P = \text{softmax}(Z_2)$$

$$L = -\frac{1}{n} \sum_{i=1}^{n} \sum_{k} Y_{ik} \log P_{ik}$$

We need $\partial L / \partial W_2$, $\partial L / \partial \mathbf{b}_2$, $\partial L / \partial W_1$ and $\partial L / \partial \mathbf{b}_1$. Use the notation $dA$ for "the gradient of the loss with respect to $A$". It always has the **same shape** as $A$.

## Step 1: the output layer

Softmax followed by cross-entropy has a famously clean gradient, just like logistic regression:

$$dZ_2 = \frac{1}{n}(P - Y)$$

"Predicted probabilities minus the truth." Shape: $(n, K)$.

## Step 2: the output weights

$Z_2 = HW_2 + \mathbf{b}_2$ is a matrix multiply. Its gradient rules, which you can check by matching shapes:

$$dW_2 = H^T\,dZ_2 \qquad d\mathbf{b}_2 = \sum_{\text{rows}} dZ_2 \qquad dH = dZ_2\,W_2^T$$

:::tip The shape trick
You'll never need to memorize these. $dW_2$ must have the shape of $W_2$, $(h, K)$. The only way to combine $H$ $(n, h)$ and $dZ_2$ $(n, K)$ into $(h, K)$ is $H^T dZ_2$. Likewise $dH$ must be $(n, h)$, so it's $dZ_2 W_2^T$. Shapes tell you the answer.
:::

## Step 3: through the ReLU

ReLU passes gradients through where its input was positive and blocks them elsewhere:

$$dZ_1 = dH \odot \mathbb{1}[Z_1 > 0]$$

($\odot$ means element-wise multiplication.) This is why the forward pass must save $Z_1$.

## Step 4: the first layer

The same rules as step 2:

$$dW_1 = X^T dZ_1 \qquad d\mathbf{b}_1 = \sum_{\text{rows}} dZ_1$$

That's the whole backward pass: four matrix multiplies, a mask and two sums.

## Check it numerically

Never trust a hand-derived gradient until it passes a numerical check:

```playground Backprop with a gradient check
import numpy as np
rng = np.random.default_rng(0)

n, d, h, K = 5, 4, 6, 3
X = rng.normal(size=(n, d))
y = rng.integers(0, K, n)
Y = np.eye(K)[y]                                   # one-hot labels
params = {"W1": rng.normal(0, 0.5, (d, h)), "b1": np.zeros(h),
          "W2": rng.normal(0, 0.5, (h, K)), "b2": np.zeros(K)}

def forward(p):
    Z1 = X @ p["W1"] + p["b1"]
    H = np.maximum(0, Z1)
    Z2 = H @ p["W2"] + p["b2"]
    Z2 = Z2 - Z2.max(axis=1, keepdims=True)
    P = np.exp(Z2) / np.exp(Z2).sum(axis=1, keepdims=True)
    loss = -np.mean(np.log(P[np.arange(n), y]))
    return loss, (Z1, H, P)

def backward(p, cache):
    Z1, H, P = cache
    dZ2 = (P - Y) / n
    grads = {"W2": H.T @ dZ2, "b2": dZ2.sum(axis=0)}
    dH = dZ2 @ p["W2"].T
    dZ1 = dH * (Z1 > 0)
    grads["W1"] = X.T @ dZ1
    grads["b1"] = dZ1.sum(axis=0)
    return grads

loss, cache = forward(params)
grads = backward(params, cache)

eps = 1e-6
for name, value in params.items():
    numeric = np.zeros_like(value)
    for idx in np.ndindex(value.shape):           # nudge every single parameter
        old = value[idx]
        value[idx] = old + eps; up, _ = forward(params)
        value[idx] = old - eps; down, _ = forward(params)
        value[idx] = old
        numeric[idx] = (up - down) / (2 * eps)
    rel = np.abs(numeric - grads[name]).max() / (np.abs(numeric).max() + 1e-12)
    print(f"{name}: shape {str(value.shape):7s} max relative error {rel:.2e}  {'✓' if rel < 1e-5 else '✗'}")
```

Relative errors around $10^{-8}$ or smaller mean the analytic gradients are right.

## What frameworks do for you

In PyTorch you write only the forward pass; `loss.backward()` runs this whole procedure automatically, for any architecture, by recording the operations as they happen (exactly like your `Value` engine). You'll still be glad you know what's inside when you debug exploding gradients, shape errors or a model that refuses to learn.

## Vanishing and exploding gradients

Each layer multiplies the gradient by its weights and its activation's slope. Over many layers, those products can shrink toward zero (**vanishing**: early layers stop learning) or blow up (**exploding**: training diverges). The standard fixes, which you'll use in the PyTorch module:

- ReLU-family activations and careful initialization
- **Normalization layers** (batch norm, layer norm)
- **Residual connections** that let gradients skip layers ($\mathbf{x} + f(\mathbf{x})$)
- **Gradient clipping** to cap the gradient's size

:::exercise Practice
1. Introduce a deliberate bug (e.g. forget to divide `dZ2` by `n`) and watch the gradient check catch it.
2. Replace ReLU with tanh in both `forward` and `backward`. (Derivative: $1 - \tanh^2$.) Make the gradient check pass.
3. Write down the shapes of every intermediate array for a batch of 32, 784 inputs, 128 hidden units and 10 classes.
:::

```quiz
? What is dZ₂ for softmax combined with cross-entropy?
+ (P − Y) / n
- P · (1 − P)
- −log(P)
> The predicted probabilities minus the one-hot truth, averaged over the batch.

? Given Z = HW, what is dW?
- dZ · Wᵀ
+ Hᵀ · dZ
- H · dZ
> Match the shapes: dW must have W's shape.

? Why does the backward pass through ReLU need Z₁ from the forward pass?
- To recompute the loss
+ The gradient passes only where Z₁ was positive, so it needs to know where that was
- It doesn't; ReLU's gradient is always 1
> Forward-pass values are cached for the backward pass.
```
