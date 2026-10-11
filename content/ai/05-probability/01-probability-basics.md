---
title: Probability Basics
minutes: 30
---

Machine learning is about making predictions from noisy, incomplete data, and probability is the language for that uncertainty. A spam filter doesn't say "this is spam"; it says "this is 97% likely to be spam". A language model doesn't pick *the* next word; it outputs a probability for every possible word.

## Events and probabilities

A **probability** is a number between 0 (impossible) and 1 (certain). For equally likely outcomes:

$$P(A) = \frac{\text{outcomes where } A \text{ happens}}{\text{all possible outcomes}}$$

Rolling a fair die: $P(\text{even}) = 3/6 = 0.5$.

The probabilities of all possible outcomes add up to 1. So the probability something **doesn't** happen is $P(\text{not } A) = 1 - P(A)$.

## And, or, given

**Joint probability**, A *and* B both happen. For **independent** events (one doesn't affect the other):

$$P(A \text{ and } B) = P(A)\,P(B)$$

**Either one**, A *or* B:

$$P(A \text{ or } B) = P(A) + P(B) - P(A \text{ and } B)$$

(Subtract the overlap so it isn't counted twice.)

**Conditional probability**, A *given* that B happened:

$$P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}$$

Conditioning shrinks your world to only the cases where B is true. Classification is entirely about conditional probability: $P(\text{spam} \mid \text{the words in this email})$.

## Simulation: the programmer's superpower

When probability maths gets tricky, **simulate it**. Generate many random trials and count. This is called the **Monte Carlo** method:

```playground Simulating probability
import numpy as np
rng = np.random.default_rng(42)
N = 100_000

# Two dice: probability that the sum is 7?
d1 = rng.integers(1, 7, N)
d2 = rng.integers(1, 7, N)
print(f"P(sum = 7) ≈ {np.mean(d1 + d2 == 7):.4f}   exact: {6/36:.4f}")

# Conditional: P(sum = 7 | first die is 6)?
first_six = d1 == 6
print(f"P(sum = 7 | d1 = 6) ≈ {np.mean((d1 + d2 == 7)[first_six]):.4f}   exact: {1/6:.4f}")

# The birthday problem: in a room of 23 people, P(two share a birthday)?
rooms = rng.integers(0, 365, size=(20_000, 23))
shared = [len(set(r)) < 23 for r in rooms]
print(f"P(shared birthday among 23) ≈ {np.mean(shared):.3f}")   # surprisingly ~0.507

# Estimate π by throwing darts at a square
pts = rng.random((N, 2))
inside = np.sum(pts ** 2, axis=1) <= 1
print(f"π ≈ {4 * inside.mean():.4f}")
```

## Random variables and expectation

A **random variable** is a number that depends on chance, like a die roll $X$. Its **expected value** is the long-run average, each outcome weighted by its probability:

$$\mathbb{E}[X] = \sum_x x \, P(X = x)$$

For a die: $\mathbb{E}[X] = (1 + 2 + 3 + 4 + 5 + 6)/6 = 3.5$.

The **variance** measures spread around that average, and the **standard deviation** $\sigma$ is its square root, in the same units as $X$:

$$\text{Var}(X) = \mathbb{E}\big[(X - \mathbb{E}[X])^2\big]$$

The **loss** you minimize in ML is an expectation too: the average error over the data distribution. Training approximates it with the average over your training set.

:::exercise Practice
1. Simulate flipping 10 coins 100,000 times. What's the probability of getting exactly 5 heads? (Exact answer: about 0.246.)
2. A test is 95% accurate and 1% of people have the condition. Simulate 1,000,000 people. Of those who test positive, what fraction actually have it? (Save your answer for the Bayes lesson.)
3. Compute the expected value and variance of a die roll with NumPy from simulation, and compare with 3.5 and 35/12.
:::

```quiz
? P(rain) = 0.3. What is P(no rain)?
+ 0.7
- 0.3
- 1.3
> Complementary events sum to 1.

? Two independent events each have probability 0.5. What's the probability of both?
- 1.0
- 0.5
+ 0.25
> Multiply probabilities of independent events.

? What does P(A | B) mean?
- The probability of A or B
+ The probability of A, given that B has happened
- The probability of A and B together
> Conditioning restricts attention to the cases where B is true.
```
