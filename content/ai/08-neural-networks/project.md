---
title: A NumPy Deep Learning Library
difficulty: Advanced
time: 10–14 hours
summary: Build a small, modular deep learning library in NumPy with layers, activations, losses and optimizers, then use it to train an MLP on MNIST to over 97% accuracy.
---

Frameworks like PyTorch feel magical until you've built one. In this project you'll write a miniature framework, `tinynet`, with the same design as the real thing: layers that know their own forward and backward passes, swappable losses and optimizers, and a training loop on top.

## Design

Every layer implements two methods:

```python
class Layer:
    def forward(self, x):          # compute the output and cache what backward needs
        raise NotImplementedError
    def backward(self, grad_out):  # receive dL/d(output), store dL/d(params), return dL/d(input)
        raise NotImplementedError
    def params(self):              # list of (value, grad) pairs for the optimizer
        return []
```

A network is a list of layers: forward runs them in order, backward runs them in reverse.

## Requirements

### Layers
- [ ] `Linear(n_in, n_out)` with He initialization
- [ ] `ReLU`, `Tanh` and `Sigmoid`
- [ ] `Dropout(p)` that's only active in training mode
- [ ] `Sequential(*layers)` with `forward`, `backward`, `train()` and `eval()`

### Losses
- [ ] `SoftmaxCrossEntropy` (combined, for numerical stability), returning the loss and the gradient of the logits
- [ ] `MSELoss`

### Optimizers
- [ ] `SGD(params, lr, momentum=0.0, weight_decay=0.0)`
- [ ] `Adam(params, lr=1e-3)`

### Testing
- [ ] A numerical gradient check for every layer, written as `pytest` tests
- [ ] A test that a small network can overfit 20 examples to near-zero loss

### Train on MNIST
- [ ] Load MNIST (70,000 28×28 digits) with `sklearn.datasets.fetch_openml("mnist_784", as_frame=False)`
- [ ] A `DataLoader`-style generator that yields shuffled mini-batches
- [ ] Train an MLP (784 → 256 → 128 → 10) to **over 97% test accuracy**
- [ ] Plot training and validation curves; compare SGD, SGD with momentum and Adam
- [ ] Show a grid of 16 misclassified digits with the true and predicted labels

### Document
- [ ] A README with the architecture, a results table and the curves, and a short section, "What I learned about backprop"

## Stretch goals

- [ ] Add `BatchNorm1d` and show its effect on training speed
- [ ] Add a learning-rate schedule (step decay or cosine)
- [ ] Save and load model weights with `np.savez`
- [ ] Reach 98% test accuracy
