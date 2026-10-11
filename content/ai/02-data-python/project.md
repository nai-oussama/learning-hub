---
title: Exploratory Data Analysis Report
difficulty: Beginner
time: 4–6 hours
summary: Take a real dataset from raw CSV to a clear, chart-backed report. Clean it with pandas, explore it with groupby and matplotlib, and present five evidence-based findings.
---

Before anyone trains a model, someone has to understand the data. In this project you'll do a complete **exploratory data analysis (EDA)** and write it up as a Jupyter notebook that someone else could read.

## Choose a dataset

Pick one (all free):

- **Titanic passengers**: who survived, and why? ([Kaggle](https://www.kaggle.com/c/titanic/data))
- **California housing**: what drives house prices? (`sklearn.datasets.fetch_california_housing(as_frame=True)`)
- **Your own data**: a spending export, fitness tracker, game stats… Personal data makes the best projects.

## Setup

```bash
mkdir eda-project && cd eda-project
python3 -m venv .venv && source .venv/bin/activate
pip install pandas matplotlib seaborn jupyter
jupyter notebook
```

## Requirements

### Load and inspect
- [ ] Load the data and show `shape`, `head()`, `info()` and `describe()`
- [ ] Write a short paragraph: what is one row? What is each column? What would you like to predict?

### Clean
- [ ] Report missing values per column and justify how you handle each one
- [ ] Fix any wrong types (numbers stored as text, dates as strings)
- [ ] Remove or explain duplicates and obvious outliers
- [ ] Keep cleaning in a single, chained, re-runnable cell or function

### Explore
- [ ] At least one histogram of the target variable
- [ ] At least two `groupby` summaries that compare segments
- [ ] At least one scatter plot of two variables, coloured by a category
- [ ] A correlation table (`df.corr(numeric_only=True)`), shown as a heatmap if you use seaborn

### Communicate
- [ ] Five findings, each one sentence plus the chart or table that proves it
- [ ] Every chart has a title and labelled axes
- [ ] A "next steps" section: which features look most useful for a model?

## Quality checklist

- [ ] The notebook runs top to bottom without errors (Kernel → Restart & Run All)
- [ ] Markdown cells explain *why* you did each step, not just what
- [ ] The repository has a README with your top three findings and a chart

## Stretch goals

- [ ] Engineer two new features (e.g. family size on Titanic, rooms per person in housing) and show whether they relate to the target
- [ ] Turn your cleaning code into a `clean.py` module with a `clean(df) -> df` function, and import it into the notebook
