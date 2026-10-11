---
title: Neurons and the Perceptron
minutes: 30
---

Deep learning powers image recognition, speech, translation and LLMs, but its building block is something you already know. A single artificial **neuron** is a weighted sum followed by a simple function: logistic regression, renamed.

## One neuron

A neuron takes inputs $x_1, \dots, x_n$, multiplies each by a **weight**, adds a **bias**, and passes the total through an **activation function** $f$:

$$a = f\left(\sum_{i=1}^{n} w_i x_i + b\right) = f(\mathbf{w} \cdot \mathbf{x} + b)$$

```text
x₁ ──w₁──┐
x₂ ──w₂──┼──( Σ + b )──( f )──► a
x₃ ──w₃──┘
```

The weights say how much each input matters; the bias shifts the threshold. Learning means finding good weights and biases.

The idea is loosely inspired by biological neurons, which fire when their combined input passes a threshold. But don't push the analogy far: artificial networks are mathematical functions, not models of the brain.

## The perceptron

The first neural network, Frank Rosenblatt's **perceptron** (1958), used a step function: output 1 if $\mathbf{w} \cdot \mathbf{x} + b > 0$, otherwise 0. Its learning rule is wonderfully simple. For each mistake, nudge the weights toward the right answer:

$$\mathbf{w} \leftarrow \mathbf{w} + \eta\,(y - \hat{y})\,\mathbf{x}$$

```playground A perceptron learns AND, fails at XOR
import numpy as np

def train_perceptron(X, y, epochs=20, lr=0.1):
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(epochs):
        for xi, yi in zip(X, y):
            pred = int(xi @ w + b > 0)
            w += lr * (yi - pred) * xi
            b += lr * (yi - pred)
    return w, b

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
for name, y in {"AND": [0, 0, 0, 1], "OR": [0, 1, 1, 1], "XOR": [0, 1, 1, 0]}.items():
    w, b = train_perceptron(X, np.array(y))
    preds = (X @ w + b > 0).astype(int)
    status = "✓ learned" if list(preds) == y else "✗ impossible for one neuron"
    print(f"{name:3s}  target {y}  predicted {preds.tolist()}  {status}")
```

## The XOR problem

A single neuron draws a **straight line** through the input space. AND and OR can be separated by a line, but XOR (output 1 when exactly one input is 1) can't: its 1s sit on opposite corners. In 1969, Minsky and Papert pointed this out, and enthusiasm for neural networks collapsed for over a decade.

The fix is to **stack neurons in layers**. A hidden layer can transform the inputs into a new space where the problem *is* linearly separable. You'll build exactly that in the next lesson.

## Activation functions

Modern networks use smooth activations instead of a step, because gradient descent needs useful slopes:

| Activation | Formula | Notes |
|---|---|---|
| Sigmoid | $\frac{1}{1 + e^{-z}}$ | squashes to (0, 1); slopes vanish for large inputs; now mostly used for binary outputs |
| Tanh | $\tanh(z)$ | squashes to (−1, 1); zero-centred |
| **ReLU** | $\max(0, z)$ | the default for hidden layers: cheap, and doesn't saturate for positive inputs |
| GELU | $z \cdot \Phi(z)$ | a smooth ReLU used in transformers like GPT and BERT |

:::tip Why ReLU won
Sigmoid and tanh flatten out at the extremes, so their gradients shrink toward zero. Multiply many small gradients through many layers and the early layers stop learning: the **vanishing gradient** problem. ReLU's slope is exactly 1 for every positive input, so gradients flow through deep networks much better. Its one flaw: a neuron stuck with negative inputs outputs 0 forever ("dying ReLU"). Variants like Leaky ReLU fix that.
:::

## The universal approximation theorem

A network with just **one hidden layer** and enough neurons can approximate any continuous function as closely as you like. That's why neural networks are so general. But "enough" can mean astronomically many; in practice, **deeper** networks learn the same functions far more efficiently by building features on top of features: edges → shapes → objects.

:::exercise Practice
1. Train the perceptron on NAND (`[1, 1, 1, 0]`). Does it work?
2. Print the learned `w` and `b` for AND, and work out the line $w_1 x_1 + w_2 x_2 + b = 0$. Sketch it with the four points.
3. Plot ReLU, Leaky ReLU (slope 0.01 for negative inputs), tanh and GELU on one chart. (GELU ≈ `0.5*z*(1+np.tanh(0.7978845608*(z+0.044715*z**3)))`.)
:::

```quiz
? What does a single artificial neuron compute?
+ An activation function applied to a weighted sum of its inputs plus a bias
- The average of its inputs
- A lookup table of examples
> a = f(w·x + b).

? Why can't one neuron learn XOR?
- XOR needs more training data
+ A single neuron can only separate classes with a straight line, and XOR's classes aren't linearly separable
- The learning rate is too small
> Hidden layers solve it.

? Why is ReLU preferred over sigmoid in hidden layers?
- It's more biologically realistic
+ Its gradient doesn't vanish for positive inputs, so deep networks train better
- It outputs probabilities
> Sigmoid saturates, shrinking gradients layer after layer.
```
