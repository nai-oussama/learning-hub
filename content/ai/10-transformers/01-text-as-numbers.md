---
title: Text as Numbers: Tokens and Embeddings
minutes: 40
---

Neural networks only understand numbers. Before a model can read a sentence, the text has to be split into **tokens**, each token mapped to an integer **ID**, and each ID mapped to a learned vector, an **embedding**. Every language model starts this way.

## Tokenization

How should text be split?

| Approach | "unbelievably" becomes | Problem |
|---|---|---|
| Characters | u, n, b, e, l, i, … | very long sequences; each token carries little meaning |
| Words | unbelievably | huge vocabulary; any unseen word becomes "unknown" |
| **Subwords** | un, believ, ably | ✅ the standard: common words stay whole, rare words split into reusable pieces |

Modern LLMs use subword tokenizers with vocabularies of roughly 30,000–200,000 tokens. A rough rule of thumb for English: one token is about ¾ of a word.

## Byte-pair encoding (BPE)

**BPE** builds a subword vocabulary from data:

1. Start with individual characters (or bytes) as the vocabulary.
2. Count every adjacent pair of tokens in the training text.
3. Merge the most frequent pair into a new token.
4. Repeat until the vocabulary is the size you want.

```playground Byte-pair encoding from scratch
from collections import Counter

corpus = ("low lower lowest newer newest wider widest "
          "the lowest newer wider low newest lowest") .split()

# Each word starts as a list of characters, with an end-of-word marker
words = Counter(tuple(w) + ("</w>",) for w in corpus)

def pair_counts(words):
    pairs = Counter()
    for symbols, freq in words.items():
        for a, b in zip(symbols, symbols[1:]):
            pairs[(a, b)] += freq
    return pairs

def merge(words, pair):
    merged = {}
    for symbols, freq in words.items():
        out, i = [], 0
        while i < len(symbols):
            if i < len(symbols) - 1 and (symbols[i], symbols[i + 1]) == pair:
                out.append(symbols[i] + symbols[i + 1]); i += 2
            else:
                out.append(symbols[i]); i += 1
        merged[tuple(out)] = freq
    return merged

for step in range(10):
    best = pair_counts(words).most_common(1)[0][0]
    words = merge(words, best)
    print(f"merge {step + 1:2d}: {best[0]!r} + {best[1]!r} → {best[0] + best[1]!r}")

print("\nfinal segmentation:")
for symbols in list(words)[:6]:
    print("  ", " | ".join(symbols))
```

After ten merges, frequent pieces like "lo", "st</w>" and "wer</w>" have become tokens, and "lowest", the most common word, is a single token. Real tokenizers run tens of thousands of merges over gigabytes of text.

:::tip Tokens explain LLM quirks
Why do LLMs sometimes miscount the letters in a word, or struggle to reverse a string? They never see the letters, only tokens like "straw" and "berry". Prices for LLM APIs and context-window limits are measured in tokens too.
:::

## From IDs to embeddings

Token IDs are arbitrary labels: ID 4821 isn't "bigger" than ID 17. So each ID indexes a row of an **embedding matrix** $E$ of shape (vocabulary size × $d$):

$$\mathbf{e}_{\text{token}} = E[\text{token\_id}]$$

In PyTorch this is `nn.Embedding(vocab_size, d_model)`. The vectors start random and are **learned** during training. Words used in similar contexts end up with similar vectors, because that's what helps the model predict. "You shall know a word by the company it keeps," as the linguist J. R. Firth put it.

## Measuring similarity

You met **cosine similarity** in the linear algebra module. Applied to learned embeddings, it finds related words, and, with sentence-level embedding models, related documents:

```playground Embeddings learned from co-occurrence
import numpy as np

sentences = """the cat sat on the mat . the dog sat on the rug .
a cat chased a mouse . a dog chased a cat . the cat ate fish . the dog ate meat .
the king ruled the land . the queen ruled the land . the king wore a crown . the queen wore a crown .
the king and queen lived in a castle . a mouse lived in a hole .""".split()

vocab = sorted(set(sentences))
idx = {w: i for i, w in enumerate(vocab)}

# Count how often each pair of words appears side by side
C = np.zeros((len(vocab), len(vocab)))
for i, w in enumerate(sentences):
    for j in range(max(0, i - 1), min(len(sentences), i + 2)):
        if i != j:
            C[idx[w], idx[sentences[j]]] += 1

# Compress the co-occurrence counts into 6-D vectors with SVD (an early embedding method)
U, S, _ = np.linalg.svd(np.log1p(C))
emb = U[:, :6] * S[:6]
emb /= np.linalg.norm(emb, axis=1, keepdims=True)

def nearest(word, k=3):
    sims = emb @ emb[idx[word]]
    return [vocab[i] for i in np.argsort(-sims) if vocab[i] != word][:k]

for w in ["cat", "king", "sat", "castle"]:
    print(f"{w:7s} → {nearest(w)}")
```

Even from a handful of sentences, words used in similar places land near each other: cat and dog, king and queen, and the verbs sat and ate. Models like **word2vec** (2013) scaled this idea to billions of words. In a transformer, embeddings are learned end to end, along with everything else.

## Positions

A bag of embeddings has no order: "dog bites man" and "man bites dog" would look identical. Transformers add **positional information** to each token's embedding, using either a learned position embedding or a mathematical pattern of sines and cosines. Modern LLMs often use **rotary position embeddings (RoPE)**, which encode relative positions directly inside attention.

:::exercise Practice
1. Run 20 BPE merges instead of 10. Which whole words become single tokens?
2. Add sentences about "bird" and "fish" to the co-occurrence corpus and check their nearest neighbours.
3. If you have `pip install tiktoken` locally, compare how many tokens English, Arabic and Python code need for the same amount of meaning: `tiktoken.get_encoding("cl100k_base").encode(text)`.
:::

```quiz
? Why do modern LLMs use subword tokens?
+ They keep the vocabulary manageable while still representing any word, including rare and new ones
- Subwords are easier for humans to read
- Characters can't be stored in tensors
> Common words stay whole; rare ones split into reusable pieces.

? What does an embedding layer do?
- Splits text into tokens
+ Looks up a learned vector for each token ID
- Compresses the model's weights
> It's a trainable lookup table of shape (vocab_size, d_model).

? Why do transformers need positional information?
- To count the tokens
+ Without it, the model sees the tokens as an unordered set
- To make the embeddings smaller
> Word order changes meaning.
```
