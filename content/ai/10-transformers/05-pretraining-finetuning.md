---
title: Pretraining, Fine-Tuning and Hugging Face
minutes: 40
---

You now know the architecture. This lesson covers how LLMs are actually produced: enormous **pretraining**, then **fine-tuning** and **alignment** to make them useful assistants. It also covers how you, without a datacentre, can use and adapt these models with the Hugging Face ecosystem.

## Stage 1: pretraining

A base model is trained to predict the next token over a vast, cleaned mix of web pages, books, code and papers: trillions of tokens. This is by far the most expensive stage, needing thousands of GPUs for weeks or months. The result is a **base model**: it has absorbed grammar, facts, reasoning patterns and coding skill, but it only *continues* text. Ask it a question and it might reply with more questions, because that's what often follows a question on the internet.

## Scaling laws

Researchers found that loss falls smoothly and predictably as you scale up **parameters**, **data** and **compute** together, following power laws. The "Chinchilla" results (2022) showed many models were under-trained for their size: for a fixed compute budget, it's better to train a smaller model on more tokens (very roughly, 20 tokens per parameter). Scaling laws turned building LLMs from guesswork into engineering: you can forecast a big model's loss from small experiments.

## Stage 2: instruction tuning

**Supervised fine-tuning (SFT)** continues training on curated examples of prompts paired with high-quality responses. The model learns the format and behaviour of a helpful assistant: answer the question, follow instructions, say when it doesn't know.

## Stage 3: alignment from feedback

Many good answers are easier to **compare** than to write. In **RLHF** (reinforcement learning from human feedback), people rank several model responses, a **reward model** learns to predict those preferences, and the LLM is optimized to produce responses the reward model scores highly. Variations include **DPO** (direct preference optimization, which skips the separate reward model) and approaches where models are trained against a written set of principles, such as Anthropic's **Constitutional AI**. Newer reasoning models also use reinforcement learning on tasks with checkable answers, like maths and code, to learn to think step by step before answering.

## Using pretrained models: Hugging Face

The [Hugging Face Hub](https://huggingface.co/models) hosts hundreds of thousands of pretrained models. The `transformers` library loads them in a few lines:

```python
from transformers import pipeline

classifier = pipeline("sentiment-analysis")
classifier("This course finally made backprop click for me!")
# [{'label': 'POSITIVE', 'score': 0.9998}]

generator = pipeline("text-generation", model="gpt2")
generator("The key idea behind attention is", max_new_tokens=30)
```

Underneath a pipeline are a **tokenizer** and a **model**:

```python
from transformers import AutoTokenizer, AutoModelForSequenceClassification

name = "distilbert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForSequenceClassification.from_pretrained(name, num_labels=2)

batch = tokenizer(["I loved it", "Total waste of time"], padding=True, truncation=True, return_tensors="pt")
outputs = model(**batch)          # outputs.logits has shape (2, 2)
```

## Fine-tuning a small model

To specialize a pretrained encoder like DistilBERT for your own classification task (support-ticket routing, review sentiment, toxicity), you add a classification head and train briefly on your labelled examples, exactly like the transfer learning you did with ResNet:

```python
from datasets import load_dataset
from transformers import TrainingArguments, Trainer

ds = load_dataset("imdb")
ds = ds.map(lambda b: tokenizer(b["text"], truncation=True, max_length=256), batched=True)

args = TrainingArguments("out", per_device_train_batch_size=16, learning_rate=2e-5,
                         num_train_epochs=2, eval_strategy="epoch")
trainer = Trainer(model=model, args=args, train_dataset=ds["train"].shuffle(seed=0).select(range(5000)),
                  eval_dataset=ds["test"].shuffle(seed=0).select(range(2000)), processing_class=tokenizer)
trainer.train()
```

A few thousand examples and minutes on a GPU typically give around 90% accuracy on IMDb reviews.

## Parameter-efficient fine-tuning: LoRA

Fully fine-tuning a 7-billion-parameter model means updating, and storing optimizer state for, every weight. **LoRA** (low-rank adaptation) freezes the original weights and learns a small update for selected weight matrices as a product of two thin matrices:

$$W' = W + BA \qquad B \in \mathbb{R}^{d \times r},\; A \in \mathbb{R}^{r \times k},\; r \ll d$$

With rank $r = 8$, you train well under 1% of the parameters, and the adapter files are megabytes instead of gigabytes. Combined with 4-bit quantization (**QLoRA**), you can fine-tune large open models on a single consumer GPU. The `peft` library implements it.

## When to fine-tune (and when not to)

Fine-tuning is powerful but it's rarely the first tool to reach for when building an LLM application:

| Goal | Usually best |
|---|---|
| Teach the model your format, tone or task | prompting with examples first; fine-tune if that's not enough |
| Give the model your knowledge or documents | **retrieval (RAG)**, covered next module; facts change, and RAG can cite sources |
| A fast, cheap model for one narrow task at high volume | fine-tune a small model |
| Classify or embed text | a small fine-tuned encoder or an embedding model |

:::exercise Practice (in Colab)
1. Run the sentiment pipeline on ten sentences you write, including sarcasm. Where does it fail?
2. Fine-tune `distilbert-base-uncased` on 5,000 IMDb reviews, as above, and report the test accuracy.
3. Load `gpt2` with `AutoModelForCausalLM` and generate at temperatures 0.3, 1.0 and 1.5. Compare the outputs.
:::

```quiz
? What does a base model (after pretraining only) do?
- Follows instructions like an assistant
+ Continues text in the style of its training data
- Classifies text into categories
> Instruction tuning and alignment turn it into an assistant.

? What did scaling-law research show?
+ Loss falls predictably as parameters, data and compute grow together
- Bigger models are always better, regardless of data
- Models stop improving above a billion parameters
> That's what made large training runs plannable.

? What does LoRA train?
- Every weight in the model
+ Small low-rank update matrices while the original weights stay frozen
- Only the embedding layer
> W' = W + BA with a small rank r.
```
