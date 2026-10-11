---
title: Tensors and Autograd
minutes: 35
---

You've built a neural network by hand. **PyTorch** gives you the same building blocks, plus three superpowers: **automatic differentiation** (no more hand-derived backward passes), **GPU acceleration**, and a huge library of ready-made layers. It's the most widely used deep learning framework in research and industry.

:::note Running PyTorch
PyTorch can't run inside this browser, so this module's PyTorch code is for your own machine or a free [Google Colab](https://colab.research.google.com/) notebook (Runtime → Change runtime type → GPU). Install it locally with `pip install torch torchvision`, or follow the selector at [pytorch.org](https://pytorch.org/get-started/locally/).
:::

## Tensors

A **tensor** is PyTorch's version of a NumPy array: an n-dimensional grid of numbers. The API will feel familiar:

```python
import torch

x = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
torch.zeros(2, 3)
torch.randn(64, 784)              # standard normal
torch.arange(10)

x.shape, x.dtype                  # torch.Size([2, 2]), torch.float32
x @ x                             # matrix multiply
x.mean(dim=0)                     # "dim" instead of "axis"
x.reshape(4) ; x.view(4)          # reshape (view requires contiguous memory)
x.unsqueeze(0).shape              # add a dimension: torch.Size([1, 2, 2])
```

Converting between NumPy and PyTorch is cheap:

```python
t = torch.from_numpy(np_array)    # shares memory with the array
a = t.numpy()                     # back again (CPU tensors only)
```

:::tip float32 by default
Deep learning uses 32-bit floats (and often 16-bit) rather than NumPy's default 64-bit. They're half the memory and much faster on GPUs, and the extra precision rarely matters for training.
:::

## Devices: CPU and GPU

Tensors live on a **device**. Moving the model and the data to a GPU can make training 10–100× faster:

```python
device = ("cuda" if torch.cuda.is_available()
          else "mps" if torch.backends.mps.is_available()   # Apple silicon
          else "cpu")

x = torch.randn(1000, 1000, device=device)
y = x.to("cpu")
```

All tensors in an operation must be on the same device. "Expected all tensors to be on the same device" is an error you'll meet often.

## Autograd

Mark a tensor with `requires_grad=True` and PyTorch records every operation on it, building the computational graph you drew in the chain rule lesson. Calling `.backward()` on the result fills in `.grad` for every input:

```python
w = torch.tensor(0.5, requires_grad=True)
b = torch.tensor(-1.0, requires_grad=True)
x, y = 2.0, 1.0

loss = (torch.sigmoid(w * x + b) - y) ** 2
loss.backward()

print(w.grad, b.grad)     # tensor(-0.5000) tensor(-0.2500)
```

Those are exactly the numbers your `Value` engine produced in module 4. PyTorch's autograd is the same idea, implemented in C++ for every operation you might need.

Three rules to remember:

1. **Gradients accumulate.** Each `.backward()` *adds* to `.grad`, so zero them before each step (`optimizer.zero_grad()` does it for you).
2. **Turn tracking off for inference** to save memory and time: wrap evaluation code in `with torch.no_grad():`.
3. **`.item()`** turns a one-element tensor into a Python number for logging. `.detach()` cuts a tensor out of the graph.

## Gradient descent with autograd

Here's linear regression again, with autograd doing the calculus:

```python
torch.manual_seed(0)
X = torch.rand(100, 1) * 10
y = 3 * X + 5 + torch.randn(100, 1)

w = torch.zeros(1, requires_grad=True)
b = torch.zeros(1, requires_grad=True)

for step in range(1000):
    loss = ((X * w + b - y) ** 2).mean()
    loss.backward()                   # compute dloss/dw and dloss/db
    with torch.no_grad():             # update without recording it in the graph
        w -= 0.01 * w.grad
        b -= 0.01 * b.grad
    w.grad.zero_()
    b.grad.zero_()

print(w.item(), b.item())             # ≈ 3, ≈ 5
```

## What you can now skip

Compare this with your NumPy network: no `backward()` function, no hand-derived gradients, no gradient checks for every layer. You describe the forward computation, and autograd handles the rest, for convolutions, attention layers or any architecture you invent.

:::exercise Practice (in Colab or locally)
1. Create a random 3×4 tensor, move it to the GPU if one is available, and compute its row sums.
2. Use autograd to find the derivative of $f(x) = x^3 - 3x$ at $x = 2$. Check it by hand ($3x^2 - 3 = 9$).
3. Call `loss.backward()` twice without zeroing the gradients. What happens to `w.grad`?
:::

```quiz
? What does `loss.backward()` do?
+ Computes the gradient of the loss with respect to every tensor that requires gradients, storing it in .grad
- Undoes the last training step
- Runs the model in reverse to reconstruct the input
> It runs backpropagation through the recorded graph.

? Why call `optimizer.zero_grad()` every step?
- To reset the weights
+ Because gradients accumulate across backward calls
- To move the gradients to the GPU
> Without zeroing, each step would use the sum of all previous gradients.

? What does `with torch.no_grad():` do?
- Freezes the model's weights permanently
+ Stops PyTorch recording operations for autograd, saving memory and time
- Sets all gradients to zero
> Use it for evaluation and for manual parameter updates.
```
