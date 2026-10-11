---
title: Overfitting, Validation and Regularization
minutes: 40
---

A model that scores 100% on its training data might be useless. It may have **memorized** the examples, noise included, instead of learning the pattern. The whole point of ML is **generalization**: doing well on data the model has never seen. This lesson is about measuring that honestly and improving it.

## Underfitting and overfitting

- **Underfitting:** the model is too simple to capture the pattern. Bad on training data, bad on new data.
- **Overfitting:** the model is so flexible it fits the noise. Great on training data, bad on new data.
- **Just right:** captures the pattern, ignores the noise.

```playground Polynomial degree: too simple, too complex
import numpy as np
import matplotlib.pyplot as plt
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.metrics import mean_squared_error

rng = np.random.default_rng(2)
f = lambda x: np.sin(2 * np.pi * x)
x_train = np.sort(rng.random(15)); y_train = f(x_train) + rng.normal(0, 0.25, 15)
x_val = np.sort(rng.random(100));  y_val = f(x_val) + rng.normal(0, 0.25, 100)

degrees = range(1, 15)
train_err, val_err = [], []
xs = np.linspace(0, 1, 300)
fig, axes = plt.subplots(1, 4, figsize=(15, 3.6))
for d in degrees:
    model = make_pipeline(PolynomialFeatures(d), LinearRegression()).fit(x_train[:, None], y_train)
    train_err.append(mean_squared_error(y_train, model.predict(x_train[:, None])))
    val_err.append(mean_squared_error(y_val, model.predict(x_val[:, None])))
    if d in (1, 4, 14):
        ax = axes[[1, 4, 14].index(d)]
        ax.scatter(x_train, y_train, s=20)
        ax.plot(xs, np.clip(model.predict(xs[:, None]), -2, 2), c="purple")
        ax.set_title(f"degree {d}: " + {1: "underfit", 4: "good fit", 14: "overfit"}[d]); ax.set_ylim(-2, 2)

axes[3].plot(degrees, train_err, "o-", label="training error")
axes[3].plot(degrees, val_err, "o-", label="validation error")
axes[3].set(yscale="log", xlabel="polynomial degree", title="Error vs model complexity"); axes[3].legend()
fig.tight_layout(); plt.show()
print("best degree by validation error:", list(degrees)[int(np.argmin(val_err))])
```

Look at the last chart: training error keeps falling as the model gets more complex, but validation error falls, then rises. The sweet spot is at the bottom of the validation curve.

## Train, validation and test sets

To measure generalization, hold data back:

| Split | Typical size | Used for |
|---|---|---|
| **Train** | 60–80% | fitting the parameters |
| **Validation** | 10–20% | choosing models and hyperparameters |
| **Test** | 10–20% | one final, honest score, used **once** at the end |

Why three sets? Every time you use the validation score to make a decision, a little information about it leaks into your choices. After enough tuning you overfit the validation set too. The test set is your last line of defence.

:::warning Data leakage
**Leakage** is when information from outside the training set sneaks into training. Classic examples: standardizing with the mean of the *whole* dataset before splitting, including a feature that's only known after the outcome (like "refund issued" when predicting fraud), or the same customer appearing in both train and test. Leakage gives brilliant scores that collapse in production. Always split first, then fit any preprocessing on the training set only.
:::

## Cross-validation

With small datasets, one validation split is noisy. **k-fold cross-validation** splits the training data into $k$ folds, trains $k$ times (each time validating on a different fold), and averages the scores:

```python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(model, X_train, y_train, cv=5)
print(scores.mean(), scores.std())
```

## Regularization

**Regularization** discourages overly complex models by adding a penalty on the size of the weights to the loss:

$$L_{\text{ridge}} = \text{MSE} + \lambda \sum_j w_j^2 \qquad L_{\text{lasso}} = \text{MSE} + \lambda \sum_j |w_j|$$

- **L2 (Ridge)** shrinks all weights smoothly toward zero.
- **L1 (Lasso)** pushes some weights to exactly zero, doing feature selection for you.
- $\lambda$ (`alpha` in scikit-learn) controls the strength: bigger means simpler.

Big weights let a model swing wildly to hit every noisy point; penalizing them smooths it out. In neural networks the same idea is called **weight decay**, used alongside **dropout** and **early stopping**.

```python
from sklearn.linear_model import Ridge
model = make_pipeline(PolynomialFeatures(14), Ridge(alpha=1e-3))
```

## The bias–variance trade-off

The error of a model on new data comes from two sources:

- **Bias**: error from wrong assumptions (a line can't fit a curve). Causes underfitting.
- **Variance**: error from sensitivity to the particular training sample. Causes overfitting.

Simple models have high bias and low variance; flexible models the opposite. More data reduces variance, which is why big data lets you use big models.

:::exercise Practice
1. Replace `LinearRegression()` with `Ridge(alpha=0.001)` in the playground. What happens to the degree-14 fit and to the validation curve?
2. Increase the training set from 15 to 200 points. How does the degree-14 model behave now?
3. Use `cross_val_score` with 5 folds to pick the best polynomial degree, without touching the validation set.
:::

```quiz
? Training accuracy 99%, validation accuracy 70%. What's the most likely problem?
- Underfitting
+ Overfitting
- The learning rate is too small
> A large gap between training and validation performance is the signature of overfitting.

? Why keep a separate test set if you already have a validation set?
+ Repeatedly tuning against the validation set slowly overfits it, so you need untouched data for a final, honest score
- The test set is used to train the final model
- scikit-learn requires three splits
> Use the test set once, at the very end.

? You standardize the full dataset, then split into train and test. What's wrong?
- Nothing
+ It's leakage: test-set statistics influenced the training data
- Standardizing makes test scores worse
> Fit the scaler on the training set only, then apply it to the test set.
```
