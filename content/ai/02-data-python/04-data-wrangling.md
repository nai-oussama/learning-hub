---
title: Cleaning and Wrangling Data
minutes: 40
---

Data scientists joke that ML is 80% data cleaning. It's not really a joke. Models learn whatever is in the data, including the mistakes. This lesson covers the tools that turn messy data into a training set.

## Missing values

```python
df.isna().sum()                         # missing values per column
df = df.dropna(subset=["label"])        # drop rows missing the target
df["age"] = df["age"].fillna(df["age"].median())   # impute with the median
df["city"] = df["city"].fillna("unknown")
```

Which strategy you pick matters: dropping rows loses data, and filling with a mean can hide patterns. A common trick is to add a flag column such as `age_missing` so the model knows the value was filled in.

## Fixing types and text

```python
df["price"] = pd.to_numeric(df["price"], errors="coerce")  # bad values become NaN
df["date"] = pd.to_datetime(df["date"])
df["month"] = df["date"].dt.month
df["city"] = df["city"].str.strip().str.lower()
df = df.drop_duplicates()
```

## groupby: split, apply, combine

`groupby` is one of the most powerful ideas in data analysis. Split rows into groups, compute something per group, and combine the results:

```python
df.groupby("species")["petal_length"].mean()

df.groupby("species").agg(
    count=("petal_length", "size"),
    mean_len=("petal_length", "mean"),
    max_width=("petal_width", "max"),
)
```

## Joining tables

Real data is spread across tables. `merge` joins them on a shared key, like SQL:

```python
users = pd.DataFrame({"user_id": [1, 2, 3], "country": ["UK", "EG", "US"]})
orders = pd.DataFrame({"user_id": [1, 1, 3], "amount": [20, 35, 15]})

orders.merge(users, on="user_id", how="left")
```

| `how=` | Keeps |
|---|---|
| `inner` | only keys found in both tables |
| `left` | every row of the left table |
| `outer` | every key from either table |

## Reshaping

```python
pd.pivot_table(df, index="month", columns="city", values="sales", aggfunc="sum")
pd.get_dummies(df["color"])        # one-hot encoding: one 0/1 column per category
```

**One-hot encoding** turns a category like `color = red/green/blue` into numeric columns a model can use. You'll use it constantly.

## Method chaining

Chaining steps reads like a recipe and avoids a mess of temporary variables:

```python
clean = (
    raw
    .dropna(subset=["label"])
    .assign(text=lambda d: d["text"].str.lower())
    .query("text.str.len() > 3", engine="python")
    .reset_index(drop=True)
)
```

```playground Cleaning a messy dataset
import pandas as pd
import numpy as np

raw = pd.DataFrame({
    "name":   ["Ana", "ben ", "Cara", "Dev", "Dev", "Eli"],
    "age":    ["34", "29", None, "41", "41", "unknown"],
    "city":   ["Cairo", "London", "cairo ", None, None, "Paris"],
    "spend":  [120.5, 80.0, 45.25, np.nan, np.nan, 300.0],
})
print("RAW\n", raw, "\n")

df = (
    raw
    .drop_duplicates()
    .assign(
        name=lambda d: d["name"].str.strip().str.title(),
        age=lambda d: pd.to_numeric(d["age"], errors="coerce"),
        city=lambda d: d["city"].str.strip().str.title().fillna("Unknown"),
    )
)
df["age_missing"] = df["age"].isna()
df["age"] = df["age"].fillna(df["age"].median())
df["spend"] = df["spend"].fillna(0)

print("CLEAN\n", df, "\n")
print(df.groupby("city")["spend"].agg(["count", "sum", "mean"]))
print(pd.get_dummies(df["city"], prefix="city").astype(int))
```

:::exercise Practice
1. In the playground, add a `big_spender` column (spend > 100), then count big spenders per city with `groupby`.
2. Create a second DataFrame of cities and countries and `merge` it in.
3. What happens to the Unknown row with `how="inner"` versus `how="left"`?
:::

```quiz
? Why might you add an `age_missing` column before filling missing ages?
- pandas requires it
+ The fact that a value was missing can itself carry information for the model
- It makes the DataFrame smaller
> Missingness is often informative, and imputation would otherwise hide it.

? What does `df.groupby("city")["spend"].mean()` return?
+ The average spend for each city
- The average of all cities combined
- The city with the highest spend
> Split by city, take the mean of spend in each group, combine.

? What does one-hot encoding do?
- Removes duplicate rows
+ Turns a categorical column into 0/1 columns, one per category
- Scales numbers between 0 and 1
> Models need numbers; one-hot encoding represents categories without implying an order.
```
