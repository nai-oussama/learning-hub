---
title: Statistics, Estimation and Cross-Entropy
minutes: 40
---

Probability goes from a known model to data: "if the coin is fair, what will I see?" **Statistics** goes the other way: "given what I saw, what's the coin like?" Training an ML model is a statistics problem: estimate parameters from data. This lesson connects that idea to the loss functions you'll use every day.

## Describing data

```python
np.mean(x), np.median(x)          # centre (the median resists outliers)
np.std(x, ddof=1), np.var(x)      # spread
np.percentile(x, [25, 50, 75])    # quartiles
np.corrcoef(x, y)[0, 1]           # correlation between −1 and 1
```

:::warning Correlation is not causation
Ice cream sales and drownings are correlated because both rise in summer. A model that finds a correlation hasn't found a cause, and acting on one as if it were the other can go badly wrong.
:::

## Maximum likelihood estimation

The **likelihood** of parameters $\theta$ is how probable the observed data is under them. **Maximum likelihood estimation (MLE)** picks the $\theta$ that makes the data most probable:

$$\hat{\theta} = \arg\max_\theta \prod_{i=1}^{n} p(x_i \mid \theta)$$

Products are awkward, so take the log (which doesn't move the maximum) and flip the sign to get something to *minimize*: the **negative log-likelihood (NLL)**:

$$\text{NLL}(\theta) = -\sum_{i=1}^{n} \log p(x_i \mid \theta)$$

For a coin that landed heads $h$ times in $n$ flips, the MLE is exactly what you'd guess: $\hat{p} = h / n$.

## Your loss functions are likelihoods in disguise

This is one of the most useful ideas in ML:

- If you assume the errors are **normally distributed**, maximizing likelihood is the same as minimizing **mean squared error**. That's why MSE is the default for regression.
- If the model outputs a **probability** for each class, maximizing likelihood is the same as minimizing **cross-entropy**. That's why it's the default for classification.

## Cross-entropy

For a binary label $y \in \{0, 1\}$ and predicted probability $\hat{p}$:

$$L = -\big[\,y \log \hat{p} + (1 - y)\log(1 - \hat{p})\,\big]$$

For $K$ classes with a one-hot label, it simplifies to $-\log$ of the probability the model gave the **correct** class:

$$L = -\log \hat{p}_{\text{correct}}$$

Confident and right costs almost nothing. Confident and wrong costs a lot:

| Probability given to the correct class | Loss |
|---|---|
| 0.99 | 0.01 |
| 0.5 | 0.69 |
| 0.1 | 2.30 |
| 0.001 | 6.91 |

Language models are trained with exactly this loss, over every next token in trillions of words of text.

```playground MLE and cross-entropy
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(3)

# MLE for a biased coin: try every p and see which explains the data best
flips = rng.random(50) < 0.7                      # the true p is 0.7
ps = np.linspace(0.01, 0.99, 300)
nll = -(flips.sum() * np.log(ps) + (~flips).sum() * np.log(1 - ps))
print(f"heads: {flips.sum()}/50 → MLE p = {ps[np.argmin(nll)]:.3f} (h/n = {flips.mean():.3f})")

fig, (a1, a2) = plt.subplots(1, 2, figsize=(11, 4))
a1.plot(ps, nll); a1.axvline(flips.mean(), ls="--", c="purple")
a1.set(title="Negative log-likelihood of the coin flips", xlabel="p", ylabel="NLL")

p = np.linspace(0.001, 0.999, 300)
a2.plot(p, -np.log(p), label="true label = 1:  −log(p)")
a2.plot(p, -np.log(1 - p), label="true label = 0:  −log(1−p)")
a2.set(title="Binary cross-entropy", xlabel="predicted probability of class 1", ylabel="loss", ylim=(0, 7))
a2.legend()
plt.show()

def cross_entropy(probs, labels):
    return -np.mean(np.log(probs[np.arange(len(labels)), labels]))

probs = np.array([[0.7, 0.2, 0.1], [0.1, 0.8, 0.1], [0.3, 0.3, 0.4]])
print("cross-entropy:", round(cross_entropy(probs, np.array([0, 1, 2])), 4))
```

## Uncertainty in your measurements

Your test accuracy is itself an estimate. 85% on 100 examples is much less certain than 85% on 10,000. The **bootstrap** is a simple way to see that uncertainty: resample your test set with replacement many times and look at the spread of the scores.

```python
scores = [np.mean(rng.choice(correct, len(correct))) for _ in range(2000)]
low, high = np.percentile(scores, [2.5, 97.5])    # a 95% confidence interval
```

If two models' intervals overlap heavily, you haven't shown that one is better.

:::exercise Practice
1. Estimate the mean and standard deviation of `rng.normal(5, 2, 1000)`. These sample statistics are the MLE for a normal distribution.
2. Compute a 95% bootstrap interval for accuracy when a model gets 85 out of 100 right, and again for 850 out of 1,000.
3. Show numerically that for a fixed set of labels, cross-entropy is lowest when the predicted probabilities match the true frequencies.
:::

```quiz
? What does maximum likelihood estimation choose?
+ The parameters that make the observed data most probable
- The parameters with the smallest values
- The most common value in the data
> MLE maximizes p(data | θ).

? A model gives the correct class probability 0.01. What's its cross-entropy loss for that example?
- 0.01
- 0.99
+ About 4.6
> −log(0.01) ≈ 4.6. Confident mistakes are punished hard.

? Model A scores 86% and model B 85% on 100 test examples. What can you conclude?
- A is better
- B is better
+ Probably nothing: that difference is well within the measurement uncertainty
> With 100 examples, a confidence interval spans several percentage points.
```
