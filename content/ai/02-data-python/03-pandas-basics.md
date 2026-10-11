---
title: pandas DataFrames
minutes: 35
---

Most real data arrives as a **table**: rows of records, columns of fields. **pandas** gives you the `DataFrame`, a table with labelled columns and super-powered NumPy underneath. It's the tool for loading, cleaning and exploring data before you train anything.

## Series and DataFrames

```python
import pandas as pd

s = pd.Series([0.81, 0.85, 0.79], name="accuracy")   # one labelled column

df = pd.DataFrame({
    "model": ["logreg", "tree", "forest", "boosting"],
    "accuracy": [0.81, 0.78, 0.86, 0.88],
    "train_seconds": [2.1, 0.9, 14.5, 31.0],
})
```

## Loading data

```python
df = pd.read_csv("titanic.csv")        # also read_json, read_excel, read_parquet, read_sql
df.to_csv("clean.csv", index=False)
```

## First look: always do this

```python
df.head()          # first 5 rows
df.shape           # (rows, columns)
df.info()          # column types and non-null counts
df.describe()      # count, mean, std, min, quartiles, max for numeric columns
df["model"].value_counts()   # how often each value appears
```

## Selecting data

```python
df["accuracy"]                  # one column → Series
df[["model", "accuracy"]]       # several columns → DataFrame

df.loc[0]                       # a row by its label
df.loc[0:2, ["model", "accuracy"]]   # rows and columns by label
df.iloc[0, 1]                   # by integer position

df[df["accuracy"] > 0.8]                                   # filter rows
df[(df["accuracy"] > 0.8) & (df["train_seconds"] < 20)]    # combine with & and |, in parentheses
df.query("accuracy > 0.8 and train_seconds < 20")          # the same, as a string
```

:::warning Use & and |, not and/or
pandas filters are element-wise, so you need the operators `&`, `|` and `~`, with each condition wrapped in parentheses.
:::

## Creating and changing columns

```python
df["acc_per_second"] = df["accuracy"] / df["train_seconds"]   # vectorized, like NumPy
df["fast"] = df["train_seconds"] < 10
df["family"] = df["model"].map({"logreg": "linear", "tree": "tree",
                                "forest": "ensemble", "boosting": "ensemble"})
df = df.rename(columns={"train_seconds": "seconds"})
df = df.drop(columns=["fast"])
df.sort_values("accuracy", ascending=False)
```

## Getting to NumPy

Models need numbers. `.to_numpy()` turns a DataFrame or Series into an array:

```python
X = df[["accuracy", "seconds"]].to_numpy()   # shape (4, 2)
```

```playground Exploring the Iris dataset
import pandas as pd
from sklearn.datasets import load_iris

iris = load_iris(as_frame=True)
df = iris.frame
df["species"] = df["target"].map(dict(enumerate(iris.target_names)))

print(df.shape)
print(df.head(), "\n")
print(df.describe().round(2), "\n")
print(df["species"].value_counts(), "\n")

long_petals = df[df["petal length (cm)"] > 5]
print("Flowers with petals over 5 cm:", len(long_petals))
print(long_petals["species"].value_counts())
```

The famous **Iris** dataset has 150 flowers, 4 measurements each, and 3 species. You'll train a classifier on it soon.

:::exercise Practice
Using the Iris DataFrame:
1. What's the average sepal width for each species? (Filter three times for now; the next lesson shows a one-liner.)
2. Add a `petal_area` column (length × width). Which species has the largest average petal area?
3. Find the 5 flowers with the longest sepals.
:::

```quiz
? What's the first thing to do with a new dataset?
- Train a model on it
+ Inspect it: head(), info(), describe()
- Delete the rows with missing values
> Look before you leap: shapes, types, missing values and ranges.

? Which line keeps rows where age > 30 AND fare < 50?
- df[df.age > 30 and df.fare < 50]
+ df[(df.age > 30) & (df.fare < 50)]
- df[df.age > 30, df.fare < 50]
> pandas uses & with parenthesized conditions.

? What's the difference between `.loc` and `.iloc`?
+ .loc selects by label, .iloc by integer position
- .loc is for rows, .iloc for columns
- They're identical
> With the default index they often look alike, but after filtering or sorting they differ.
```
