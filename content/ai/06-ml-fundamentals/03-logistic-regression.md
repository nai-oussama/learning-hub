---
title: Logistic Regression and Classification
minutes: 40
---

Linear regression predicts any number. But for "spam or not?" or "will this customer leave?" you want a **probability** between 0 and 1. **Logistic regression** gets one by passing the linear model through the sigmoid function. Despite the name, it's a classification model, and it's exactly one neuron.

## From scores to probabilities

First compute a score (the **logit**) just like linear regression:

$$z = \mathbf{w} \cdot \mathbf{x} + b$$

Then squash it into (0, 1) with the sigmoid:

$$\hat{p} = \sigma(z) = \frac{1}{1 + e^{-z}}$$

Predict class 1 if $\hat{p} \geq 0.5$, which is the same as $z \geq 0$. The set of points where $z = 0$ is the **decision boundary**: a straight line (in 2-D) or flat plane separating the classes.

## The loss: binary cross-entropy

MSE works poorly with sigmoid outputs. Instead, use the cross-entropy loss from module 5. It's the negative log-likelihood of the labels:

$$L = -\frac{1}{n} \sum_{i=1}^{n} \Big[\, y_i \log \hat{p}_i + (1 - y_i) \log(1 - \hat{p}_i) \,\Big]$$

## A beautiful gradient

When you push the chain rule through the sigmoid and cross-entropy, almost everything cancels, and you get the same form as linear regression:

$$\nabla_{\mathbf{w}} L = \frac{1}{n} X^T (\hat{\mathbf{p}} - \mathbf{y}) \qquad \frac{\partial L}{\partial b} = \frac{1}{n} \sum_{i=1}^{n} (\hat{p}_i - y_i)$$

"Prediction minus truth, times the input." You'll see this pattern again at the output of every neural network classifier.

```playground Logistic regression from scratch
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(7)

# Two blobs of points: class 0 and class 1
n = 200
X0 = rng.normal([-1.5, -1.0], 1.0, size=(n // 2, 2))
X1 = rng.normal([1.5, 1.2], 1.0, size=(n // 2, 2))
X = np.vstack([X0, X1])
y = np.r_[np.zeros(n // 2), np.ones(n // 2)]

sigmoid = lambda z: 1 / (1 + np.exp(-z))

w, b, lr = np.zeros(2), 0.0, 0.5
for step in range(300):
    p = sigmoid(X @ w + b)
    loss = -np.mean(y * np.log(p + 1e-12) + (1 - y) * np.log(1 - p + 1e-12))
    w -= lr * X.T @ (p - y) / n
    b -= lr * np.mean(p - y)
    if step % 75 == 0:
        print(f"step {step:3d}  loss {loss:.4f}")

acc = np.mean((sigmoid(X @ w + b) >= 0.5) == y)
print(f"weights {w.round(2)}, bias {b:.2f}, training accuracy {acc:.1%}")

# Plot the probability surface and the decision boundary (where p = 0.5)
gx, gy = np.meshgrid(np.linspace(-5, 5, 200), np.linspace(-5, 5, 200))
P = sigmoid(np.c_[gx.ravel(), gy.ravel()] @ w + b).reshape(gx.shape)
fig, ax = plt.subplots(figsize=(6.5, 5))
cs = ax.contourf(gx, gy, P, levels=20, cmap="PuOr_r", alpha=0.75)
ax.contour(gx, gy, P, levels=[0.5], colors="black", linewidths=2)
ax.scatter(X[:, 0], X[:, 1], c=y, cmap="PuOr_r", edgecolor="white", s=25)
fig.colorbar(cs, label="P(class 1)")
ax.set_title("Logistic regression: probability and decision boundary")
plt.show()
```

## More than two classes: softmax regression

For $K$ classes, compute one score per class and turn them into probabilities with **softmax**, then use the multi-class cross-entropy $-\log \hat{p}_{\text{correct}}$. scikit-learn does this automatically when `y` has more than two values.

## The scikit-learn way

```python
from sklearn.linear_model import LogisticRegression

clf = LogisticRegression(max_iter=1000)
clf.fit(X_train, y_train)
clf.predict(X_test)            # class labels
clf.predict_proba(X_test)      # probabilities, one column per class
```

## Thresholds are a business decision

0.5 isn't sacred. A cancer screening model might flag anything above 0.1, because missing a case is far worse than a false alarm. A spam filter might require 0.95, because losing a real email is worse than seeing some spam. The model gives probabilities; **you** choose the trade-off. You'll measure it properly in the metrics lesson.

## Limits

The decision boundary is a straight line. Data that's separated by a curve, like one class in a ring around another, can't be split by logistic regression on raw features. You can add features (like $x_1^2 + x_2^2$), or use models that bend: trees, kernels, or neural networks.

:::exercise Practice
1. In the playground, move the blobs closer together (e.g. centres ±0.5). What happens to accuracy and to the steepness of the probability surface?
2. Train scikit-learn's `LogisticRegression` on the same data and compare `coef_` and `intercept_` with your weights.
3. Use `load_breast_cancer` from scikit-learn: train a logistic regression (standardize first!) and report test accuracy.
:::

```quiz
? What does the sigmoid do in logistic regression?
+ Squashes the linear score into a probability between 0 and 1
- Selects the most important features
- Makes the decision boundary curved
> σ(z) = 1 / (1 + e^(−z)) maps any number into (0, 1).

? What shape is logistic regression's decision boundary?
- A circle
+ A straight line (or flat plane in higher dimensions)
- Any shape the data needs
> It's where w·x + b = 0, a linear equation.

? Why might you lower the threshold below 0.5?
- To increase accuracy on every dataset
+ When missing a positive case is much more costly than a false alarm
- To make the model train faster
> The threshold sets the trade-off between kinds of mistakes.
```
