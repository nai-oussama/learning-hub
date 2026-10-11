---
title: Training Better: Regularization, Schedules and Transfer Learning
minutes: 45
---

Getting a network to train is step one. Getting it to train **well** (fast, stably, and generalizing to new data) takes a set of standard techniques. Then there's the biggest shortcut of all: don't start from scratch.

## Fighting overfitting

| Technique | How it helps | In PyTorch |
|---|---|---|
| **More data** | the best regularizer there is | |
| **Data augmentation** | create new training examples by flipping, cropping, rotating or recolouring images | `torchvision.transforms.v2` |
| **Dropout** | randomly zero activations during training, so neurons can't co-depend | `nn.Dropout(p=0.3)` |
| **Weight decay** | L2 penalty on the weights | `AdamW(..., weight_decay=0.01)` |
| **Early stopping** | keep the checkpoint with the best validation loss | your training loop |

```python
from torchvision.transforms import v2 as T

train_tfm = T.Compose([
    T.RandomResizedCrop(224, scale=(0.7, 1.0)),
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.2, 0.2, 0.2),
    T.ToImage(), T.ToDtype(torch.float32, scale=True),
    T.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])
```

Augment the training data only. Validation and test images should only be resized and normalized.

## Normalization layers

**Batch normalization** standardizes each channel's activations across the batch, then applies a learned scale and shift. It smooths the loss landscape, allows higher learning rates and makes training far less sensitive to initialization. **Layer normalization** standardizes across the features of each example instead. It doesn't depend on batch size, which is why transformers use it.

## Learning-rate schedules

A good learning rate early in training is too large later on. Schedules adjust it as training goes:

- **Warmup:** start tiny and ramp up over the first few hundred steps. Essential for transformers.
- **Cosine decay:** smoothly lower the rate toward zero along a cosine curve.
- **One-cycle:** warm up to a high peak, then anneal. Often the fastest way to train CNNs.

```python
scheduler = torch.optim.lr_scheduler.OneCycleLR(optimizer, max_lr=3e-3, total_steps=epochs * len(train_dl))
# inside the loop, after optimizer.step():
scheduler.step()
```

## Faster training

- **Mixed precision** runs most maths in 16-bit floats, roughly doubling speed and halving memory on modern GPUs:

```python
scaler = torch.amp.GradScaler()
with torch.autocast(device_type="cuda", dtype=torch.float16):
    loss = loss_fn(model(X), y)
scaler.scale(loss).backward()
scaler.step(optimizer)
scaler.update()
```

- **Gradient clipping** prevents rare huge gradients from wrecking training: `torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)`.
- **Bigger batches** use the GPU more efficiently. When you scale up the batch size, scale the learning rate up too.

## Transfer learning: stand on giants' shoulders

Training a large vision model from scratch takes millions of images and days of GPU time. But a network trained on **ImageNet** (1.3 million images, 1,000 classes) has already learned general-purpose features: edges, textures, shapes, object parts. You can **reuse** them:

1. Load a pretrained model.
2. Replace its final layer with one for your classes.
3. Train just the new head first (the backbone **frozen**), then optionally **fine-tune** everything with a small learning rate.

```python
from torchvision.models import resnet18, ResNet18_Weights

weights = ResNet18_Weights.DEFAULT
model = resnet18(weights=weights)

for p in model.parameters():          # freeze the pretrained backbone
    p.requires_grad = False
model.fc = nn.Linear(model.fc.in_features, n_classes)   # new head, trainable by default

optimizer = torch.optim.AdamW(model.fc.parameters(), lr=1e-3)
preprocess = weights.transforms()     # the exact preprocessing the model was trained with
```

With a few hundred images per class, transfer learning routinely beats a network trained from scratch on tens of thousands. The same idea, a big pretrained model adapted to your task, is how LLMs are used too: pretrain once at enormous cost, then fine-tune or prompt cheaply for each application.

## A training checklist

1. Start simple: a small model, no tricks, and confirm it can overfit one batch.
2. Get a full training run with sensible validation metrics.
3. Add augmentation and regularization to close the train–validation gap.
4. Tune the learning rate first, then everything else.
5. Log every run's config and metrics (you'll automate this in module 12).

:::exercise Practice (in Colab)
1. Fine-tune `resnet18` on a small dataset such as `torchvision.datasets.OxfordIIITPet` or `Flowers102`: first train only the head for 3 epochs, then unfreeze everything and train with `lr=1e-4`. Compare the accuracies.
2. Train the `SmallCNN` from the last lesson on CIFAR-10 with and without `RandomHorizontalFlip` + `RandomCrop(32, padding=4)`. How do the training and validation curves differ?
3. Add `OneCycleLR` and compare the number of epochs needed to reach 80%.
:::

```quiz
? Which data should you augment?
+ Only the training set
- Training, validation and test sets
- Only the test set
> Validation and test data should reflect real inputs.

? Why fine-tune a pretrained model instead of training from scratch?
- Pretrained models are always smaller
+ It reuses general features learned from huge datasets, so you need far less data and compute
- Training from scratch isn't possible in PyTorch
> Transfer learning is the default approach for most vision and language tasks.

? Why do transformers use layer norm rather than batch norm?
- Layer norm is newer
+ Layer norm works per example, so it doesn't depend on the batch size or batch statistics
- Batch norm can't be used with attention
> It's well suited to variable-length sequences and small batches.
```
