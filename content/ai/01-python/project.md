---
title: Experiment Tracker CLI
difficulty: Beginner
time: 3–5 hours
summary: Build a command-line tool that logs ML experiment results to a JSON file, then lists, filters and compares runs. Uses functions, dicts, classes, files and error handling.
---

Real ML work means running dozens of experiments. In this project you'll build a small **experiment tracker**: a command-line app that records each training run's settings and results, then helps you find the best one.

## What you'll build

```bash
python tracker.py add --name baseline --model logreg --lr 0.01 --accuracy 0.84
python tracker.py add --name bigger-lr --model logreg --lr 0.1 --accuracy 0.81
python tracker.py list
python tracker.py best
python tracker.py compare baseline bigger-lr
```

## Setup

```text
experiment-tracker/
├── tracker.py        ← the command-line entry point
├── store.py          ← loading and saving runs
└── runs.json         ← created automatically
```

Use the standard library's `argparse` for the command-line interface. You don't need any packages for this project.

```python tracker.py (starter)
import argparse

def main():
    parser = argparse.ArgumentParser(description="Track ML experiments")
    sub = parser.add_subparsers(dest="command", required=True)

    add = sub.add_parser("add", help="record a run")
    add.add_argument("--name", required=True)
    add.add_argument("--model", required=True)
    add.add_argument("--lr", type=float, required=True)
    add.add_argument("--accuracy", type=float, required=True)

    sub.add_parser("list", help="show all runs")
    sub.add_parser("best", help="show the best run")

    args = parser.parse_args()
    print(args)   # replace with real handling

if __name__ == "__main__":
    main()
```

## Requirements

- [ ] A `Run` dataclass with `name`, `model`, `lr`, `accuracy` and a `created_at` timestamp (use `datetime.now().isoformat()`)
- [ ] `store.py` has `load_runs(path)` and `save_runs(runs, path)` that read and write JSON. A missing file means an empty list
- [ ] `add` saves a new run and rejects a duplicate name with a clear error message
- [ ] `add` rejects an accuracy outside 0–1 with a clear error
- [ ] `list` prints a neatly aligned table, newest first (f-string widths like `{name:<15}` help)
- [ ] `best` prints the run with the highest accuracy
- [ ] `compare a b` prints each field side by side and the accuracy difference
- [ ] The program never shows a raw traceback for user mistakes; it prints a helpful message and exits with code 1

## Quality checklist

- [ ] Every function has a docstring and type hints
- [ ] No function is longer than ~25 lines
- [ ] Code is split across at least two modules
- [ ] You tested each command, including the error cases

## Stretch goals

- [ ] Add `--tag` (repeatable) and a `list --tag baseline` filter
- [ ] Support arbitrary metrics: `--metric f1=0.79 --metric loss=0.31`
- [ ] Add `export --csv runs.csv`
- [ ] Put it on GitHub with a README that shows example usage
