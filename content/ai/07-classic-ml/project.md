---
title: Customer Churn Prediction
difficulty: Intermediate
time: 8–10 hours
summary: Build a production-quality churn model on a real telecom dataset, from messy CSV through pipelines, model comparison and threshold selection to a saved model and a business-ready recommendation.
---

Companies lose a lot of money when customers leave. In this project you'll predict which customers are likely to **churn**, so the business can act first. You'll work the way a professional ML engineer does: reproducible pipelines, honest evaluation, and a recommendation someone can act on.

## Dataset

Use the **Telco Customer Churn** dataset (7,043 customers, 21 columns) from [Kaggle](https://www.kaggle.com/datasets/blastchar/telco-customer-churn). It has the mess you'd expect: numbers stored as text, blank strings for missing values, many categorical columns and an imbalanced target.

## Requirements

### Data
- [ ] Load and clean: fix `TotalCharges` (text with blanks), drop the ID column, encode the target as 0/1
- [ ] Split train/test (stratified) before exploring
- [ ] Explore churn rate by contract type, tenure and payment method, with charts

### Pipelines
- [ ] One `ColumnTransformer` handling numeric and categorical columns
- [ ] At least three engineered features, implemented inside the pipeline
- [ ] Compare with 5-fold CV (ROC AUC and average precision): a dummy baseline, logistic regression, random forest and gradient boosting
- [ ] Tune the best two models with `RandomizedSearchCV`

### Decide
- [ ] Assume a retention offer costs $50 and a lost customer costs $500. Write `expected_profit(y_true, proba, threshold)`
- [ ] Choose the threshold that maximizes expected profit on the validation folds (not the test set)
- [ ] Report the final test-set ROC AUC, precision, recall, the confusion matrix at your threshold, and the expected profit compared with contacting nobody or everybody

### Explain
- [ ] Permutation importance for the final model: which features drive churn?
- [ ] Three short "customer stories": a high-risk customer and why the model thinks so

### Ship
- [ ] Save the final pipeline with `joblib` and pin your package versions
- [ ] `predict.py customers.csv` writes a CSV of churn probabilities and an "offer" yes/no column
- [ ] A README with results, the profit analysis and limitations

## Stretch goals

- [ ] Calibrate the probabilities with `CalibratedClassifierCV` and plot a calibration curve before and after
- [ ] Check performance separately for senior and non-senior customers. Is the model equally good for both?
