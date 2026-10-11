---
title: Monitoring and Responsible AI
minutes: 40
---

Deployment isn't the finish line. The world changes, and a model that was accurate in January can quietly degrade by June. Models can also be unfair, unsafe or misused. This lesson covers how to watch a model in production and how to build AI that deserves people's trust.

## Why models degrade

- **Data drift:** the inputs change. A new customer segment arrives, a sensor gets recalibrated, a form field changes format.
- **Concept drift:** the relationship between inputs and outcome changes. Fraudsters adapt; a pandemic changes buying patterns.
- **Upstream breakage:** a pipeline bug sends nulls, a unit changes from euros to cents, a feature stops updating. These are the most common and most damaging, and the easiest to catch.

## What to monitor

| Layer | Examples |
|---|---|
| **Service** | request rate, latency percentiles, error rate, cost |
| **Inputs** | missing values, out-of-range values, distribution shift per feature |
| **Outputs** | prediction distribution, average score, fraction of positive predictions |
| **Outcomes** | real accuracy, once labels arrive (often days or weeks later) |

Because real labels usually arrive late, input and output monitoring are your early-warning system.

## Measuring drift

The **population stability index (PSI)** compares the distribution of a feature in production with its distribution in the training data:

$$\text{PSI} = \sum_{b} (p_b - q_b)\,\ln\frac{p_b}{q_b}$$

where $q_b$ and $p_b$ are the fractions of training and production data in bin $b$. A common rule of thumb: below 0.1 is stable, 0.1–0.25 deserves a look, above 0.25 is a significant shift.

```playground Detecting drift with PSI
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(0)

def psi(expected, actual, bins=10):
    edges = np.quantile(expected, np.linspace(0, 1, bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf
    q = np.histogram(expected, edges)[0] / len(expected)
    p = np.histogram(actual, edges)[0] / len(actual)
    q, p = np.clip(q, 1e-6, None), np.clip(p, 1e-6, None)
    return float(np.sum((p - q) * np.log(p / q)))

train_fees = rng.normal(60, 15, 20_000)            # monthly fee when the model was trained
weeks = {
    "week 1 (normal)":         rng.normal(60, 15, 3_000),
    "week 6 (price rise)":     rng.normal(66, 15, 3_000),
    "week 9 (new cheap plan)": np.r_[rng.normal(66, 15, 2_000), rng.normal(25, 5, 1_000)],
    "week 10 (pipeline bug)":  np.r_[rng.normal(66, 15, 2_000), np.zeros(1_000)],   # fees arriving as 0
}

fig, axes = plt.subplots(1, 4, figsize=(15, 3.2), sharey=True)
for ax, (name, prod) in zip(axes, weeks.items()):
    score = psi(train_fees, prod)
    flag = "OK" if score < 0.1 else "investigate" if score < 0.25 else "ALERT"
    print(f"{name:25s} PSI = {score:.3f}  → {flag}")
    ax.hist(train_fees, bins=40, density=True, alpha=0.5, label="training")
    ax.hist(prod, bins=40, density=True, alpha=0.6, label="production")
    ax.set_title(f"{name}\nPSI {score:.2f} ({flag})", fontsize=9)
axes[0].legend(fontsize=8)
fig.tight_layout(); plt.show()
```

When drift is detected, investigate before acting: a pipeline bug needs a fix, not a retrain. Genuine drift usually means retraining on recent data, and some teams retrain on a schedule anyway.

## Monitoring LLM features

LLM apps need extra signals: user feedback (thumbs, edits, regenerations), the rate of "I don't know" answers and refusals, output length, cost per conversation, and regular review of sampled conversations. Re-run your eval set whenever you change the prompt, the retrieval setup or the model version.

## Fairness

A model can perform well overall and badly for a particular group of people. If historical data reflects past discrimination (in hiring, lending or policing), a model trained on it can reproduce it, at scale, with a veneer of objectivity.

Practical steps:

- **Measure by group.** Compare error rates, false positive and false negative rates, and approval rates across relevant groups (where you can lawfully and ethically do so).
- **Question your labels.** "Was hired" or "was arrested" may encode past human bias rather than the truth you care about.
- **Watch for proxies.** Removing a sensitive attribute doesn't help if postcode or first name stands in for it.
- **Keep humans in the loop** for high-stakes decisions about people, and give them a way to appeal.

There are several mathematical definitions of fairness, and they can't all be satisfied at once. Choosing between them is a values decision involving the people affected, not just a technical one.

## Safety, privacy and transparency

- **Privacy:** collect only the data you need; anonymize logs; don't send personal data to third-party APIs without a legal basis and user consent; know your obligations under laws like the GDPR.
- **Security:** treat prompt injection, data poisoning and model theft as real threats; validate everything a model outputs before acting on it.
- **Transparency:** tell users when they're interacting with AI or reading AI-generated content; document what your model is for, how it was evaluated and where it fails (a **model card**).
- **Misuse:** think through how your system could be abused and add safeguards before launch, not after.
- **Regulation:** laws like the EU AI Act set obligations by risk level, with high-risk uses such as hiring, credit and education facing stricter requirements. Check what applies to your product and your users' countries.

:::tip A model card in five headings
**Intended use** (and uses it's not for) · **Training data** · **Evaluation**, including results per subgroup · **Limitations and known failures** · **Contact and version**. Writing one forces you to answer questions you'd otherwise skip.
:::

:::exercise Practice
1. In the playground, add a "week 12" where the fee distribution's spread doubles but its mean stays at 66. Does PSI catch it?
2. For your churn model from module 7, compute recall separately for each contract type. Is the model equally good for every group?
3. Write a model card for one of your projects.
:::

```quiz
? A feature suddenly shows 30% zeros in production. What's the most likely cause?
- Concept drift
+ An upstream data or pipeline problem
- The model needs more layers
> Sudden, sharp changes usually mean something broke upstream.

? Why monitor inputs and outputs, not just accuracy?
+ True labels often arrive late, so input and output shifts give early warning
- Accuracy can't be measured in production
- It's required by Docker
> Detect problems before the outcomes come in.

? Removing the "gender" column from training data guarantees a model isn't biased by gender. True or false?
- True
+ False: other features can act as proxies, and bias must be measured, not assumed away
- True, as long as the dataset is large
> Measure performance by group.
```
