---
title: Convolutional Neural Networks
minutes: 45
---

An MLP treats an image as a flat list of pixels and throws away the fact that neighbouring pixels belong together. A **convolutional neural network (CNN)** keeps the image's 2-D structure and learns small pattern detectors that slide across it. CNNs made modern computer vision possible.

## Convolution: a sliding pattern detector

A convolution slides a small grid of weights, a **kernel** or **filter** (often 3×3), across the image. At each position it computes a dot product between the kernel and the patch beneath it. The output, called a **feature map**, is bright wherever the patch matches the kernel's pattern.

$$\text{out}[i, j] = \sum_{u}\sum_{v} \text{image}[i + u,\, j + v] \cdot K[u, v]$$

```playground Convolution from scratch
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits

def conv2d(img, kernel):
    kh, kw = kernel.shape
    out = np.zeros((img.shape[0] - kh + 1, img.shape[1] - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = np.sum(img[i:i + kh, j:j + kw] * kernel)   # dot product with the patch
    return out

# Upscale an 8×8 digit so the effect is easier to see
img = np.kron(load_digits().images[0], np.ones((4, 4))) / 16

kernels = {
    "vertical edges":   np.array([[1, 0, -1], [2, 0, -2], [1, 0, -1]]),
    "horizontal edges": np.array([[1, 2, 1], [0, 0, 0], [-1, -2, -1]]),
    "blur":             np.ones((3, 3)) / 9,
    "sharpen":          np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]]),
}

fig, axes = plt.subplots(1, 5, figsize=(15, 3.2))
axes[0].imshow(img, cmap="gray_r"); axes[0].set_title("input")
for ax, (name, k) in zip(axes[1:], kernels.items()):
    ax.imshow(conv2d(img, k), cmap="RdBu"); ax.set_title(name)
for ax in axes: ax.axis("off")
plt.show()
```

These kernels were designed by hand. In a CNN, the kernel values are **learned weights**: training discovers whichever detectors help classify the images.

## Why convolutions work so well

- **Local connectivity:** each output only looks at a small neighbourhood, matching how visual patterns work.
- **Weight sharing:** the same kernel is used at every position, so a 3×3 filter has 9 weights whether the image is 32×32 or 4000×3000. Compare that with a dense layer from a 224×224×3 image to 1,000 units: 150 million weights.
- **Translation equivariance:** a cat's ear is detected wherever it appears in the image.

## The pieces of a CNN

- **Channels:** a colour image has 3 input channels (RGB). A conv layer with 64 filters outputs 64 channels, each a different feature map.
- **Stride:** how far the kernel moves each step. Stride 2 halves the width and height.
- **Padding:** adding a border of zeros so the output keeps the input's size (`padding=1` for 3×3 kernels).
- **Pooling:** downsampling, usually **max pooling**, which keeps the largest value in each 2×2 block. It shrinks the feature maps and adds a little robustness to small shifts.

Output size for input $n$, kernel $k$, padding $p$ and stride $s$:

$$n_{\text{out}} = \left\lfloor \frac{n + 2p - k}{s} \right\rfloor + 1$$

## A hierarchy of features

Stacked conv layers build up complexity: early layers detect edges and colours, middle layers detect textures and parts (eyes, wheels), and deep layers respond to whole objects. Each layer's receptive field (the patch of the original image it can "see") grows with depth.

## A CNN in PyTorch

```python
import torch
from torch import nn

class SmallCNN(nn.Module):
    def __init__(self, n_classes=10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.Conv2d(32, 32, kernel_size=3, padding=1), nn.BatchNorm2d(32), nn.ReLU(),
            nn.MaxPool2d(2),                                   # 32×32 → 16×16
            nn.Conv2d(32, 64, kernel_size=3, padding=1), nn.BatchNorm2d(64), nn.ReLU(),
            nn.Conv2d(64, 64, kernel_size=3, padding=1), nn.BatchNorm2d(64), nn.ReLU(),
            nn.MaxPool2d(2),                                   # 16×16 → 8×8
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Dropout(0.3),
            nn.Linear(64 * 8 * 8, 256), nn.ReLU(),
            nn.Linear(256, n_classes),
        )

    def forward(self, x):                 # x: (batch, 3, 32, 32)
        return self.classifier(self.features(x))

model = SmallCNN()
print(model(torch.randn(8, 3, 32, 32)).shape)   # torch.Size([8, 10])
```

Train it on **CIFAR-10** (60,000 32×32 images in 10 classes: planes, cars, birds, cats…) with the loop from the last lesson and it reaches roughly 80–85% test accuracy. An MLP struggles to reach 55%.

:::tip Check shapes as you build
Pass a dummy batch through each part, `model.features(torch.randn(2, 3, 32, 32)).shape`, to find the right input size for the first linear layer. Shape mismatches are the most common error when building CNNs.
:::

## Famous architectures

| Year | Model | Idea |
|---|---|---|
| 1998 | LeNet | the first practical CNN, for reading cheques |
| 2012 | AlexNet | GPUs, ReLU and dropout; won ImageNet by a huge margin and started the deep learning boom |
| 2014 | VGG | very deep stacks of simple 3×3 convolutions |
| 2015 | **ResNet** | **residual connections** ($\mathbf{x} + f(\mathbf{x})$) made 100+ layer networks trainable |
| 2020 | Vision Transformer | treat image patches as tokens and use attention instead of convolution |

:::exercise Practice
1. In the playground, design a kernel that detects diagonal edges.
2. Compute the output size of a 32×32 input through `Conv2d(k=3, padding=1)`, `MaxPool2d(2)`, `Conv2d(k=5, padding=0)` and `MaxPool2d(2)`.
3. How many parameters does `nn.Conv2d(32, 64, kernel_size=3)` have? (Each of the 64 filters spans all 32 input channels, plus a bias.)
:::

```quiz
? What is weight sharing in a convolutional layer?
+ The same kernel weights are applied at every position in the image
- All the layers share one set of weights
- Weights are copied between GPUs
> That's why conv layers have so few parameters.

? What does max pooling do?
- Doubles the size of the feature map
+ Downsamples by keeping the largest value in each small block
- Averages all the channels into one
> 2×2 max pooling halves the width and height.

? Which innovation made very deep networks trainable?
- Max pooling
+ Residual (skip) connections
- Larger kernels
> ResNet's x + f(x) gives gradients a direct path through the network.
```
