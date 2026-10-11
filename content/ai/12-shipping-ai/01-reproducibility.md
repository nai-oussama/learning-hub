---
title: Reproducible Experiments
minutes: 35
---

Six weeks from now someone will ask "which model is in production, what data was it trained on, and can you reproduce it?" If the answer lives in a notebook called `final_v3_REALLY_final.ipynb`, you have a problem. Professional ML work is reproducible: anyone can rebuild any result from code, data and configuration.

## The four things to pin down

1. **Code:** version control with Git. Commit before every experiment you might want to keep.
2. **Data:** a dataset version or snapshot, plus a fingerprint (hash) of the exact files used.
3. **Environment:** pinned package versions (`requirements.txt` from `pip freeze`, or a lock file from `uv` or Poetry), and the Python version.
4. **Randomness:** seeds for every source of randomness.

```python
import random, numpy as np, torch

def set_seed(seed: int = 42):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)
```

:::note Exact reproducibility on GPUs
Some GPU operations aren't perfectly deterministic, so two runs with the same seed may differ slightly. That's usually fine. The goal is that results are explainable and closely repeatable, not identical to the last decimal.
:::

## Configuration, not hard-coded values

Put every setting that affects a run in one config object and save it with the results:

```python
from dataclasses import dataclass, asdict
import json, hashlib, pathlib

@dataclass
class Config:
    model: str = "gradient_boosting"
    learning_rate: float = 0.1
    max_depth: int = 3
    seed: int = 42
    data_path: str = "data/churn_2026-09.csv"

def file_hash(path: str) -> str:
    return hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest()[:12]

cfg = Config(max_depth=4)
run = {"config": asdict(cfg), "data_hash": file_hash(cfg.data_path)}
```

## Experiment tracking

Logging every run's config, metrics and artefacts by hand gets messy fast. **Experiment trackers** do it for you and give you a dashboard to compare runs. **MLflow** is open-source and runs locally:

```python
import mlflow

mlflow.set_experiment("churn-model")
with mlflow.start_run():
    mlflow.log_params(asdict(cfg))
    mlflow.log_param("data_hash", file_hash(cfg.data_path))
    model = train(cfg)
    mlflow.log_metrics({"val_auc": val_auc, "val_recall": val_recall})
    mlflow.sklearn.log_model(model, "model")     # saves the model with its environment
```

Run `mlflow ui` and open the dashboard to sort, filter and compare runs. Weights & Biases is a popular hosted alternative, especially for deep learning.

## Project structure

Notebooks are great for exploring. Code that trains models you'll deploy belongs in a package with tests:

```text
churn-model/
├── pyproject.toml         ← dependencies and tool settings
├── configs/default.yaml   ← experiment settings
├── data/                  ← (not committed) raw and processed data
├── notebooks/             ← exploration only
├── src/churn/
│   ├── data.py            ← loading and cleaning
│   ├── features.py        ← the preprocessing pipeline
│   ├── train.py           ← entry point: python -m churn.train --config configs/default.yaml
│   └── evaluate.py
└── tests/
    ├── test_features.py   ← e.g. no NaNs after preprocessing, expected columns
    └── test_model.py      ← e.g. model beats the baseline on a fixture dataset
```

## Testing ML code

ML code needs tests just like any other code, and a few extra kinds:

- **Unit tests** for data cleaning and feature functions, with small hand-made inputs.
- **Data validation**: expected columns, types and ranges, no unexpected nulls. Fail loudly on bad data rather than training silently on it.
- **Model sanity tests**: the model beats a baseline, predictions have the right shape and range, and a few known examples get sensible predictions.

```python
def test_pipeline_handles_unseen_category(pipeline, sample_row):
    sample_row["plan"] = "platinum"                      # a category never seen in training
    proba = pipeline.predict_proba(pd.DataFrame([sample_row]))[0, 1]
    assert 0.0 <= proba <= 1.0
```

:::exercise Practice
1. Take your churn project from module 7 and restructure it into the layout above, with `python -m churn.train` as the entry point.
2. Add MLflow tracking and run five experiments with different hyperparameters. Find the best run in the UI.
3. Write three tests: one for a feature function, one validating the input data, and one checking the model beats the dummy baseline.
:::

```quiz
? Which four things must be pinned for a result to be reproducible?
+ Code, data, environment and random seeds
- Model, GPU, operating system and editor
- Accuracy, loss, learning rate and batch size
> Fix all four and anyone can rebuild the result.

? What does an experiment tracker like MLflow record?
- Only the final model file
+ Each run's parameters, metrics and artefacts, so runs can be compared and reproduced
- The source code of your libraries
> It replaces ad-hoc spreadsheets and notebook names.

? Why validate input data in a training pipeline?
+ So bad data fails loudly instead of silently producing a broken model
- It makes training faster
- Validation replaces the need for a test set
> Silent data problems are among the most common causes of bad models.
```
