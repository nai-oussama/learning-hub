---
title: Linear Regression from Scratch
minutes: 40
---

**Linear regression** is the "hello world" of machine learning, and it's more than a toy: every neuron in a neural network starts with the same weighted sum. In this lesson you'll train one yourself with gradient descent, using the maths from the last three modules.

## The model

With one feature, the model is a line:

$$\hat{y} = w x + b$$

With many features, it's a weighted sum, written compactly with a dot product:

$$\hat{y} = \mathbf{w} \cdot \mathbf{x} + b = w_1 x_1 + w_2 x_2 + \dots + w_n x_n + b$$

For a whole dataset at once, using matrix multiplication: $\hat{\mathbf{y}} = X\mathbf{w} + b$.

## The loss

How wrong is the model? The **mean squared error** averages the squared differences:

$$L(\mathbf{w}, b) = \frac{1}{n} \sum_{i=1}^{n} (\hat{y}_i - y_i)^2$$

Squaring makes all errors positive and punishes big errors more than small ones.

## Training with gradient descent

You derived the gradients in module 4:

$$\nabla_{\mathbf{w}} L = \frac{2}{n} X^T (\hat{\mathbf{y}} - \mathbf{y}) \qquad \frac{\partial L}{\partial b} = \frac{2}{n} \sum_{i=1}^{n} (\hat{y}_i - y_i)$$

Now loop: predict, measure the error, compute the gradient, step downhill.

```playground Train linear regression with gradient descent
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(0)

# Synthetic data: price = 3 × size + 50, plus noise
n = 100
size = rng.uniform(20, 120, n)                     # square metres
price = 3 * size + 50 + rng.normal(0, 25, n)       # thousands

# Standardize the feature so gradient descent behaves (try removing this!)
x = (size - size.mean()) / size.std()
X = x.reshape(-1, 1)
y = price

w, b, lr = np.zeros(1), 0.0, 0.1
history = []
for step in range(200):
    y_hat = X @ w + b                    # 1. predict
    err = y_hat - y                      # 2. error
    loss = np.mean(err ** 2)             # 3. loss
    grad_w = 2 / n * X.T @ err           # 4. gradients
    grad_b = 2 * err.mean()
    w -= lr * grad_w                     # 5. step downhill
    b -= lr * grad_b
    history.append(loss)

# Convert back to the original units: price = slope × size + intercept
slope = w[0] / size.std()
intercept = b - slope * size.mean()
print(f"learned: price ≈ {slope:.2f} × size + {intercept:.1f}   (true: 3 × size + 50)")
print(f"final MSE: {history[-1]:.1f}   RMSE: {np.sqrt(history[-1]):.1f}k")

fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 4))
a1.scatter(size, price, s=12, alpha=0.6)
xs = np.array([20, 120])
a1.plot(xs, slope * xs + intercept, c="purple", lw=2.5)
a1.set(title="Fitted line", xlabel="size (m²)", ylabel="price (k)")
a2.plot(history); a2.set(title="Training loss", xlabel="step", ylabel="MSE", yscale="log")
plt.show()
```

:::tip Why standardize?
If one feature ranges up to 120 and another up to 1, their gradients differ hugely in scale, and a single learning rate can't suit both. Standardizing features to mean 0 and standard deviation 1 makes the loss landscape round, so gradient descent converges fast. Try deleting the standardization line and watch it struggle.
:::

## The closed-form solution

Linear regression is special: you can solve for the best weights directly, without iterating, using the **normal equation**:

$$\mathbf{w} = (X^T X)^{-1} X^T \mathbf{y}$$

```python
X_b = np.c_[np.ones(n), size]                      # add a column of 1s for the bias
w = np.linalg.lstsq(X_b, y, rcond=None)[0]         # stable least-squares solver
```

Most models have no closed form, which is why gradient descent matters so much.

## The scikit-learn way

```python
from sklearn.linear_model import LinearRegression

model = LinearRegression().fit(size.reshape(-1, 1), price)
model.coef_, model.intercept_       # ≈ [3.0], 50
model.predict([[80]])               # price for an 80 m² home
```

## Interpreting the model

One of linear regression's strengths is that you can read it. Each weight says how much the prediction changes when that feature increases by one unit, holding the others fixed. That makes it a great first model, and a great sanity check against fancier ones.

Its weakness: it can only draw straight lines (or flat planes). If the real relationship curves, you need new features (like $x^2$) or a more flexible model.

:::exercise Practice
1. Remove the standardization in the playground. What learning rate do you now need, and how many steps?
2. Solve the same data with `np.linalg.lstsq` and compare the coefficients.
3. Generate data from $y = x^2$ plus noise. Fit a line, then add $x^2$ as a second feature and fit again. Compare the MSE.
:::

```quiz
? What does the weight w in ŷ = wx + b mean?
+ How much the prediction changes when x increases by 1
- The prediction when x = 0
- The average error
> b is the prediction when x = 0.

? Why square the errors in MSE?
- To make the maths harder
+ To make every error positive and to punish large errors more
- To make the loss smaller
> Without squaring, positive and negative errors would cancel out.

? Why standardize features before gradient descent?
- It increases accuracy on any model
+ It puts features on similar scales so one learning rate works for all of them
- It removes outliers
> Round loss landscapes are much easier to descend.
```
