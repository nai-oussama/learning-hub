---
title: Conditions and Loops
minutes: 30
---

Programs make decisions and repeat work. Python uses **indentation** (4 spaces) to show which lines belong together, where other languages use braces.

## if / elif / else

```python
accuracy = 0.87

if accuracy >= 0.95:
    print("Excellent")
elif accuracy >= 0.80:
    print("Good")          # ← this runs
else:
    print("Needs work")
```

The colon `:` starts a block; every line in the block is indented the same amount.

**Truthiness:** empty things are falsy. `0`, `0.0`, `""`, `[]`, `{}` and `None` all count as `False`:

```python
data = []
if not data:
    print("No data loaded yet")
```

A one-line conditional expression:

```python
label = "spam" if score > 0.5 else "ham"
```

## for loops

`for` loops over anything **iterable**: lists, strings, ranges, files…

```python
for epoch in range(3):          # 0, 1, 2
    print(f"Training epoch {epoch}")

for char in "GPT":
    print(char)

for i in range(0, 10, 2):       # start, stop, step → 0 2 4 6 8
    print(i)
```

Two built-ins you'll use constantly:

```python
models = ["linear", "tree", "forest"]

for i, name in enumerate(models):        # index + value
    print(i, name)

scores = [0.71, 0.84, 0.88]
for name, score in zip(models, scores):  # walk two lists together
    print(f"{name}: {score}")
```

## while loops

`while` repeats as long as a condition is true. It's useful when you don't know how many steps you'll need:

```python
loss = 1.0
step = 0
while loss > 0.1:
    loss *= 0.7          # pretend each step reduces the loss by 30%
    step += 1
print(f"Converged after {step} steps")
```

:::warning Infinite loops
If the condition never becomes false, the loop runs forever. In these playgrounds, press **Stop**. In a terminal, press Ctrl + C.
:::

## break and continue

```python
for n in range(100):
    if n % 2 == 0:
        continue        # skip the rest of this iteration
    if n > 7:
        break           # leave the loop entirely
    print(n)            # 1 3 5 7
```

## Early stopping: a real ML pattern

Training loops often stop when the model stops improving. Here's the logic in plain Python:

```playground Early stopping
val_losses = [0.90, 0.71, 0.58, 0.52, 0.50, 0.51, 0.53, 0.49, 0.55, 0.56, 0.57]
patience = 3

best = float("inf")
waited = 0
for epoch, loss in enumerate(val_losses):
    if loss < best:
        best = loss
        waited = 0
        print(f"epoch {epoch}: {loss:.2f}  ✓ new best")
    else:
        waited += 1
        print(f"epoch {epoch}: {loss:.2f}  (no improvement {waited}/{patience})")
        if waited >= patience:
            print(f"Stopping early. Best loss: {best:.2f}")
            break
```

:::exercise Practice
1. FizzBuzz: for numbers 1–30, print `"Fizz"` for multiples of 3, `"Buzz"` for multiples of 5, `"FizzBuzz"` for both, otherwise the number.
2. Change the early-stopping playground so `patience = 2`. Which epoch does it stop at now?
3. Using a `while` loop, find how many times you must halve 1000 before it drops below 1.
:::

```quiz
? What does `range(2, 8, 3)` produce?
+ 2, 5
- 2, 5, 8
- 2, 3, 4, 5, 6, 7
> Start at 2, step by 3, stop before 8.

? Which of these is truthy?
- 0
- an empty list []
+ the string "0"
> A non-empty string is truthy, even if it contains the character 0.

? What does `enumerate(items)` give you on each loop iteration?
- Just the index
+ The index and the item
- The item and its length
> for i, item in enumerate(items) is the idiomatic way to get both.
```
