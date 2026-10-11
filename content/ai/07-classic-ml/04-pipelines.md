---
title: Feature Engineering and Pipelines
minutes: 40
---

Real datasets mix numbers, categories, text and missing values, and models need clean numeric matrices. **Feature engineering** turns raw data into informative inputs, and **pipelines** package every step so it runs the same way in training, in cross-validation and in production, with no leakage.

## Encoding categorical features

| Encoding | How | Use for |
|---|---|---|
| **One-hot** | one 0/1 column per category | categories with no order (city, colour), not too many values |
| **Ordinal** | map to integers in order | ordered categories (small < medium < large); fine for tree models |
| **Target / frequency** | replace with the category's mean target or count | high-cardinality columns like ZIP codes (careful: target encoding leaks unless done inside cross-validation) |

## Scaling numeric features

- `StandardScaler`: mean 0, standard deviation 1. The default for linear models, kNN, SVMs and neural networks.
- `MinMaxScaler`: rescales to 0–1.
- `RobustScaler`: uses the median and quartiles, so it isn't thrown off by outliers.
- Tree models don't need scaling.

For skewed values like income or prices, a **log transform** (`np.log1p`) often helps linear models a lot.

## Creating features

Good features encode domain knowledge the model can't easily discover on its own:

- **Ratios:** price per square metre, debt-to-income.
- **Dates:** day of week, month, hour, "is a holiday", days since last purchase.
- **Aggregates:** a customer's average order value, number of logins this week.
- **Interactions:** a model that sees `age × income` may learn faster than one that has to combine them itself.

## Pipelines and ColumnTransformer

A `Pipeline` chains preprocessing and a model into a single object with `fit` and `predict`. A `ColumnTransformer` applies different preprocessing to different columns:

```playground An end-to-end pipeline
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.metrics import roc_auc_score

# A synthetic customer-churn dataset with messy, mixed columns
rng = np.random.default_rng(0)
n = 1500
df = pd.DataFrame({
    "tenure_months": rng.integers(1, 72, n),
    "monthly_fee": rng.normal(60, 20, n).round(2),
    "support_calls": rng.poisson(1.5, n),
    "plan": rng.choice(["basic", "standard", "premium"], n),
    "region": rng.choice(["north", "south", "east", "west"], n),
})
df.loc[rng.random(n) < 0.05, "monthly_fee"] = np.nan            # some missing values
logit = -1.5 - 0.04 * df.tenure_months + 0.6 * df.support_calls + 0.6 * (df.plan == "basic")
df["churned"] = (rng.random(n) < 1 / (1 + np.exp(-logit))).astype(int)

X, y = df.drop(columns="churned"), df["churned"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)

numeric = ["tenure_months", "monthly_fee", "support_calls"]
categorical = ["plan", "region"]
preprocess = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]), numeric),
    ("cat", OneHotEncoder(handle_unknown="ignore"), categorical),
])

pipe = Pipeline([("prep", preprocess), ("model", LogisticRegression(max_iter=1000))])
cv = cross_val_score(pipe, X_tr, y_tr, cv=5, scoring="roc_auc")
print(f"logistic regression CV ROC AUC: {cv.mean():.3f} ± {cv.std():.3f}")

# Tune hyperparameters of any step with "step__param" names
grid = GridSearchCV(pipe, {"model__C": [0.01, 0.1, 1, 10]}, cv=5, scoring="roc_auc").fit(X_tr, y_tr)
print("best C:", grid.best_params_, f"CV AUC {grid.best_score_:.3f}")

# Swap the model; the preprocessing stays the same
pipe.set_params(model=HistGradientBoostingClassifier(max_depth=3, random_state=0))
cv = cross_val_score(pipe, X_tr, y_tr, cv=5, scoring="roc_auc")
print(f"gradient boosting CV ROC AUC:   {cv.mean():.3f} ± {cv.std():.3f}")

final = grid.best_estimator_.fit(X_tr, y_tr)
print(f"\nheld-out test ROC AUC: {roc_auc_score(y_te, final.predict_proba(X_te)[:, 1]):.3f}")
print("prediction for a new customer:",
      final.predict_proba(pd.DataFrame([{"tenure_months": 3, "monthly_fee": 45.0, "support_calls": 5,
                                          "plan": "basic", "region": "east"}]))[0, 1].round(3))
```

Because the imputer and scaler live **inside** the pipeline, cross-validation refits them on each training fold. That's leakage prevented automatically. And the final pipeline accepts raw rows, so the exact same preprocessing runs in production.

## Saving a trained pipeline

```python
import joblib
joblib.dump(final, "churn_model.joblib")
model = joblib.load("churn_model.joblib")
```

:::warning Version your environment too
A pickled model generally only loads with the same scikit-learn version that saved it. Pin your package versions in `requirements.txt` alongside the saved model.
:::

:::exercise Practice
1. Add an engineered feature `fee_per_month_of_tenure` using a `FunctionTransformer` inside the pipeline.
2. Tune `max_depth` and `learning_rate` for the gradient boosting pipeline with `GridSearchCV`.
3. Replace `OneHotEncoder` with `OrdinalEncoder` for the gradient boosting model. Does the score change?
:::

```quiz
? Why put the scaler inside the pipeline instead of scaling the data beforehand?
+ So cross-validation fits it on each training fold only, preventing leakage
- Pipelines scale data faster
- Scalers can't be used outside pipelines
> Preprocessing is part of the model and must only learn from training data.

? What does `handle_unknown="ignore"` do in OneHotEncoder?
- Drops rows with unknown categories
+ Encodes a category never seen in training as all zeros instead of crashing
- Treats unknown categories as missing values
> Production data always contains surprises.

? How do you tune the C parameter of a model step called "model" in a pipeline?
- {"C": [...]}
+ {"model__C": [...]}
- {"model.C": [...]}
> Step name, two underscores, parameter name.
```
