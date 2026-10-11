---
title: The Chain Rule and Computational Graphs
minutes: 35
---

A neural network is a long chain of simple functions: multiply, add, activate, multiply, add, activate… and finally compute a loss. To train it, you need the derivative of the loss with respect to every weight, even those deep inside the chain. The **chain rule** is how you get it, and **backpropagation** is just the chain rule applied efficiently.

## The chain rule

If $y = f(u)$ and $u = g(x)$, then

$$\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}$$

Multiply the local slopes along the chain. Example: $y = (3x + 1)^2$. Let $u = 3x + 1$, so $y = u^2$:

$$\frac{dy}{dx} = 2u \cdot 3 = 6(3x + 1)$$

Intuition: if $u$ changes 3× as fast as $x$, and $y$ changes $2u$ times as fast as $u$, then $y$ changes $2u \cdot 3$ times as fast as $x$.

## Computational graphs

Break any expression into small steps and draw each one as a node. Take one neuron with a squared-error loss:

$$z = w x + b \qquad a = \sigma(z) \qquad L = (a - y)^2$$

```text
 w ─┐
    ├─(×)─┐
 x ─┘     ├─(+)── z ──(σ)── a ──(−y)²── L
 b ───────┘
```

**Forward pass:** compute left to right, saving every intermediate value.

**Backward pass:** start from $\partial L / \partial L = 1$ and walk right to left. At each node, multiply the incoming gradient by that node's **local** derivative:

$$\frac{\partial L}{\partial a} = 2(a - y) \qquad \frac{\partial L}{\partial z} = \frac{\partial L}{\partial a} \cdot \sigma(z)(1 - \sigma(z))$$

$$\frac{\partial L}{\partial w} = \frac{\partial L}{\partial z} \cdot x \qquad \frac{\partial L}{\partial b} = \frac{\partial L}{\partial z} \cdot 1$$

Every node only needs to know its own small derivative. The chain rule stitches them together. When a value feeds into several places, you **add** the gradients coming back from each.

## Build a tiny autograd engine

This is how PyTorch's `autograd` works under the hood, in about 40 lines. Each `Value` remembers how it was made, so it can send gradients back to its inputs:

```playground A tiny autograd engine
import math

class Value:
    def __init__(self, data, parents=(), op=""):
        self.data, self.grad = data, 0.0
        self._parents, self._op = parents, op
        self._backward = lambda: None

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other), "+")
        def backward():
            self.grad += out.grad            # d(a+b)/da = 1
            other.grad += out.grad
        out._backward = backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other), "*")
        def backward():
            self.grad += other.data * out.grad   # d(ab)/da = b
            other.grad += self.data * out.grad
        out._backward = backward
        return out

    def sigmoid(self):
        s = 1 / (1 + math.exp(-self.data))
        out = Value(s, (self,), "σ")
        def backward():
            self.grad += s * (1 - s) * out.grad
        out._backward = backward
        return out

    def __pow__(self, n):
        out = Value(self.data ** n, (self,), f"**{n}")
        def backward():
            self.grad += n * self.data ** (n - 1) * out.grad
        out._backward = backward
        return out

    def __sub__(self, other): return self + other * -1
    __radd__, __rmul__ = __add__, __mul__

    def backward(self):
        order, seen = [], set()               # topological order: inputs before outputs
        def build(v):
            if v not in seen:
                seen.add(v)
                for p in v._parents: build(p)
                order.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(order):
            v._backward()

# One neuron: L = (σ(w·x + b) − y)²
w, b = Value(0.5), Value(-1.0)
x, y = 2.0, 1.0
L = ((w * x + b).sigmoid() - y) ** 2
L.backward()
print(f"loss = {L.data:.4f}")
print(f"dL/dw = {w.grad:.4f}   dL/db = {b.grad:.4f}")

# Check against numerical derivatives
f = lambda w_, b_: (1 / (1 + math.exp(-(w_ * x + b_))) - y) ** 2
h = 1e-6
print(f"numeric: {(f(0.5 + h, -1) - f(0.5 - h, -1)) / (2*h):.4f}   {(f(0.5, -1 + h) - f(0.5, -1 - h)) / (2*h):.4f}")
```

The engine's gradients match the numerical ones. You've just built the core of a deep learning framework.

:::note Credit where it's due
This design follows Andrej Karpathy's **micrograd**, a wonderful teaching project. His video "The spelled-out intro to neural networks and backpropagation" is worth watching after this module.
:::

## Why backprop is efficient

You could compute each weight's gradient separately, but you'd redo the same work over and over. Backprop computes every gradient in **one backward pass**, costing about the same as the forward pass. That efficiency is why training networks with billions of parameters is possible at all.

:::exercise Practice
1. Use the chain rule by hand on $y = e^{3x^2}$. Check numerically at x = 0.5.
2. Add a `relu()` method to `Value` (local derivative: 1 if the input > 0, else 0).
3. Add a `tanh()` method. Its derivative is $1 - \tanh^2(x)$.
:::

```quiz
? If y = f(u) and u = g(x), what is dy/dx?
+ (dy/du) · (du/dx)
- (dy/du) + (du/dx)
- dy/du alone
> Multiply local slopes along the chain.

? In a backward pass, what happens when one value feeds into two later operations?
- Only the first gradient is kept
+ The gradients from both paths are added
- The gradients are multiplied
> That's why the engine uses += when accumulating gradients.

? Why does backpropagation need values saved from the forward pass?
- To print them for debugging
+ Local derivatives depend on them, e.g. d(w·x)/dw needs x
- It doesn't; the backward pass is independent
> This is also why training uses more memory than inference.
```
