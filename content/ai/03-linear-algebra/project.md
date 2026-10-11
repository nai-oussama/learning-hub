---
title: Image Compression with SVD
difficulty: Intermediate
time: 4–6 hours
summary: Compress photographs using the singular value decomposition. Measure the trade-off between file size and quality, and explain the linear algebra behind it.
---

A greyscale image is just a matrix of pixel brightnesses. The SVD tells you how to approximate that matrix with far fewer numbers. In this project you'll build an image compressor and explore exactly how much information each singular value carries.

## Setup

```bash
mkdir svd-compression && cd svd-compression
python3 -m venv .venv && source .venv/bin/activate
pip install numpy matplotlib pillow jupyter
```

Load a photo as a matrix:

```python
import numpy as np
from PIL import Image

img = np.asarray(Image.open("photo.jpg").convert("L"), dtype=float)   # "L" = greyscale
print(img.shape)   # e.g. (800, 1200)
```

## Requirements

### Core
- [ ] `compress(img, k)` returns the rank-k approximation using `np.linalg.svd(img, full_matrices=False)`
- [ ] Show the original next to versions with k = 5, 20, 50 and 100
- [ ] `storage(m, n, k)` computes how many numbers the compressed version needs (`k * (m + n + 1)`) and the compression ratio compared with `m * n`
- [ ] Plot the singular values on a log scale. Where does the curve flatten?
- [ ] Plot cumulative "energy" (`np.cumsum(S**2) / np.sum(S**2)`). Which k keeps 95%? 99%?

### Measure quality
- [ ] Compute the mean squared error between the original and each approximation
- [ ] Plot error against k, and compression ratio against k, on the same figure (use `ax.twinx()`)
- [ ] Pick the k you would ship, and justify it in one paragraph

### Colour
- [ ] Extend `compress` to RGB images by compressing each colour channel separately
- [ ] Remember to `np.clip(result, 0, 255)` before displaying

## Explain it
- [ ] Write a README section, "Why this works", explaining in your own words what $U$, $\Sigma$ and $V^T$ are, and why the top singular values matter most

## Stretch goals

- [ ] Compare two images: a photo of a busy street and a photo of a clear sky. Which compresses better, and why?
- [ ] Write the rank-1 pieces $\sigma_i \mathbf{u}_i \mathbf{v}_i^T$ out as images. What do the first few look like?
- [ ] Build a tiny interactive slider for k with `ipywidgets`
