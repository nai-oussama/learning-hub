---
title: Derivatives
minutes: 35
---

Training a model means adjusting its parameters to reduce its error. To know **which way** to adjust them, you need to know how the error changes when a parameter changes. That's exactly what a **derivative** measures.

## The derivative is a slope

The derivative of $f(x)$ at a point is the slope of the curve there: how fast $f$ changes as $x$ changes.

$$f'(x) = \frac{df}{dx} = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}$$

In words: nudge $x$ by a tiny amount $h$, see how much $f$ changes, and divide. The smaller the nudge, the more exact the answer.

- $f'(x) > 0$: going right goes uphill.
- $f'(x) < 0$: going right goes downhill.
- $f'(x) = 0$: flat. Possibly a minimum or maximum.

## You can compute it numerically

You don't need any rules to estimate a derivative; just use the definition with a small $h$:

```python
def numerical_derivative(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)   # the "central difference" is more accurate

numerical_derivative(lambda x: x**2, 3.0)   # ≈ 6.0
```

This is slow for millions of parameters, but it's a great way to **check** that a derivative you computed another way is correct. Engineers call this **gradient checking**.

## The rules you need

| Function | Derivative |
|---|---|
| $c$ (a constant) | $0$ |
| $x^n$ | $n x^{n-1}$ |
| $e^x$ | $e^x$ |
| $\ln x$ | $1/x$ |
| $c \cdot f(x)$ | $c \cdot f'(x)$ |
| $f(x) + g(x)$ | $f'(x) + g'(x)$ |
| $f(x)\,g(x)$ | $f'(x)g(x) + f(x)g'(x)$ |

Example: $f(x) = 3x^2 + 2x + 1$ gives $f'(x) = 6x + 2$.

## Derivatives of ML functions

Three functions you'll differentiate over and over:

**Squared error** for one prediction $\hat{y}$ against the true $y$:

$$L = (\hat{y} - y)^2 \qquad \frac{dL}{d\hat{y}} = 2(\hat{y} - y)$$

The further off the prediction, the bigger the slope, so big mistakes get big corrections.

**Sigmoid**, which squashes any number into (0, 1):

$$\sigma(x) = \frac{1}{1 + e^{-x}} \qquad \sigma'(x) = \sigma(x)\,(1 - \sigma(x))$$

**ReLU**, the most common activation in deep learning:

$$\text{ReLU}(x) = \max(0, x) \qquad \text{ReLU}'(x) = \begin{cases} 1 & x > 0 \\ 0 & x < 0 \end{cases}$$

```playground Slopes, visualized
import numpy as np
import matplotlib.pyplot as plt

def numerical_derivative(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)

sigmoid = lambda x: 1 / (1 + np.exp(-x))
f = lambda x: x**3 - 3 * x

x = np.linspace(-2.5, 2.5, 200)
fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 4))

a1.plot(x, f(x), label="f(x) = x³ − 3x")
a1.plot(x, numerical_derivative(f, x), "--", label="f'(x) (numerical)")
a1.axhline(0, c="gray", lw=0.6)
for x0 in [-1.6, 0.5, 2.0]:                 # tangent lines
    s = numerical_derivative(f, x0)
    xs = np.linspace(x0 - 0.6, x0 + 0.6, 2)
    a1.plot(xs, f(x0) + s * (xs - x0), c="purple", lw=2)
a1.set_title("Purple lines: the slope at three points"); a1.legend()

a2.plot(x, sigmoid(x), label="sigmoid")
a2.plot(x, numerical_derivative(sigmoid, x), label="numerical slope")
a2.plot(x, sigmoid(x) * (1 - sigmoid(x)), ":", lw=3, label="σ(x)(1−σ(x))")
a2.set_title("The sigmoid's derivative formula checks out"); a2.legend()
plt.show()

print("slope of x³−3x at x=1:", round(numerical_derivative(f, 1.0), 6), "(a minimum!)")
```

Notice that the sigmoid's slope is almost zero for large positive or negative inputs. That's the **vanishing gradient** problem, and it's why deep networks mostly switched to ReLU.

:::exercise Practice
1. Differentiate $f(x) = 4x^3 - x + 7$ by hand, then check your answer with `numerical_derivative` at x = 2.
2. Where is $f(x) = x^2 - 6x + 10$ minimized? (Set $f'(x) = 0$.)
3. Plot $\text{ReLU}$ and its numerical derivative. What happens exactly at x = 0?
:::

```quiz
? What does a negative derivative at a point tell you?
+ The function decreases as x increases there
- The function's value is negative there
- The point is a minimum
> The derivative is the slope, not the value.

? What is the derivative of x⁵?
- x⁴
+ 5x⁴
- 5x⁵
> The power rule: n·xⁿ⁻¹.

? What is gradient checking?
- Making sure gradients are positive
+ Comparing an analytical derivative with a numerical estimate to catch bugs
- Clipping large gradients
> Small-h finite differences are slow but reliable, which makes them perfect for tests.
```
