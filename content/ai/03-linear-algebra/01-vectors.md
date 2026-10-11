---
title: Vectors and the Dot Product
minutes: 35
---

In machine learning, almost everything is a **vector**: a house is a vector of features, a word is a vector of 768 numbers, an image is a vector of pixels. Linear algebra is the maths of vectors, and it's the most important maths you'll learn for AI.

## What is a vector?

A vector is an ordered list of numbers. You can think of it two ways:

- **As data:** a house is `[bedrooms, area, age]` = `[3, 120, 15]`.
- **As an arrow:** in 2-D, `[3, 2]` is an arrow from the origin to the point (3, 2), with a **direction** and a **length**.

$$\mathbf{v} = \begin{bmatrix} 3 \\ 2 \end{bmatrix}$$

In NumPy, a vector is a 1-D array: `v = np.array([3, 2])`.

## Adding and scaling

Vectors add element by element, and multiplying by a number (a **scalar**) stretches them:

$$\mathbf{a} + \mathbf{b} = \begin{bmatrix} a_1 + b_1 \\ a_2 + b_2 \end{bmatrix} \qquad c\,\mathbf{a} = \begin{bmatrix} c\,a_1 \\ c\,a_2 \end{bmatrix}$$

Geometrically, adding places arrows tip to tail. Gradient descent, which you'll learn soon, is just repeated vector addition: `weights = weights - lr * gradient`.

## Length (the norm)

The length of a vector, written $\|\mathbf{v}\|$, comes from Pythagoras:

$$\|\mathbf{v}\| = \sqrt{v_1^2 + v_2^2 + \dots + v_n^2}$$

```python
np.linalg.norm(np.array([3, 4]))    # 5.0
```

Dividing a vector by its length gives a **unit vector**: same direction, length 1. This is called **normalizing**.

## The dot product

The **dot product** multiplies matching elements and adds them up:

$$\mathbf{a} \cdot \mathbf{b} = \sum_{i=1}^{n} a_i b_i = a_1 b_1 + a_2 b_2 + \dots + a_n b_n$$

```python
a = np.array([1, 2, 3])
b = np.array([4, 5, 6])
a @ b              # 32  (1·4 + 2·5 + 3·6)
np.dot(a, b)       # the same
```

This one operation is everywhere in AI:

- **A neuron** computes a dot product of its inputs with its weights.
- **Linear regression** predicts with $\hat{y} = \mathbf{w} \cdot \mathbf{x} + b$.
- **Attention** in transformers is built from dot products between token vectors.

## What the dot product means

Geometrically, the dot product measures how much two vectors **point the same way**:

$$\mathbf{a} \cdot \mathbf{b} = \|\mathbf{a}\|\,\|\mathbf{b}\| \cos\theta$$

- Same direction → large and positive
- Perpendicular → zero
- Opposite → negative

Dividing out the lengths gives **cosine similarity**, a score from −1 to 1. It's how search engines and RAG systems decide which documents are relevant to a question:

$$\text{cos\_sim}(\mathbf{a}, \mathbf{b}) = \frac{\mathbf{a} \cdot \mathbf{b}}{\|\mathbf{a}\|\,\|\mathbf{b}\|}$$

```playground Similarity between "word vectors"
import numpy as np

# Tiny made-up embeddings: [royalty, gender(male+), food, animal]
words = {
    "king":   np.array([0.95,  0.8, 0.0, 0.05]),
    "queen":  np.array([0.95, -0.8, 0.0, 0.05]),
    "man":    np.array([0.05,  0.9, 0.0, 0.1]),
    "woman":  np.array([0.05, -0.9, 0.0, 0.1]),
    "pizza":  np.array([0.0,   0.0, 1.0, 0.0]),
    "cat":    np.array([0.0,   0.1, 0.1, 0.95]),
}

def cos_sim(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

for w in ["queen", "man", "pizza", "cat"]:
    print(f"king · {w:6s} → {cos_sim(words['king'], words[w]):+.2f}")

# The famous analogy: king - man + woman ≈ ?
target = words["king"] - words["man"] + words["woman"]
best = max(words, key=lambda w: cos_sim(target, words[w]))
print("\nking - man + woman ≈", best)
```

Real embeddings have hundreds of dimensions learned from data rather than four hand-picked ones, but the maths is exactly this.

:::exercise Practice
1. Compute the dot product of `[1, 0]` and `[0, 1]` by hand. What does the result tell you about their angle?
2. Normalize `[3, 4]` and check that its length is 1.
3. Add a word like `"dog"` to the playground and check that it's most similar to `"cat"`.
:::

```quiz
? What is `[2, 3] · [4, -1]`?
+ 5
- 8
- [8, -3]
> 2·4 + 3·(−1) = 8 − 3 = 5. The dot product is a single number.

? Two vectors are perpendicular. What is their dot product?
- 1
+ 0
- −1
> cos(90°) = 0.

? Why is cosine similarity useful for comparing embeddings?
- It's faster than the dot product
+ It compares direction, ignoring length, so it measures how similar the meanings are
- It always returns a positive number
> Dividing by the lengths leaves only the angle between the vectors.
```
