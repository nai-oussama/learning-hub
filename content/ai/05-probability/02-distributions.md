---
title: Probability Distributions
minutes: 35
---

A **probability distribution** describes how likely each possible value is. Choosing the right distribution is how you tell a model what kind of output to produce: a yes/no answer, a category, or a number.

## Discrete distributions

Discrete distributions cover countable outcomes.

**Bernoulli**: one yes/no trial with success probability $p$. Every binary classifier predicts a Bernoulli $p$.

$$P(X = 1) = p \qquad P(X = 0) = 1 - p$$

**Binomial**: the number of successes in $n$ independent Bernoulli trials (e.g. heads in 10 flips).

**Categorical**: one draw from $K$ categories, each with its own probability, summing to 1. When an image classifier says "cat 0.7, dog 0.2, fox 0.1", that's a categorical distribution, produced by softmax. A language model's next-token prediction is a categorical distribution over its whole vocabulary.

## Continuous distributions

For continuous values, a **probability density function (PDF)** gives relative likelihoods, and probabilities are areas under the curve.

**Uniform**: every value in a range is equally likely.

**Normal (Gaussian)**: the bell curve, defined by its mean $\mu$ and standard deviation $\sigma$:

$$p(x) = \frac{1}{\sigma\sqrt{2\pi}} \exp\!\left(-\frac{(x - \mu)^2}{2\sigma^2}\right)$$

Rules of thumb for normal data: about 68% of values lie within $1\sigma$ of the mean, 95% within $2\sigma$, and 99.7% within $3\sigma$.

## Why the normal distribution is everywhere

The **Central Limit Theorem** says that the average of many independent random values is approximately normal, **whatever** their original distribution. Measurement noise, heights and test scores are sums of many small effects, so they look normal. It's also why neural network weights are typically initialized from a normal distribution, and why averaging many models (ensembles) gives stable predictions.

```playground Distributions and the Central Limit Theorem
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(0)

fig, axes = plt.subplots(2, 3, figsize=(13, 6.5))

axes[0, 0].bar([0, 1], [0.3, 0.7], color="teal"); axes[0, 0].set_title("Bernoulli(p=0.7)")
axes[0, 1].hist(rng.binomial(10, 0.5, 50_000), bins=np.arange(12) - 0.5, color="teal", rwidth=0.85)
axes[0, 1].set_title("Binomial(n=10, p=0.5)")
axes[0, 2].bar(["cat", "dog", "fox"], [0.7, 0.2, 0.1], color="slateblue"); axes[0, 2].set_title("Categorical (a classifier's output)")

# Central Limit Theorem: averages of a very NON-normal distribution
skewed = lambda size: rng.exponential(1.0, size)
for ax, n in zip(axes[1], [1, 5, 50]):
    means = skewed((20_000, n)).mean(axis=1)
    ax.hist(means, bins=60, density=True, color="purple", alpha=0.75)
    ax.set_title(f"Average of {n} exponential draws")
fig.suptitle("Top: discrete distributions · Bottom: the CLT turns skewed data into a bell curve")
fig.tight_layout()
plt.show()

heights = rng.normal(170, 10, 100_000)
print(f"within 1σ: {np.mean(abs(heights - 170) < 10):.3f}   within 2σ: {np.mean(abs(heights - 170) < 20):.3f}")
```

## Sampling with temperature

When a language model generates text, it **samples** from its categorical distribution. A **temperature** $T$ reshapes the distribution first, by dividing the logits before softmax:

$$p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}$$

- $T < 1$ sharpens it: more predictable, more repetitive.
- $T > 1$ flattens it: more varied, more random.
- $T \to 0$ always picks the most likely token (greedy decoding).

Many model APIs let you set the temperature directly. Some newer models manage sampling themselves and reject the parameter, giving you other controls instead. You'll see both in module 11.

:::exercise Practice
1. Sample 10,000 values from `rng.normal(100, 15)` (IQ scores). What fraction are above 130?
2. Write `sample_with_temperature(logits, T)` and draw 1,000 samples at T = 0.2, 1 and 3 from the logits `[2.0, 1.0, 0.2, -1.0]`. Plot how often each index is chosen.
3. Repeat the CLT experiment with `rng.uniform`. How many draws per average until it looks normal?
:::

```quiz
? A classifier picks one of 10 classes. Which distribution describes its output?
- Normal
- Bernoulli
+ Categorical
> A probability for each of K categories, summing to 1.

? What does the Central Limit Theorem say?
+ Averages of many independent values are approximately normally distributed
- All data is normally distributed
- Larger samples have larger variance
> It holds whatever the shape of the original distribution.

? What does raising the sampling temperature do?
- Makes outputs more deterministic
+ Flattens the distribution, so outputs are more varied
- Makes the model larger
> Dividing logits by a big T shrinks the differences between them.
```
