---
title: Layers and the Forward Pass
minutes: 35
---

Put many neurons side by side and you have a **layer**. Stack layers and you have a **multi-layer perceptron (MLP)**, the classic neural network. Running inputs through it to get a prediction is the **forward pass**.

## A layer is a matrix multiply

From the linear algebra module: a layer with weight matrix $W$ (shape: inputs × neurons) and bias vector $\mathbf{b}$ processes a whole batch $X$ at once:

$$H = f(XW + \mathbf{b})$$

A 2-layer network for classification looks like this:

$$H = \text{ReLU}(XW_1 + \mathbf{b}_1) \qquad Z = HW_2 + \mathbf{b}_2 \qquad \hat{P} = \text{softmax}(Z)$$

```text
input (784)  →  hidden (128, ReLU)  →  output (10, softmax)
   X              H = ReLU(XW₁+b₁)       P = softmax(HW₂+b₂)
```

- The **input layer** is just the features (e.g. 784 pixels).
- **Hidden layers** learn intermediate representations.
- The **output layer** matches the task: one unit with sigmoid for binary classification, $K$ units with softmax for $K$ classes, one linear unit for regression.

## Counting parameters

Each layer has (inputs × outputs) weights plus one bias per output. The network above has $784 \times 128 + 128 + 128 \times 10 + 10 = 101{,}770$ parameters. GPT-3 has 175 billion, but they're organized in exactly the same way.

## What hidden layers do

Each layer **re-represents** the data. A hidden layer can bend and fold the input space until classes that were tangled become separable by the final linear layer. Here's a hand-built network that solves XOR, the problem a single neuron couldn't:

```playground Solving XOR with a hidden layer
import numpy as np

relu = lambda z: np.maximum(0, z)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)

# Weights chosen by hand to show the idea (next lessons learn them automatically)
W1 = np.array([[1.0, 1.0],
               [1.0, 1.0]])
b1 = np.array([0.0, -1.0])
W2 = np.array([[1.0], [-2.0]])
b2 = np.array([0.0])

H = relu(X @ W1 + b1)        # hidden layer: h1 = x1+x2,  h2 = max(0, x1+x2−1) ("both on")
out = H @ W2 + b2            # output: h1 − 2·h2

for x, h, o in zip(X, H, out):
    print(f"input {x.astype(int)} → hidden {h} → output {o[0]:.0f}")
print("\nXOR solved: the hidden layer computed 'any' and 'both', and the output takes 'any − 2·both'.")
```

## A trainable network's forward pass

Here's the forward pass of a real 2-layer classifier with random starting weights, applied to the 8×8 digit images:

```playground Forward pass on handwritten digits
import numpy as np
from sklearn.datasets import load_digits
rng = np.random.default_rng(0)

X, y = load_digits(return_X_y=True)
X = X / 16.0                               # pixel values 0–16 → 0–1
print("batch shape:", X[:5].shape)

def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)

n_in, n_hidden, n_out = 64, 32, 10
W1 = rng.normal(0, np.sqrt(2 / n_in), (n_in, n_hidden))     # He initialization for ReLU
b1 = np.zeros(n_hidden)
W2 = rng.normal(0, np.sqrt(1 / n_hidden), (n_hidden, n_out))
b2 = np.zeros(n_out)
print("parameters:", W1.size + b1.size + W2.size + b2.size)

H = np.maximum(0, X[:5] @ W1 + b1)
P = softmax(H @ W2 + b2)
print("\nclass probabilities for 5 images (untrained, so close to uniform):")
print(P.round(2))
print("predictions:", P.argmax(axis=1), " true labels:", y[:5])
loss = -np.mean(np.log(P[np.arange(5), y[:5]]))
print(f"cross-entropy: {loss:.3f}   (random guessing among 10 classes ≈ ln 10 = {np.log(10):.3f})")
```

Untrained, the network is guessing, so its loss is about $\ln 10 \approx 2.30$. Training will push that down. That expected starting loss is a handy sanity check: if a fresh classifier starts far from $\ln K$, something is wrong.

## Initialization matters

If all weights start at zero, every neuron in a layer computes the same thing and receives the same gradient, so they never become different. Random initialization breaks that symmetry. The **scale** matters too: too large and activations explode through the layers, too small and they fade away. **He initialization** (variance $2/n_{\text{in}}$) is designed for ReLU layers; **Xavier/Glorot** for tanh and sigmoid. Frameworks apply sensible defaults for you.

:::exercise Practice
1. Count the parameters of a network with layers 3072 → 512 → 256 → 10 (a classifier for 32×32 colour images).
2. In the digits playground, initialize the weights with standard deviation 5 instead. What happens to the probabilities and the loss?
3. Add a second hidden layer (32 → 16) to the forward pass.
:::

```quiz
? A layer has 100 inputs and 50 neurons. How many parameters does it have?
- 150
- 5,000
+ 5,050
> 100 × 50 weights plus 50 biases.

? What should the output layer of a 10-class classifier use?
- One unit with ReLU
+ 10 units with softmax
- 10 units with ReLU
> Softmax turns 10 scores into a probability distribution.

? Why not initialize all the weights to zero?
+ Every neuron in a layer would stay identical, because they'd all get the same gradient
- Zero weights make the loss infinite
- Frameworks don't allow it
> Random initialization breaks the symmetry.
```
