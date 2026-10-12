---
title: A Calculator That Understands Precedence
difficulty: Intermediate
time: 6–8 hours
summary: Build a command-line calculator that parses expressions like 3 + 4 * (2 - 1) ^ 2 with the shunting-yard algorithm, converting infix to postfix with an operator stack and evaluating it with a value stack.
---

When you type `3 + 4 * 2` into a calculator, it must know that `*` comes before `+`. In this project you'll build that logic with two stacks, using Edsger Dijkstra's **shunting-yard algorithm**.

## How it works

1. **Tokenize:** split `3 + 4*(2 - 1)` into numbers, operators and parentheses.
2. **Infix to postfix (shunting-yard):** read tokens left to right.
   - A number goes straight to the output.
   - An operator first pops operators of **higher precedence** (or equal precedence, for left-associative ones) from the operator stack to the output, then is pushed.
   - `(` is pushed; `)` pops to the output until the matching `(`.
   - At the end, pop everything remaining.
3. **Evaluate the postfix** with a value stack, exactly like the example in lesson 1.

```text
infix:    3 + 4 * ( 2 - 1 )
postfix:  3 4 2 1 - * +
value:    3 + 4 * 1 = 7
```

## Requirements

- [ ] Supports `+ - * /`, parentheses, decimal numbers, and `^` (power, which is **right**-associative: `2 ^ 3 ^ 2` = `2 ^ 9` = 512)
- [ ] Unary minus: `-3 + 5`, `2 * -(1 + 1)`
- [ ] Clear error messages, with the position, for mismatched parentheses, unknown characters, missing operands and division by zero
- [ ] A REPL: read a line, print the result, repeat until `quit`
- [ ] A `--show-postfix` flag that prints the postfix form before the answer
- [ ] At least 25 test expressions, including precedence, associativity, nesting and every error case

## Quality checklist

- [ ] Tokenizer, converter and evaluator are separate functions, each tested on its own
- [ ] Precedence and associativity live in one table, not scattered `if` statements
- [ ] No use of your language's `eval` or any expression library

## Stretch goals

- [ ] Variables: `x = 3 * 4`, then `x + 1`
- [ ] Functions such as `sqrt(16)` and `max(3, 7)`
- [ ] Build an **expression tree** instead of postfix, and print it sideways (trees are next module's topic)
