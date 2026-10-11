---
title: Bayes' Rule
minutes: 30
---

**Bayes' rule** tells you how to update a belief when new evidence arrives. It's behind spam filters, medical diagnosis, A/B testing and a whole branch of machine learning. It also protects you from one of the most common reasoning mistakes there is.

## The formula

$$P(H \mid E) = \frac{P(E \mid H)\,P(H)}{P(E)}$$

| Term | Name | Meaning |
|---|---|---|
| $P(H)$ | prior | what you believed before seeing the evidence |
| $P(E \mid H)$ | likelihood | how probable the evidence is if the hypothesis is true |
| $P(E)$ | evidence | how probable the evidence is overall |
| $P(H \mid E)$ | posterior | your updated belief |

The denominator sums over every way the evidence could happen:

$$P(E) = P(E \mid H)\,P(H) + P(E \mid \text{not } H)\,P(\text{not } H)$$

## The medical test puzzle

A disease affects 1% of people. A test catches 95% of real cases, and wrongly flags 5% of healthy people. You test positive. How worried should you be?

$$P(\text{sick} \mid +) = \frac{0.95 \times 0.01}{0.95 \times 0.01 + 0.05 \times 0.99} = \frac{0.0095}{0.059} \approx 0.16$$

Only **16%**. Most people guess around 95%. The prior matters enormously: because the disease is rare, the false positives from the huge healthy population outnumber the true positives.

This is the **base rate fallacy**, and it matters in ML: a fraud detector that's "99% accurate" can still flag mostly innocent transactions when fraud is rare. You'll quantify this with **precision** in the next module.

```playground Bayes by counting
import numpy as np
rng = np.random.default_rng(1)

N = 1_000_000
prevalence, sensitivity, false_pos_rate = 0.01, 0.95, 0.05

sick = rng.random(N) < prevalence
positive = np.where(sick, rng.random(N) < sensitivity, rng.random(N) < false_pos_rate)

print(f"people who tested positive: {positive.sum():,}")
print(f"  …and are actually sick:   {(positive & sick).sum():,}")
print(f"P(sick | positive) ≈ {sick[positive].mean():.3f}")

# Bayes' rule, exactly
p = sensitivity * prevalence / (sensitivity * prevalence + false_pos_rate * (1 - prevalence))
print(f"Bayes' rule says:    {p:.3f}")

# A second positive test (independent): yesterday's posterior is today's prior
p2 = sensitivity * p / (sensitivity * p + false_pos_rate * (1 - p))
print(f"after a second positive test: {p2:.3f}")
```

Notice the last line: the posterior from one update becomes the prior for the next. That's how Bayesian reasoning accumulates evidence.

## Naive Bayes classifiers

To classify text, apply Bayes' rule with the words as evidence:

$$P(\text{spam} \mid w_1, \dots, w_n) \propto P(\text{spam}) \prod_{i=1}^{n} P(w_i \mid \text{spam})$$

The "naive" assumption is that words are independent given the class. That's obviously false ("New" and "York" aren't independent!), but the classifier works remarkably well anyway, trains in milliseconds, and is a strong baseline for text problems.

Two practical details:

- **Use logs.** Multiplying hundreds of small probabilities underflows to 0. Add log-probabilities instead: $\log \prod p_i = \sum \log p_i$.
- **Smooth the counts.** A word never seen in spam would give $P = 0$ and wipe out everything else. **Laplace smoothing** adds 1 to every count.

You'll build one from scratch in this module's project.

## Priors are everywhere in ML

Even outside Bayesian methods, priors show up constantly. **Regularization** (module 6) is equivalent to a prior belief that weights should be small. Starting from a **pretrained model** is a powerful prior. And for LLMs, the prompt itself shapes the model's "prior" over what comes next.

:::exercise Practice
1. Redo the medical test with a prevalence of 20%. How does the posterior change?
2. 30% of emails are spam. "Free" appears in 60% of spam and 5% of normal email. Compute $P(\text{spam} \mid \text{"free"})$ by hand.
3. Show in code that multiplying 500 probabilities of 0.01 gives 0.0, but summing their logs works fine.
:::

```quiz
? In Bayes' rule, what is the prior?
+ Your belief before seeing the evidence
- The probability of the evidence
- Your updated belief after the evidence
> The posterior is the updated belief.

? A rare-disease test is 95% accurate, yet most positives are false. Why?
- The test is broken
+ The disease is so rare that false positives from healthy people outnumber the true positives
- 95% accuracy is too low to be useful
> This is the base rate fallacy.

? Why does Naive Bayes add log-probabilities instead of multiplying probabilities?
- It's more accurate in theory
+ Multiplying many small numbers underflows to zero in floating point
- Logs make the classifier less naive
> Sums of logs are numerically stable.
```
