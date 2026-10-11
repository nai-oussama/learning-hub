---
title: What Is Machine Learning?
minutes: 25
---

In traditional programming, you write the rules: `if "FREE!!!" in email: mark_as_spam()`. In **machine learning**, you show the computer examples, and it works out the rules itself. That matters when the rules are too complex to write by hand, like recognizing a face, translating a sentence, or spotting fraud.

## The three main kinds of learning

| Type | You give it | It learns to | Examples |
|---|---|---|---|
| **Supervised** | inputs *and* correct answers (labels) | predict the answer for new inputs | spam detection, price prediction, image classification |
| **Unsupervised** | inputs only | find structure | customer segments, anomaly detection, compression |
| **Reinforcement** | an environment and rewards | choose actions that earn reward | game playing, robotics, fine-tuning LLMs with feedback |

Supervised learning splits further by the kind of answer:

- **Regression** predicts a number (a price, a temperature).
- **Classification** predicts a category (spam/ham, which digit, which species).

**Self-supervised** learning, which powers LLMs, is a clever twist: the labels come from the data itself. Hide the next word and predict it. The internet becomes one giant labelled dataset.

## The vocabulary

- **Features** ($X$): the inputs. One row per example, one column per feature.
- **Target / label** ($y$): what you want to predict.
- **Model**: a function with adjustable **parameters**, like $\hat{y} = wx + b$.
- **Training**: adjusting the parameters to reduce a **loss** on the training data.
- **Inference**: using the trained model on new data.
- **Hyperparameters**: settings *you* choose, not learned from the data, like the learning rate or tree depth.

## The ML workflow

Every project, from a weekend analysis to a production LLM system, follows roughly the same loop:

1. **Define the problem.** What exactly will you predict, and how will you measure success?
2. **Get the data** and explore it (you did this in module 2).
3. **Split** it into training, validation and test sets.
4. **Build a baseline.** The simplest thing that could work.
5. **Train** models and **evaluate** them on the validation set.
6. **Iterate** on features, models and hyperparameters.
7. **Test once** on the held-out test set.
8. **Deploy and monitor.**

:::tip Always start with a baseline
Before any model, ask: what score would a dumb rule get? Predict the average price. Predict the most common class. If your fancy model can't beat that, something is wrong, and you'll be glad you checked.
:::

## Your first model in four lines

scikit-learn gives every model the same interface: `fit` to train, `predict` to use it.

```playground Your first classifier
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.dummy import DummyClassifier

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)

baseline = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
print(f"baseline accuracy: {baseline.score(X_test, y_test):.2f}")

model = KNeighborsClassifier(n_neighbors=5)   # 1. choose a model
model.fit(X_train, y_train)                   # 2. train it
preds = model.predict(X_test)                 # 3. predict
print(f"model accuracy:    {model.score(X_test, y_test):.2f}")   # 4. evaluate

print("\nfirst 10 predictions:", preds[:10])
print("first 10 true labels:", y_test[:10])
print("\nnew flower [5.9, 3.0, 5.1, 1.8] →", load_iris().target_names[model.predict([[5.9, 3.0, 5.1, 1.8]])[0]])
```

The baseline gets 33% (it always guesses one species). The model gets every test flower right. Iris is an easy dataset; real problems are rarely this clean. Over the next lessons you'll open the box and build models like this yourself.

## When *not* to use ML

ML is powerful but expensive: you need data, careful evaluation and ongoing monitoring. Don't use it when a simple rule works, when you can't get enough good data, or when mistakes are unacceptable and can't be caught.

:::exercise Practice
For each problem, say whether it's regression, classification or unsupervised, and what the features and target would be:
1. Predicting tomorrow's electricity demand for a city.
2. Grouping news articles into topics nobody has defined yet.
3. Deciding whether an X-ray shows pneumonia.
4. Estimating how many minutes a food delivery will take.
:::

```quiz
? You have house features and sale prices. What kind of problem is predicting price?
+ Supervised regression
- Supervised classification
- Unsupervised learning
> The labels are numbers, so it's regression.

? Which of these is a hyperparameter?
- The weights of a linear model
+ The learning rate
- The model's predictions
> Hyperparameters are chosen by you; parameters are learned.

? Why build a baseline first?
- Baselines are usually the best model
+ It shows whether your real model is actually learning anything useful
- scikit-learn requires it
> A model that can't beat a trivial rule isn't worth deploying.
```
