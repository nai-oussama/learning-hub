---
title: Models, Data and the Training Loop
minutes: 45
---

PyTorch organizes deep learning code around three pieces: an `nn.Module` for the model, a `Dataset` and `DataLoader` for the data, and an optimizer for the updates. Learn this structure once and you can read almost any PyTorch project.

## Defining a model with nn.Module

```python
import torch
from torch import nn

class MLP(nn.Module):
    def __init__(self, n_in=784, n_hidden=256, n_out=10):
        super().__init__()
        self.net = nn.Sequential(
            nn.Flatten(),                 # (batch, 1, 28, 28) → (batch, 784)
            nn.Linear(n_in, n_hidden),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(n_hidden, n_out),   # raw scores (logits): no softmax here
        )

    def forward(self, x):
        return self.net(x)

model = MLP()
print(sum(p.numel() for p in model.parameters()))   # 203,530 parameters
```

- Layers assigned as attributes are registered automatically, so `model.parameters()` finds every weight.
- You only write `forward`. Autograd derives the backward pass.
- Output **logits**, not probabilities. `nn.CrossEntropyLoss` applies log-softmax internally, which is more numerically stable.

## Datasets and DataLoaders

A `Dataset` needs `__len__` and `__getitem__`, the same two methods you wrote in module 1. A `DataLoader` batches, shuffles and loads it in parallel:

```python
from torch.utils.data import DataLoader, random_split
from torchvision import datasets, transforms

tfm = transforms.Compose([transforms.ToTensor(), transforms.Normalize((0.1307,), (0.3081,))])
full = datasets.MNIST("data", train=True, download=True, transform=tfm)
test_ds = datasets.MNIST("data", train=False, download=True, transform=tfm)
train_ds, val_ds = random_split(full, [55_000, 5_000], generator=torch.Generator().manual_seed(0))

train_dl = DataLoader(train_ds, batch_size=128, shuffle=True, num_workers=2, drop_last=True)
val_dl = DataLoader(val_ds, batch_size=512)
```

## The training loop

This is the loop you wrote in NumPy, in idiomatic PyTorch:

```python
device = "cuda" if torch.cuda.is_available() else "cpu"
model = MLP().to(device)
loss_fn = nn.CrossEntropyLoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)

def train_one_epoch(model, loader):
    model.train()                                  # enables dropout
    total = 0.0
    for X, y in loader:
        X, y = X.to(device), y.to(device)
        logits = model(X)                          # 1. forward
        loss = loss_fn(logits, y)                  # 2. loss
        optimizer.zero_grad()                      # 3. clear old gradients
        loss.backward()                            # 4. backward
        optimizer.step()                           # 5. update
        total += loss.item() * len(X)
    return total / len(loader.dataset)

@torch.no_grad()
def evaluate(model, loader):
    model.eval()                                   # disables dropout
    correct = loss = 0.0
    for X, y in loader:
        X, y = X.to(device), y.to(device)
        logits = model(X)
        loss += loss_fn(logits, y).item() * len(X)
        correct += (logits.argmax(1) == y).sum().item()
    n = len(loader.dataset)
    return loss / n, correct / n

best = float("inf")
for epoch in range(10):
    train_loss = train_one_epoch(model, train_dl)
    val_loss, val_acc = evaluate(model, val_dl)
    print(f"epoch {epoch}  train {train_loss:.4f}  val {val_loss:.4f}  acc {val_acc:.2%}")
    if val_loss < best:                            # keep the best checkpoint
        best = val_loss
        torch.save(model.state_dict(), "best.pt")
```

This MLP reaches about 98% on MNIST in a few epochs.

:::warning model.train() and model.eval()
Layers like dropout and batch normalization behave differently while training and while evaluating. Forgetting `model.eval()` before validation gives noisy, pessimistic scores, and forgetting `model.train()` afterwards silently turns regularization off. Always switch modes explicitly.
:::

## Saving and loading

Save the **state dict** (a dictionary of the weights), not the whole object:

```python
torch.save(model.state_dict(), "model.pt")

model = MLP()
model.load_state_dict(torch.load("model.pt", map_location="cpu"))
model.eval()
```

## The same loop, everywhere

Image classifiers, speech models and LLM fine-tuning all use this exact five-step loop: forward, loss, zero_grad, backward, step. What changes is the model, the data and the loss. Libraries like PyTorch Lightning and Hugging Face's `Trainer` wrap it to save typing, but they run the same loop underneath.

:::exercise Practice (in Colab or locally)
1. Run the MNIST loop above. Then remove `nn.Dropout` and compare the gap between training and validation loss.
2. Swap `AdamW` for `torch.optim.SGD(model.parameters(), lr=0.1, momentum=0.9)`. Which converges faster?
3. Write a `predict(model, image)` function that returns the predicted digit and its probability (apply `torch.softmax` to the logits).
:::

```quiz
? Why does the model output logits instead of applying softmax itself?
+ nn.CrossEntropyLoss applies log-softmax internally, which is more numerically stable
- Softmax isn't available in PyTorch
- Logits train faster on GPUs
> Apply softmax yourself only when you need probabilities for display or decisions.

? What are the five steps inside a PyTorch training loop?
- load, normalize, predict, save, repeat
+ forward, loss, zero_grad, backward, step
- shuffle, batch, forward, evaluate, log
> These five lines are in almost every PyTorch project.

? What's the recommended way to save a model's weights?
- pickle the whole model object
+ torch.save(model.state_dict(), path)
- Write the weights to a CSV file
> State dicts survive code refactoring and are portable.
```
