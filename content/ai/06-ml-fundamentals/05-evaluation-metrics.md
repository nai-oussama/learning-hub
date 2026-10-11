---
title: Evaluating Models Honestly
minutes: 40
---

"95% accurate" sounds great until you learn that 95% of the examples belong to one class, so a model that always says "no" gets the same score. Choosing the right metric is how you make sure a model is good at the thing you actually care about.

## The confusion matrix

For binary classification, every prediction lands in one of four boxes:

| | Predicted positive | Predicted negative |
|---|---|---|
| **Actually positive** | True positive (TP) | False negative (FN) |
| **Actually negative** | False positive (FP) | True negative (TN) |

Every classification metric is built from these four counts.

## Accuracy, precision and recall

$$\text{Accuracy} = \frac{TP + TN}{TP + TN + FP + FN}$$

$$\text{Precision} = \frac{TP}{TP + FP} \qquad \text{Recall} = \frac{TP}{TP + FN}$$

- **Precision**: when the model says "positive", how often is it right? Matters when false alarms are expensive (flagging a legitimate payment as fraud).
- **Recall**: of all real positives, how many did it catch? Matters when misses are expensive (missing a tumour).

They pull against each other: lowering the threshold catches more positives (recall up) but raises more false alarms (precision down). The **F1 score** balances the two:

$$F_1 = 2 \cdot \frac{\text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}$$

## Threshold-free metrics: ROC and PR curves

Instead of judging a single threshold, sweep all of them:

- The **ROC curve** plots the true positive rate (recall) against the false positive rate. Its area, **ROC AUC**, is the probability that a random positive is scored higher than a random negative. 0.5 is a coin flip; 1.0 is perfect.
- The **precision–recall curve** is more informative when positives are rare.

```playground Metrics on an imbalanced problem
import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (accuracy_score, precision_score, recall_score, f1_score,
                             confusion_matrix, roc_auc_score, roc_curve, precision_recall_curve)

# 5% positives: think fraud detection
X, y = make_classification(n_samples=4000, n_features=10, n_informative=2, n_redundant=0,
                           weights=[0.95], class_sep=0.5, n_clusters_per_class=1, flip_y=0, random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.3, stratify=y, random_state=0)

always_no = np.zeros_like(y_te)
print(f"'always negative' accuracy: {accuracy_score(y_te, always_no):.3f}  ← looks great, catches nothing")

clf = LogisticRegression(max_iter=1000).fit(X_tr, y_tr)
proba = clf.predict_proba(X_te)[:, 1]

for t in (0.5, 0.2):
    pred = (proba >= t).astype(int)
    print(f"\nthreshold {t}:")
    print("  confusion matrix [[TN FP] [FN TP]]:", confusion_matrix(y_te, pred).tolist())
    print(f"  accuracy {accuracy_score(y_te, pred):.3f}  precision {precision_score(y_te, pred):.3f}"
          f"  recall {recall_score(y_te, pred):.3f}  F1 {f1_score(y_te, pred):.3f}")
print(f"\nROC AUC: {roc_auc_score(y_te, proba):.3f}")

fpr, tpr, _ = roc_curve(y_te, proba)
prec, rec, _ = precision_recall_curve(y_te, proba)
fig, (a1, a2) = plt.subplots(1, 2, figsize=(10, 4))
a1.plot(fpr, tpr); a1.plot([0, 1], [0, 1], "--", c="gray")
a1.set(title="ROC curve", xlabel="false positive rate", ylabel="true positive rate (recall)")
a2.plot(rec, prec); a2.axhline(y_te.mean(), ls="--", c="gray")
a2.set(title="Precision–recall curve", xlabel="recall", ylabel="precision")
plt.show()
```

## Regression metrics

| Metric | Formula | Notes |
|---|---|---|
| MAE | $\frac{1}{n}\sum \lvert y - \hat{y} \rvert$ | average size of an error, in the target's units; robust to outliers |
| RMSE | $\sqrt{\frac{1}{n}\sum (y - \hat{y})^2}$ | same units, punishes big errors more |
| $R^2$ | $1 - \frac{\sum (y - \hat{y})^2}{\sum (y - \bar{y})^2}$ | fraction of variance explained; 1 is perfect, 0 is no better than predicting the mean |

Report errors in units people understand: "predictions are off by about £12,000 on average" means more than "MSE = 1.44e8".

## Choosing a metric

1. **Start from the cost of mistakes.** What does a false positive cost? A false negative?
2. **Check the class balance.** If it's imbalanced, don't rely on accuracy.
3. **Pick one primary metric** to optimize, plus a few to monitor.
4. **Slice the results.** Overall scores can hide a model that fails badly for one group of users, one region or one product. Evaluate per segment.

:::exercise Practice
1. In the playground, find the threshold that maximizes F1. (Hint: compute F1 for `np.linspace(0.05, 0.95, 19)`.)
2. Calculate precision and recall by hand from the confusion matrix at threshold 0.2, and check them against scikit-learn.
3. Train a linear regression on `load_diabetes` and report MAE, RMSE and $R^2$ on a test set.
:::

```quiz
? 99% of transactions are legitimate. A model predicts "legitimate" for all of them. What's its accuracy?
+ 99%, yet it's useless for catching fraud
- 50%
- 1%
> This is why accuracy misleads on imbalanced data.

? Which metric answers "of all the actual positives, how many did we catch?"
- Precision
+ Recall
- Accuracy
> Recall = TP / (TP + FN).

? What does a ROC AUC of 0.5 mean?
- A perfect model
+ The model ranks positives no better than random guessing
- Half of the predictions are correct
> AUC is the probability that a random positive outranks a random negative.
```
