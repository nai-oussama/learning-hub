---
title: Lists, Dicts, Tuples and Sets
minutes: 35
---

Real programs juggle collections of data: a list of training examples, a dictionary of hyperparameters, a set of vocabulary words. Python has four built-in collection types.

## Lists: ordered and changeable

```python
losses = [0.9, 0.7, 0.6]
losses.append(0.55)        # add to the end
losses[0] = 0.95           # change an item
losses.pop()               # remove and return the last item
len(losses)                # 3
losses[-1]                 # last item
losses[1:]                 # slice → a new list
0.7 in losses              # True
sorted(losses)             # a sorted copy
```

## Dictionaries: key → value

Dicts map **keys** to **values**. They're perfect for configs, records and counting:

```python
config = {"model": "resnet18", "lr": 0.001, "epochs": 20}
config["lr"]                    # 0.001
config["batch_size"] = 64       # add a new key
config.get("dropout", 0.0)      # default if the key is missing

for key, value in config.items():
    print(key, "=", value)
```

Counting with a dict:

```python
words = "the cat sat on the mat the end".split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
# {'the': 3, 'cat': 1, ...}
```

## Tuples: fixed sequences

Tuples are like lists that can't change. Use them for things that belong together, like a shape or a coordinate:

```python
image_shape = (28, 28, 1)
height, width, channels = image_shape     # unpacking
```

## Sets: unique items

```python
vocab = set("the cat sat on the mat".split())   # duplicates removed
"cat" in vocab                                  # very fast membership test
{"a", "b"} | {"b", "c"}   # union        {'a', 'b', 'c'}
{"a", "b"} & {"b", "c"}   # intersection {'b'}
```

## Comprehensions

A **comprehension** builds a collection in one readable line. It's the most "Pythonic" idiom of all:

```python
squares = [x ** 2 for x in range(5)]               # [0, 1, 4, 9, 16]
evens = [x for x in range(10) if x % 2 == 0]      # with a filter
lengths = {w: len(w) for w in ["ai", "model"]}     # dict comprehension
unique_lens = {len(w) for w in ["ai", "ml", "gpt"]} # set comprehension
```

## Nesting: how datasets often look

```python
dataset = [
    {"text": "great movie", "label": 1},
    {"text": "boring plot", "label": 0},
    {"text": "loved it", "label": 1},
]
positives = [row["text"] for row in dataset if row["label"] == 1]
```

## Copying: a common trap

Assigning a list to another name doesn't copy it. Both names point to the **same** list:

```python
a = [1, 2, 3]
b = a
b.append(4)
print(a)        # [1, 2, 3, 4]  ← a changed too!
c = a.copy()    # a real (shallow) copy
```

```playground Word counts: the first step of NLP
text = """Machine learning models learn patterns from data.
Deep learning models learn many layers of patterns.
Language models learn patterns in text."""

words = text.lower().replace(".", "").split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1

top = sorted(counts.items(), key=lambda kv: kv[1], reverse=True)[:5]
print("Top words:", top)

vocab = sorted(set(words))
word_to_id = {w: i for i, w in enumerate(vocab)}
print(f"Vocabulary size: {len(vocab)}")
print("Encoded first sentence:", [word_to_id[w] for w in words[:7]])
```

That last line turns words into numbers. Every language model starts with exactly this step, called **tokenization**. You'll build a real one in the transformers module.

:::exercise Practice
1. From the `dataset` list above, build a dict mapping each label to how many examples have it.
2. Write a comprehension that returns every word longer than 5 letters from `text`.
3. Given two lists `a` and `b`, find the items they have in common using sets.
:::

```quiz
? Which collection is best for a model's hyperparameters, accessed by name?
- list
- tuple
+ dict
> Dicts map names (keys) to values.

? What does `[x * 2 for x in range(3)]` produce?
+ [0, 2, 4]
- [2, 4, 6]
- [0, 1, 2, 0, 1, 2]
> range(3) is 0, 1, 2 and each is doubled.

? After `b = a; b.append(9)`, what happens to `a`?
- Nothing; b is a copy
+ a also contains 9, because both names point to the same list
- Python raises an error
> Use a.copy() or list(a) when you need an independent list.
```
