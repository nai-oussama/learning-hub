---
title: Why Python, and Your First Program
minutes: 20
---

Welcome to Gradient. By the end of this path you'll understand how machine learning models work from the inside, and you'll be able to build, train and ship AI systems yourself. It all starts with one language: **Python**.

## Why AI runs on Python

Python isn't the fastest language, but it has become the language of AI for good reasons:

- **It reads almost like English.** You spend your energy on the problem, not the syntax.
- **The ecosystem is unmatched.** NumPy, pandas, scikit-learn, PyTorch, Hugging Face and every major LLM SDK are Python-first.
- **The slow parts aren't in Python.** Libraries like NumPy and PyTorch do the heavy maths in optimized C, C++ and CUDA. Python just tells them what to do.

| You want to… | You'll use |
|---|---|
| Work with arrays and maths | NumPy |
| Clean and explore tables of data | pandas |
| Make charts | matplotlib |
| Train classic ML models | scikit-learn |
| Build neural networks | PyTorch |
| Call LLMs like Claude | the provider's Python SDK |

## Your first program

Every lesson here has live code you can run. The code below is **real Python** running inside your browser. Press **Run** (or Ctrl/⌘ + Enter):

```playground Hello, Python
print("Hello, AI engineer!")
print(2 + 3 * 4)
print("Python can do maths:", 2 ** 10)

# Lines starting with # are comments. Python ignores them.
# Try changing the text above, then run it again.
```

`print()` is a **function** that shows a value. Text goes in quotes and is called a **string**. Numbers don't need quotes.

:::note The first run takes a few seconds
Your browser downloads a full Python interpreter the first time you press Run. After that, runs are almost instant.
:::

## Setting up Python on your computer

The in-browser playgrounds are great for learning, but for projects you'll want Python installed locally.

1. **Install Python 3.11 or newer** from [python.org](https://www.python.org/downloads/). On macOS you can also use `brew install python`.
2. **Install VS Code** from [code.visualstudio.com](https://code.visualstudio.com/) and add the **Python** and **Jupyter** extensions.
3. **Check it works** in a terminal:

```bash
python3 --version     # Python 3.12.x (or similar)
```

## Virtual environments: one per project

Each project should have its own **virtual environment**: a private folder of installed packages, so one project's versions never break another's.

```bash
mkdir my-first-project && cd my-first-project
python3 -m venv .venv          # create the environment
source .venv/bin/activate      # activate it (Windows: .venv\Scripts\activate)
pip install numpy pandas       # install packages into it
pip freeze > requirements.txt  # record exact versions
```

When the environment is active, your prompt shows `(.venv)`. Run `deactivate` to leave it.

:::tip Notebooks vs scripts
**Jupyter notebooks** (`.ipynb`) mix code, output and charts, which makes them ideal for exploring data. **Scripts** (`.py`) are better for code you'll reuse, test and deploy. AI engineers use both: explore in a notebook, then move what works into scripts.
:::

## How to learn with this course

- **Type the code yourself.** Don't just read it. Change things and see what breaks.
- **Do the exercises.** They're where the real learning happens.
- **Build the projects.** Each module ends with one. Push them to GitHub; together they become your portfolio.
- **Don't fear the math.** Every formula comes with code. If you can read a `for` loop, you can understand a sum.

:::exercise Get set up
1. Install Python and VS Code on your machine.
2. Create a folder, make a virtual environment, activate it and `pip install numpy`.
3. Create `hello.py` containing `print("I'm going to build AI")` and run it with `python hello.py`.
:::

```quiz
? Why is Python fast enough for AI even though Python itself is slow?
- AI models are small, so speed doesn't matter
+ Libraries like NumPy and PyTorch run the heavy maths in optimized compiled code
- Python is compiled to machine code before it runs
> Python is the steering wheel; the engine is C, C++ and CUDA.

? What is a virtual environment for?
- Running Python in the cloud
+ Keeping each project's installed packages separate
- Making Python run faster
> Separate environments stop one project's package versions from breaking another's.

? Which library would you use to train a neural network?
- pandas
- matplotlib
+ PyTorch
> pandas is for tables and matplotlib for charts; PyTorch is a deep learning framework.
```
