---
title: The Transformer Architecture
minutes: 45
---

A **transformer** is built from one repeating unit, the **transformer block**, stacked many times. GPT-2 small has 12 blocks; frontier LLMs have around a hundred. Once you understand one block, you understand the architecture behind modern AI.

## Inside a transformer block

Each block has two sub-layers, each wrapped in a **residual connection** and **layer normalization**:

$$\mathbf{x} \leftarrow \mathbf{x} + \text{MultiHeadAttention}(\text{LayerNorm}(\mathbf{x}))$$

$$\mathbf{x} \leftarrow \mathbf{x} + \text{FeedForward}(\text{LayerNorm}(\mathbf{x}))$$

- **Attention** is where tokens **communicate**: information moves between positions.
- The **feed-forward network** (an MLP applied to each position separately, typically expanding to 4× the width and back with a GELU in between) is where each token **computes**: it processes what it gathered.
- **Residual connections** ($\mathbf{x} + \dots$) give gradients a direct path through dozens of layers, the ResNet trick from the CNN lesson. A useful mental model: a "residual stream" flows through the network, and each block reads from it and writes small updates back.
- **LayerNorm** keeps activations at a stable scale. Applying it *before* each sub-layer ("pre-norm") makes deep stacks train more reliably.

## The whole model (decoder-only, GPT-style)

```text
token IDs ─► token embedding + position embedding
          ─► [ transformer block ] × N
          ─► final LayerNorm
          ─► linear layer to vocabulary size (logits)
          ─► softmax ─► next-token probabilities
```

The model outputs a prediction at **every** position at once, and the causal mask ensures that position $i$ only sees tokens up to $i$. So one forward pass over a 1,000-token sequence gives 1,000 training examples.

## A transformer in PyTorch

The full model fits on one screen. This follows the structure of Andrej Karpathy's **nanoGPT**:

```python
import torch
from torch import nn
from torch.nn import functional as F

class CausalSelfAttention(nn.Module):
    def __init__(self, d_model, n_heads, block_size, dropout=0.1):
        super().__init__()
        self.n_heads = n_heads
        self.qkv = nn.Linear(d_model, 3 * d_model)     # Q, K and V in one matrix multiply
        self.proj = nn.Linear(d_model, d_model)        # W_O
        self.drop = nn.Dropout(dropout)
        mask = torch.tril(torch.ones(block_size, block_size)).bool()
        self.register_buffer("mask", mask.view(1, 1, block_size, block_size))

    def forward(self, x):
        B, T, C = x.shape
        q, k, v = self.qkv(x).split(C, dim=2)
        # (B, T, C) → (B, heads, T, head_dim)
        q, k, v = (t.view(B, T, self.n_heads, C // self.n_heads).transpose(1, 2) for t in (q, k, v))
        att = (q @ k.transpose(-2, -1)) / (k.size(-1) ** 0.5)          # (B, heads, T, T)
        att = att.masked_fill(~self.mask[:, :, :T, :T], float("-inf"))
        att = self.drop(F.softmax(att, dim=-1))
        y = (att @ v).transpose(1, 2).contiguous().view(B, T, C)        # merge the heads
        return self.proj(y)

class Block(nn.Module):
    def __init__(self, d_model, n_heads, block_size, dropout=0.1):
        super().__init__()
        self.ln1 = nn.LayerNorm(d_model)
        self.attn = CausalSelfAttention(d_model, n_heads, block_size, dropout)
        self.ln2 = nn.LayerNorm(d_model)
        self.mlp = nn.Sequential(
            nn.Linear(d_model, 4 * d_model), nn.GELU(),
            nn.Linear(4 * d_model, d_model), nn.Dropout(dropout),
        )

    def forward(self, x):
        x = x + self.attn(self.ln1(x))     # tokens communicate
        x = x + self.mlp(self.ln2(x))      # each token computes
        return x

class GPT(nn.Module):
    def __init__(self, vocab_size, block_size=256, d_model=384, n_heads=6, n_layers=6, dropout=0.1):
        super().__init__()
        self.block_size = block_size
        self.tok_emb = nn.Embedding(vocab_size, d_model)
        self.pos_emb = nn.Embedding(block_size, d_model)
        self.blocks = nn.Sequential(*[Block(d_model, n_heads, block_size, dropout) for _ in range(n_layers)])
        self.ln_f = nn.LayerNorm(d_model)
        self.head = nn.Linear(d_model, vocab_size, bias=False)

    def forward(self, idx, targets=None):
        B, T = idx.shape
        pos = torch.arange(T, device=idx.device)
        x = self.tok_emb(idx) + self.pos_emb(pos)
        logits = self.head(self.ln_f(self.blocks(x)))                  # (B, T, vocab)
        loss = None
        if targets is not None:
            loss = F.cross_entropy(logits.view(-1, logits.size(-1)), targets.view(-1))
        return logits, loss

    @torch.no_grad()
    def generate(self, idx, max_new_tokens, temperature=1.0):
        for _ in range(max_new_tokens):
            logits, _ = self(idx[:, -self.block_size:])                # crop to the context window
            probs = F.softmax(logits[:, -1, :] / temperature, dim=-1)
            idx = torch.cat([idx, torch.multinomial(probs, 1)], dim=1)
        return idx
```

Trained on about a megabyte of Shakespeare (the "tiny Shakespeare" dataset) on a single GPU, this model (about 10 million parameters) learns to write convincing fake Shakespeare. On a free Colab GPU that takes well under an hour. That's this module's project.

:::tip In real code
`F.scaled_dot_product_attention(q, k, v, is_causal=True)` replaces the four attention lines with a fused, memory-efficient kernel (FlashAttention on supported GPUs). Write it out by hand once to understand it, then use the built-in.
:::

## Three transformer families

| Family | Attention | Trained to | Examples | Good for |
|---|---|---|---|---|
| **Decoder-only** | causal | predict the next token | GPT, Claude, Llama | generation, chat, reasoning |
| **Encoder-only** | bidirectional | fill in masked tokens | BERT, RoBERTa | classification, embeddings, search |
| **Encoder–decoder** | both | map one sequence to another | T5, the original transformer | translation, summarization |

Decoder-only models now dominate, because next-token prediction scales so well and one model can do every task through prompting.

:::exercise Practice
1. Count the parameters in one `Block` with `d_model = 384` (ignore biases and LayerNorms). Check: attention ≈ $4d^2$, MLP ≈ $8d^2$.
2. What changes if you delete the residual connections? Predict first, then try it in the project.
3. Why does `generate` crop the input to `block_size`?
:::

```quiz
? What are the two sub-layers of a transformer block?
+ Multi-head self-attention and a position-wise feed-forward network
- A convolution and a pooling layer
- An encoder and a decoder
> Attention lets tokens communicate; the MLP processes each token.

? What do the residual connections in a transformer do?
- Reduce the number of parameters
+ Add each sub-layer's output back to its input, giving gradients a direct path through deep stacks
- Mask out future tokens
> x = x + sublayer(x).

? Which family do GPT and Claude belong to?
+ Decoder-only, with causal attention
- Encoder-only, with bidirectional attention
- Encoder–decoder
> They're trained to predict the next token.
```
