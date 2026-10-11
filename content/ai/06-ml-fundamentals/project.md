---
title: House Price Predictor
difficulty: Intermediate
time: 6–8 hours
summary: Predict California house prices end to end: explore, engineer features, compare baselines, linear models and regularization with cross-validation, and report honest test-set results.
---

This is your first complete supervised learning project, done the way professionals do it: strict data splits, baselines, cross-validation, one final test, and a clear report.

## Dataset

The **California Housing** dataset has 20,640 districts with 8 features (median income, house age, rooms, location…) and the median house value as the target:

```python
from sklearn.datasets import fetch_california_housing
data = fetch_california_housing(as_frame=True)
df = data.frame          # target column: MedHouseVal (in $100,000s)
```

## Setup

```bash
mkdir house-prices && cd house-prices
python3 -m venv .venv && source .venv/bin/activate
pip install numpy pandas matplotlib scikit-learn jupyter
```

## Requirements

### Split first
- [ ] Split 80/20 into train and test with a fixed `random_state` **before** any exploration
- [ ] Put the test set away. Don't look at it until the very end

### Explore (training set only)
- [ ] Histograms of the target and of `MedInc`. Notice the cap at 5.0 in the target, and decide how to handle it
- [ ] A scatter plot of longitude vs latitude coloured by price. What do you see?
- [ ] The correlation of every feature with the target

### Model
- [ ] Baseline: predict the training mean. Report its RMSE with 5-fold cross-validation
- [ ] Your own `LinearRegressionGD` class (from the lesson) with `fit`/`predict`, on standardized features
- [ ] scikit-learn `LinearRegression`, `Ridge` and `Lasso`, each in a `Pipeline` with `StandardScaler`
- [ ] Engineer at least three features (e.g. rooms per household, bedrooms per room, distance to San Francisco or Los Angeles)
- [ ] Tune `alpha` for Ridge with `GridSearchCV`
- [ ] A results table: model, CV RMSE mean ± std

### Evaluate once
- [ ] Retrain the best pipeline on the full training set and score it on the test set: RMSE, MAE and $R^2$
- [ ] Plot predicted against actual prices, and residuals against predictions
- [ ] Find the districts with the largest errors. Is there a pattern?

### Report
- [ ] A README explaining your approach, the results table, and three things you'd try next

## Stretch goals

- [ ] Use L1 (Lasso) coefficients to rank features. Which ones does it drop?
- [ ] Try a `RandomForestRegressor` (next module!) and compare
- [ ] Save the final pipeline with `joblib.dump` and write a `predict.py` that loads it and predicts from a JSON file
