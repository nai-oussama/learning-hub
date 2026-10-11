---
title: Language Models and Sequences
minutes: 35
---

A **language model** assigns probabilities to sequences of text. Its core job is simple to state: given the tokens so far, predict a probability distribution over the next token. Do that well enough, at a large enough scale, and you get systems that can write, translate, summarize and code.

## Next-token prediction

By the chain rule of probability, the probability of a whole sequence factorizes into one next-token prediction per step:

$$P(t_1, t_2, \dots, t_n) = \prod_{i=1}^{n} P(t_i \mid t_1, \dots, t_{i-1})$$

Training minimizes the cross-entropy of each true next token, which you met in module 5. The labels come free from the text itself: every position in every document is a training example. That's **self-supervised learning**, and it's why language models can train on trillions of tokens without anyone labelling anything.

## Generation is a loop

To generate text, predict the next-token distribution, **sample** a token, append it, and repeat:

```python
tokens = prompt_tokens
for _ in range(max_new_tokens):
    probs = model(tokens)[-1]          # distribution over the vocabulary for the next position
    next_token = sample(probs, temperature, top_p)
    tokens.append(next_token)
```

That's all an LLM does when it answers you: one token at a time, each chosen from a probability distribution.

## The simplest language model: bigrams

A **bigram** model predicts the next character from only the current one, using counts:

```playground A character-level bigram model
import numpy as np
rng = np.random.default_rng(0)

text = """the quick brown fox jumps over the lazy dog. the dog sleeps. the fox runs away.
a model learns to predict the next character from the one before it. it learns patterns.
machine learning models learn from data. the more data, the better the model learns."""

chars = sorted(set(text))
stoi = {c: i for i, c in enumerate(chars)}
V = len(chars)

counts = np.full((V, V), 0.01)              # a little smoothing: unseen pairs are rare, not impossible
for a, b in zip(text, text[1:]):
    counts[stoi[a], stoi[b]] += 1
P = counts / counts.sum(axis=1, keepdims=True)   # each row: P(next | current)

nll = -np.mean([np.log(P[stoi[a], stoi[b]]) for a, b in zip(text, text[1:])])
print(f"vocabulary {V} characters · training loss {nll:.3f} (uniform guessing: {np.log(V):.3f})")

top = np.argsort(-P[stoi["t"]])[:5]
print("most likely after 't':", [(chars[i], round(float(P[stoi['t'], i]), 2)) for i in top])

def generate(start="t", n=120, temperature=1.0):
    out = start
    for _ in range(n):
        logits = np.log(P[stoi[out[-1]]]) / temperature
        p = np.exp(logits - logits.max()); p /= p.sum()
        out += chars[rng.choice(V, p=p)]
    return out

for T in (0.5, 1.0):
    print(f"\nT={T}: {generate(temperature=T)!r}")
```

The output has the right "texture" (real fragments like "the" and "learn", spaces in roughly the right places) but it isn't language. One character of context isn't enough to form words.

## More context

Every improvement in language modelling has been about using **more context, better**:

| Model | Context it can use |
|---|---|
| n-gram | the last $n-1$ tokens (counts explode as $n$ grows) |
| MLP language model (Bengio, 2003) | a fixed window of embedded tokens |
| **RNN / LSTM** | in principle everything so far, squeezed into one hidden-state vector |
| **Transformer** | every previous token directly, through attention |

## Recurrent networks and their limits

A **recurrent neural network (RNN)** reads tokens one at a time, updating a hidden state: $\mathbf{h}_t = \tanh(W_h \mathbf{h}_{t-1} + W_x \mathbf{x}_t + \mathbf{b})$. **LSTMs** and **GRUs** add gates that decide what to remember and forget, which helps with longer dependencies.

But RNNs have two fundamental problems:

1. **A bottleneck.** Everything the model knows about the past must fit in one fixed-size vector.
2. **They're sequential.** Step $t$ needs step $t-1$, so you can't parallelize across the sequence. That makes training on huge datasets slow.

In 2017, the paper "Attention Is All You Need" removed recurrence entirely. Its **transformer** lets every token look directly at every other token, and processes the whole sequence in parallel. That's the next lesson.

:::exercise Practice
1. Paste a few paragraphs of your favourite book into `text` and generate from the bigram model. What does it get right?
2. Extend the model to a **trigram** (two characters of context) using a dictionary of counts. How does the generated text change?
3. Compute $P(\text{"the"})$ under the bigram model as a product of character probabilities.
:::

```quiz
? What does a language model fundamentally predict?
+ A probability distribution over the next token, given the previous tokens
- The meaning of a sentence
- Which words in a sentence are nouns
> Everything else emerges from doing this at scale.

? Why is language-model training called self-supervised?
- A person supervises every step
+ The labels (the next tokens) come from the text itself
- The model trains without a loss function
> No manual labelling is required.

? What limits RNNs compared with transformers?
- They can't process text
+ They process tokens sequentially and squeeze the past into one hidden state
- They have too few parameters
> Transformers attend to all previous tokens directly, in parallel.
```
