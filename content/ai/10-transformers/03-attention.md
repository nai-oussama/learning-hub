---
title: Attention
minutes: 45
---

**Attention** is the idea at the heart of every modern LLM. Instead of squeezing the past into one hidden state, each token can look at every other token, decide which ones are relevant, and pull in information from them. In "The animal didn't cross the street because **it** was too tired", attention is how the model links "it" to "animal".

## Queries, keys and values

Attention is a soft, learnable dictionary lookup. Each token produces three vectors by multiplying its embedding by three learned weight matrices:

- **Query** $\mathbf{q}$: what am I looking for?
- **Key** $\mathbf{k}$: what do I contain?
- **Value** $\mathbf{v}$: what information will I pass on if someone attends to me?

Each token's query is compared with every token's key using a dot product. A high score means "relevant". Softmax turns the scores into weights that sum to 1, and the output is the weighted average of the values.

## Scaled dot-product attention

For a whole sequence at once, with $Q$, $K$ and $V$ as matrices (one row per token):

$$\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^T}{\sqrt{d_k}}\right) V$$

Step by step, for a sequence of $T$ tokens:

1. $QK^T$ is a $T \times T$ matrix of scores: row $i$ says how much token $i$ should attend to each token.
2. Divide by $\sqrt{d_k}$ (the key dimension). Without this, dot products grow with dimension, softmax saturates, and gradients vanish.
3. Softmax each row, so each token's attention weights sum to 1.
4. Multiply by $V$: each output row is a weighted mix of the value vectors.

## Causal masking

A language model predicting token $i$ must not peek at tokens after $i$. A **causal mask** sets the scores for future positions to $-\infty$ before the softmax, so their weights become exactly 0. This lets the model train on every position of a sequence in parallel without cheating.

```playground Self-attention in NumPy
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(0)

tokens = ["the", "cat", "sat", "on", "the", "mat"]
T, d_model, d_k = len(tokens), 16, 8

X = rng.normal(size=(T, d_model))                  # token embeddings (+ positions)
W_q = rng.normal(0, d_model ** -0.5, (d_model, d_k))
W_k = rng.normal(0, d_model ** -0.5, (d_model, d_k))
W_v = rng.normal(0, d_model ** -0.5, (d_model, d_k))

def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

def attention(X, causal=True):
    Q, K, V = X @ W_q, X @ W_k, X @ W_v            # (T, d_k) each
    scores = Q @ K.T / np.sqrt(d_k)                # (T, T)
    if causal:
        future = np.triu(np.ones((T, T), dtype=bool), k=1)
        scores = np.where(future, -np.inf, scores) # no peeking ahead
    weights = softmax(scores)                      # each row sums to 1
    return weights @ V, weights

out, w = attention(X)
print("output shape:", out.shape, "  rows of weights sum to:", w.sum(axis=1).round(3))
print("token 'sat' attends to:", {t: round(float(a), 2) for t, a in zip(tokens, w[2]) if a > 0})

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
for ax, causal in zip(axes, [False, True]):
    _, w = attention(X, causal)
    ax.imshow(w, cmap="Purples")
    ax.set_xticks(range(T), tokens); ax.set_yticks(range(T), tokens)
    ax.set_xlabel("attends to (keys)"); ax.set_ylabel("token (queries)")
    ax.set_title("causal (GPT-style)" if causal else "bidirectional (BERT-style)")
fig.tight_layout(); plt.show()
```

These weight matrices are random, so the attention pattern is arbitrary. Training shapes $W_Q$, $W_K$ and $W_V$ until the patterns become meaningful: pronouns attending to the nouns they refer to, verbs to their subjects, closing brackets to opening ones.

## Multi-head attention

One attention pattern can't capture every relationship at once. **Multi-head attention** runs several attention operations ("heads") in parallel, each with its own smaller $W_Q$, $W_K$ and $W_V$, then concatenates their outputs and mixes them with one more matrix:

$$\text{MultiHead}(X) = \text{Concat}(\text{head}_1, \dots, \text{head}_h)\,W_O$$

Different heads learn different jobs: one tracks the previous token, another links subjects and verbs, another follows quotation marks.

## The cost of attention

The score matrix is $T \times T$, so attention's compute and memory grow with the **square** of the sequence length. Doubling the context window quadruples that work. That's why long context windows were hard, and why techniques like FlashAttention (which computes attention without ever materializing the full matrix) and KV caching matter so much in practice.

:::exercise Practice
1. Set `d_k = 512` and remove the `/ np.sqrt(d_k)`. Print the attention weights. What happens to the softmax?
2. Implement multi-head attention with 4 heads of size 4: split `Q`, `K` and `V` into 4 slices along the last axis, attend in each, and concatenate.
3. Make token "mat" (index 5) a near-copy of "cat" (index 1) in `X`. Does "mat" attend more strongly to "cat" now? Why?
:::

```quiz
? In attention, what does the query–key dot product measure?
+ How relevant each token is to the token doing the attending
- The distance between two tokens' positions
- The probability of the next token
> High scores become high attention weights after softmax.

? Why divide the scores by √d_k?
- To normalize the values
+ To stop large dot products from saturating the softmax and killing the gradients
- To make the matrix square
> Dot products grow with dimension, so they're rescaled.

? What does the causal mask do?
- Hides padding tokens
+ Prevents each position from attending to future tokens
- Randomly drops attention weights
> Future scores are set to −∞, so their weights become 0.
```
