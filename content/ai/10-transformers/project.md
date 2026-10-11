---
title: Build a Tiny GPT
difficulty: Advanced
time: 12–16 hours
summary: Implement a character-level GPT in PyTorch from the ground up, train it on a text corpus of your choice, and study how its size, context length and training affect what it generates.
---

You'll build the decoder-only transformer from this module, train it on real text, and watch it go from random characters to convincing prose. It's the clearest way to understand what's inside every LLM.

## Setup

Use a GPU runtime in Google Colab (free), or a local GPU.

```bash
pip install torch numpy matplotlib
curl -O https://raw.githubusercontent.com/karpathy/char-rnn/master/data/tinyshakespeare/input.txt
```

Or use any plain text of at least 1 MB that you find interesting: song lyrics, recipes, legal documents, your favourite author's books (check the licence), or source code.

## Requirements

### Data
- [ ] Build a character vocabulary with `encode`/`decode` functions, and check `decode(encode(s)) == s`
- [ ] Split 90/10 into train and validation
- [ ] A `get_batch(split)` that samples random chunks of length `block_size + 1`, returning inputs `x` and targets `y` (shifted by one)

### Baselines
- [ ] A bigram model (`nn.Embedding(vocab, vocab)`) trained with the same loop. Record its validation loss
- [ ] Confirm a fresh model starts at a loss of about $\ln(\text{vocab size})$

### The transformer
- [ ] Implement `CausalSelfAttention`, `Block` and `GPT` yourself. Type them out rather than pasting
- [ ] Unit-test that changing a *future* token doesn't change earlier positions' logits (the causal mask works)
- [ ] Train with AdamW (lr 3e-4), evaluating train and validation loss every 250 steps
- [ ] Save samples at steps 0, 500, 2,000 and the end, to show how generation improves

### Experiments
- [ ] Compare at least three configurations, e.g. layers 2/4/6, `d_model` 128/256/384, `block_size` 64/256
- [ ] A results table: parameters, training time, best validation loss, and a sample
- [ ] Plot attention weights from a trained head for one input. Can you find a pattern?

### Report
- [ ] A README with your loss curves, the results table, your favourite generated sample, and what you learned about scale

## Stretch goals

- [ ] Replace the character vocabulary with a BPE tokenizer (`tiktoken`'s GPT-2 encoding) and retrain
- [ ] Add top-k or nucleus (top-p) sampling to `generate`
- [ ] Use `F.scaled_dot_product_attention` and measure the speed-up
- [ ] Fine-tune your trained model on a small second corpus and show the style shift
