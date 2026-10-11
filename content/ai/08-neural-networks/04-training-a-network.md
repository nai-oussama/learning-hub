---
title: Training a Network from Scratch
minutes: 45
---

Time to put it all together: forward pass, loss, backward pass and gradient descent with mini-batches, in pure NumPy. By the end of this lesson you'll have trained a neural network that reads handwritten digits.

## The training loop

Every deep learning training loop, from this one to an LLM's, has the same shape:

```python
for epoch in range(epochs):
    shuffle the training data
    for each mini-batch (X_batch, y_batch):
        loss, cache = forward(X_batch, y_batch)    # 1. predict and measure
        grads = backward(cache)                    # 2. compute gradients
        params -= lr * grads                       # 3. update
    evaluate on validation data
```

```playground Train a digit classifier in NumPy
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
rng = np.random.default_rng(0)

X, y = load_digits(return_X_y=True)
X = X / 16.0
X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)

n_in, n_h, K = 64, 64, 10
p = {"W1": rng.normal(0, np.sqrt(2 / n_in), (n_in, n_h)), "b1": np.zeros(n_h),
     "W2": rng.normal(0, np.sqrt(1 / n_h), (n_h, K)), "b2": np.zeros(K)}

def forward(p, X):
    Z1 = X @ p["W1"] + p["b1"]; H = np.maximum(0, Z1)
    Z2 = H @ p["W2"] + p["b2"]; Z2 -= Z2.max(axis=1, keepdims=True)
    P = np.exp(Z2) / np.exp(Z2).sum(axis=1, keepdims=True)
    return P, (X, Z1, H)

def backward(p, P, y, cache):
    X, Z1, H = cache
    n = len(y)
    dZ2 = P.copy(); dZ2[np.arange(n), y] -= 1; dZ2 /= n
    dH = dZ2 @ p["W2"].T
    dZ1 = dH * (Z1 > 0)
    return {"W2": H.T @ dZ2, "b2": dZ2.sum(0), "W1": X.T @ dZ1, "b1": dZ1.sum(0)}

def evaluate(p, X, y):
    P, _ = forward(p, X)
    return -np.mean(np.log(P[np.arange(len(y)), y] + 1e-12)), np.mean(P.argmax(1) == y)

lr, batch, epochs = 0.1, 32, 30
hist = {"train_loss": [], "val_loss": [], "val_acc": []}
for epoch in range(epochs):
    order = rng.permutation(len(X_tr))                      # shuffle every epoch
    for start in range(0, len(order) - batch + 1, batch):   # skip the small leftover batch
        idx = order[start:start + batch]
        P, cache = forward(p, X_tr[idx])
        grads = backward(p, P, y_tr[idx], cache)
        for k in p:
            p[k] -= lr * grads[k]                            # gradient descent step
    tl, _ = evaluate(p, X_tr, y_tr); vl, va = evaluate(p, X_val, y_val)
    hist["train_loss"].append(tl); hist["val_loss"].append(vl); hist["val_acc"].append(va)
    if epoch % 5 == 0 or epoch == epochs - 1:
        print(f"epoch {epoch:2d}  train loss {tl:.3f}  val loss {vl:.3f}  val acc {va:.1%}")

P, _ = forward(p, X_val)
wrong = np.where(P.argmax(1) != y_val)[0]
fig, axes = plt.subplots(1, 2 + min(4, len(wrong)), figsize=(14, 3), gridspec_kw={"width_ratios": [3, 3] + [1] * min(4, len(wrong))})
axes[0].plot(hist["train_loss"], label="train"); axes[0].plot(hist["val_loss"], label="val")
axes[0].set(title="Loss", xlabel="epoch"); axes[0].legend()
axes[1].plot(hist["val_acc"]); axes[1].set(title="Validation accuracy", xlabel="epoch")
for ax, i in zip(axes[2:], wrong[:4]):
    ax.imshow(X_val[i].reshape(8, 8), cmap="gray_r"); ax.axis("off")
    ax.set_title(f"true {y_val[i]}, guess {P[i].argmax()}", fontsize=9)
fig.tight_layout(); plt.show()
```

In a few seconds, about 50 lines of NumPy learn to read handwriting with roughly 97% accuracy. The last images are digits it got wrong. Many of them would confuse a person too.

:::note A bug this lesson's author actually hit
The first version of this loop also trained on the leftover batch at the end of each epoch. With 1,347 training images and batches of 32, that last batch held just 3 images. Averaging the gradient over 3 examples instead of 32 makes it far noisier, and that single wild step knocked validation accuracy from 96% down to 84% every few epochs. Skipping the incomplete batch fixed it. PyTorch's `DataLoader` has a `drop_last=True` option for exactly this reason.
:::

## Hyperparameters to experiment with

| Hyperparameter | Effect |
|---|---|
| Learning rate | the most important one. Too high diverges, too low crawls |
| Batch size | small batches give noisy, regularizing updates; large ones are faster per epoch on GPUs |
| Hidden size and depth | capacity: too little underfits, too much overfits small datasets |
| Epochs | stop when validation loss stops improving (**early stopping**) |

## Debugging a network that won't learn

Experienced practitioners check these in order:

1. **Is the starting loss right?** About $\ln K$ for a fresh $K$-class classifier.
2. **Can it overfit a tiny batch?** Train on 10 examples. If it can't reach nearly zero loss, there's a bug.
3. **Do the gradients check out** numerically?
4. **Is the data right?** Look at a few inputs and labels. Are they shuffled? Normalized? Are the labels aligned with the inputs?
5. **Is the learning rate sensible?** Try values 10× larger and smaller.

:::warning Don't skip step 2
"Overfit one batch" catches a surprising number of bugs (wrong labels, a broken loss, a frozen layer) in under a minute. Andrej Karpathy's essay "A Recipe for Training Neural Networks" is the classic guide to this way of working.
:::

:::exercise Practice
1. Try learning rates 0.01, 0.5 and 2. Describe what happens to the loss curve each time.
2. Change the hidden size to 8 and to 256. How do training and validation loss compare?
3. Add L2 weight decay: add `lam * W` to each weight's gradient (try `lam = 1e-3`).
4. Train on only 20 examples for 200 epochs. Can the network reach almost zero training loss? What happens to validation accuracy?
:::

```quiz
? A freshly initialized 10-class classifier starts with loss 47. What does that suggest?
- It's learning very fast
+ Something is wrong: the starting loss should be about ln 10 ≈ 2.3
- 47 is normal for 10 classes
> Very confident random predictions point to bad initialization or a bug.

? Why shuffle the training data every epoch?
+ So mini-batches differ each epoch and the model can't exploit the order of the examples
- To make each epoch faster
- Shuffling is needed for the gradient check
> Ordered data (e.g. all 0s, then all 1s) makes training unstable.

? Your network can't overfit 10 training examples. What's the most likely cause?
- The model is too large
- You need more data
+ A bug in the model, loss or data pipeline
> Any working network can memorize 10 examples.
```
