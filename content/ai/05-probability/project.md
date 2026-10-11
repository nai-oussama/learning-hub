---
title: Naive Bayes Spam Filter
difficulty: Intermediate
time: 5–7 hours
summary: Build a spam classifier from scratch with Bayes' rule, log-probabilities and Laplace smoothing. Evaluate it honestly and compare it with scikit-learn's implementation.
---

Spam filtering was one of the first big real-world wins for machine learning, and Naive Bayes was the algorithm behind it. You'll build one with nothing but Python and NumPy, then check your work against scikit-learn.

## Dataset

Use the **SMS Spam Collection** (5,574 labelled messages) from the [UCI ML Repository](https://archive.ics.uci.edu/dataset/228/sms+spam+collection). Each line is a label (`ham` or `spam`), a tab, then the message.

```python
import pandas as pd
df = pd.read_csv("SMSSpamCollection", sep="\t", names=["label", "text"])
```

## Requirements

### Prepare the data
- [ ] Tokenize: lowercase, strip punctuation, split on whitespace
- [ ] Shuffle with a fixed seed, then split 80% train / 20% test. **Never look at the test set while building the model**
- [ ] Report the class balance. What accuracy would "always predict ham" get? That's your baseline

### Build the classifier
- [ ] `class NaiveBayes` with `fit(texts, labels)` and `predict(texts)`
- [ ] `fit` counts word frequencies per class and computes class priors
- [ ] Use Laplace (add-one) smoothing for word probabilities
- [ ] Do all scoring in log space
- [ ] `predict_proba(texts)` returns $P(\text{spam} \mid \text{text})$ (hint: use the log-sum-exp trick to normalize)

### Evaluate
- [ ] Accuracy, plus the counts of true/false positives and negatives
- [ ] Precision and recall for the spam class. Which matters more for a spam filter, and why?
- [ ] Show the 15 words that most strongly indicate spam (highest $\log P(w \mid \text{spam}) - \log P(w \mid \text{ham})$)
- [ ] Show three misclassified messages and explain why the model got them wrong

### Compare
- [ ] Train `sklearn.naive_bayes.MultinomialNB` on `CountVectorizer` features and compare scores. They should be very close; explain any difference

## Stretch goals

- [ ] Add bigrams ("free entry", "call now") as features
- [ ] Plot precision and recall as you vary the decision threshold from 0.1 to 0.9
- [ ] Wrap it in a tiny command-line tool: `python spam.py "WIN a FREE prize now!!!"`
