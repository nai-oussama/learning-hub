---
title: How LLMs Work (for Engineers)
minutes: 30
---

You've built the pieces: tokens, embeddings, attention, transformers, pretraining. This module is about **building products** on top of large language models. Start with an accurate mental model of what an LLM is and isn't, because nearly every design decision follows from it.

## The one-paragraph version

An LLM is a transformer trained to predict the next token over a huge amount of text, then fine-tuned to follow instructions and behave helpfully. When you send it a request, your text is tokenized, the model reads the whole **context window** (instructions, conversation, documents, tool results) and generates a response one token at a time. It has no memory between requests except what you send it, and its knowledge stops at its training cutoff unless you provide newer information.

## Consequences you design around

| Property | What it means for your app |
|---|---|
| **Stateless** | Every request must include everything the model needs: instructions, history, documents. "Memory" is something *you* build |
| **Context window** | The model can read a limited number of tokens per request (often hundreds of thousands to a million). Long contexts cost more and add latency |
| **Knowledge cutoff** | For current or private information, put it in the context (retrieval, tools) |
| **Probabilistic** | The same prompt can produce different outputs. Design for variation; evaluate on many samples, not one |
| **Can be confidently wrong** | Models can **hallucinate**: produce plausible text that isn't true. Ground answers in provided sources and verify what matters |
| **Priced per token** | Costs scale with input and output tokens. Long prompts sent many times are where money goes |

## Tokens, cost and latency

You pay separately for **input tokens** (everything you send) and **output tokens** (everything generated), and output tokens usually cost several times more. Latency has two parts: time to the first token (mostly driven by input length) and generation speed (tokens per second). A chat response that streams quickly can still have a long total time if the answer is long.

A rough cost estimate is simple arithmetic:

```python
def estimate_cost(input_tokens, output_tokens, in_price_per_m, out_price_per_m):
    return input_tokens / 1e6 * in_price_per_m + output_tokens / 1e6 * out_price_per_m

# 10,000 requests a day, each 3,000 tokens in and 500 out, at $2 / $10 per million tokens
daily = 10_000 * estimate_cost(3_000, 500, 2.0, 10.0)
print(f"${daily:.2f} per day")    # $110.00 per day
```

## Reasoning and "thinking"

Many current models can **think** before answering: they generate internal reasoning tokens to work through a problem step by step, then write the final answer. More thinking usually means better answers on hard problems (maths, code, multi-step planning) at the cost of more tokens and time. APIs let you control how much effort the model spends. Use more for hard tasks and less for simple ones.

## What LLMs are good and bad at

**Strong:** drafting and rewriting text, summarizing, extracting structure from messy text, classification without training data, translating, writing and explaining code, reasoning through problems step by step, and using tools when given them.

**Weak or risky without help:** exact arithmetic on big numbers (give them a calculator tool), facts after the cutoff or about your private data (give them retrieval), anything where an unchecked error is costly (add verification and human review), and counting characters inside tokens.

## Choosing between approaches

When a task needs AI, work through these options roughly in order, and stop at the first one that works well enough:

1. **A plain prompt** to a capable model.
2. **Better prompting:** clear instructions, examples, structured output.
3. **Give it information:** put documents in the context, or retrieve relevant ones (RAG).
4. **Give it tools:** let it call your functions and APIs.
5. **Fine-tune** a model, usually a smaller one, for a narrow, high-volume task.
6. **Train your own model** with classic ML or deep learning, when you have labelled data and need speed, cost or control an LLM can't give you.

Notice that classic ML hasn't gone away: for predicting churn from a table of numbers, the gradient-boosted model from module 7 is cheaper, faster and usually more accurate than an LLM.

:::exercise Practice
1. Estimate the monthly cost of a support bot: 2,000 conversations a day, 6 turns each, each turn sending the whole conversation so far (start at 1,500 tokens, growing by 400 each turn) and generating 300 tokens. Use $2 / $10 per million tokens. Which part dominates?
2. For each task, choose an approach from the list above and justify it: (a) tagging 5 million product reviews by sentiment each day; (b) answering employee questions about the HR handbook; (c) predicting delivery times from historical order data.
:::

```quiz
? An LLM API is stateless. What does that mean for a chat app?
+ The app must send the relevant conversation history with every request
- The model remembers each user automatically
- Conversations can't be longer than one message
> Memory is something you build around the model.

? What is a hallucination?
- The model refusing to answer
+ Fluent, plausible output that isn't true
- A response that's too long
> Grounding in sources and verification reduce the risk.

? You need to predict loan defaults from a table of 40 numeric features. What's the best first approach?
- A large LLM with a long prompt
+ A classic ML model such as gradient boosting
- Fine-tuning an LLM
> Tabular prediction is classic ML's home ground.
```
