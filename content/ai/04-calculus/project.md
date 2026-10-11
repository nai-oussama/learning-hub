---
title: Optimizers from Scratch
difficulty: Intermediate
time: 5–7 hours
summary: Implement SGD, momentum, RMSProp and Adam in NumPy, race them across classic test functions, and visualize their paths in a report.
---

Every deep learning framework ships with a menu of optimizers. In this project you'll write them yourself and see exactly why Adam became the default.

## Setup

```bash
mkdir optimizers && cd optimizers
python3 -m venv .venv && source .venv/bin/activate
pip install numpy matplotlib jupyter
```

## Test functions

Use these classic functions (each has a known minimum):

```python
def rosenbrock(p):          # a curved, narrow valley; minimum at (1, 1)
    x, y = p
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def rosenbrock_grad(p):
    x, y = p
    return np.array([-2 * (1 - x) - 400 * x * (y - x ** 2), 200 * (y - x ** 2)])

def bowl(p):                # stretched bowl; minimum at (0, 0)
    return p[0] ** 2 + 25 * p[1] ** 2
```

## Requirements

### Optimizers
- [ ] A base class `Optimizer` with `step(params, grad) -> new_params`
- [ ] `SGD(lr)`
- [ ] `Momentum(lr, beta=0.9)`
- [ ] `RMSProp(lr, beta=0.9, eps=1e-8)`
- [ ] `Adam(lr, beta1=0.9, beta2=0.999, eps=1e-8)` including bias correction
- [ ] Unit tests: on `bowl`, each optimizer reaches within 1e-3 of (0, 0) from (2, 2)

### Verify your gradients
- [ ] A `check_grad(f, grad_f, p)` function that compares against central differences and fails loudly on a mismatch

### Race them
- [ ] Run each optimizer on Rosenbrock from (−1.5, 2) for 2,000 steps
- [ ] Plot every path on one contour plot (use a log-scaled colour map: `levels=np.logspace(-1, 3, 20)`)
- [ ] Plot loss against step on a log y-axis for all four
- [ ] Tune each optimizer's learning rate fairly (try a small grid) and report the best setting for each

### Report
- [ ] A README with your charts and a paragraph explaining *why* momentum and Adam behave differently in the narrow valley

## Stretch goals

- [ ] Add learning-rate decay (step decay or cosine) and show its effect
- [ ] Animate the paths with `matplotlib.animation.FuncAnimation`
- [ ] Train a small linear regression with each optimizer using mini-batches, and compare
