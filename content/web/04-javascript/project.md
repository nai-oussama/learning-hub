---
title: Rock, Paper, Scissors & Data Toolkit
difficulty: Beginner
time: 3–5 hours
summary: Write pure JavaScript logic: a console-based Rock Paper Scissors game plus a toolkit of data functions, practicing functions, conditionals, loops, arrays and objects.
---

This project is **pure logic, no DOM**. You'll write and test functions in the browser console. (In the next module you'll give the game a real interface.)

## Setup

```text
rps/
├── index.html    ← just loads the script
└── script.js
```

```html index.html
<!DOCTYPE html>
<html lang="en">
  <head><meta charset="UTF-8"><title>Rock Paper Scissors</title></head>
  <body>
    <h1>Open the console (F12) to play</h1>
    <script src="script.js"></script>
  </body>
</html>
```

## Part 1: Rock, Paper, Scissors

- [ ] `getComputerChoice()` randomly returns `'rock'`, `'paper'` or `'scissors'` (use `Math.random`)
- [ ] `getWinner(player, computer)` returns `'player'`, `'computer'` or `'tie'`
- [ ] `playRound(playerChoice)` makes the input case-insensitive (`'ROCK'` works), rejects invalid choices with a helpful message, and logs something like `"You chose rock, computer chose scissors. You win!"`
- [ ] Keep score in an object: `{ player: 0, computer: 0, ties: 0 }`
- [ ] `playGame(choices)` takes an array like `['rock', 'paper', 'rock', 'scissors', 'paper']`, plays a round for each choice, and announces the overall winner at the end

:::tip A lookup table beats a pile of ifs
```js
const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
// beats[player] === computer means the player wins
```
:::

## Part 2: Data toolkit

Use this data and write each function with array methods:

```js
const transactions = [
  { id: 1, type: 'income', category: 'salary', amount: 3000, date: '2025-01-01' },
  { id: 2, type: 'expense', category: 'rent', amount: 1200, date: '2025-01-02' },
  { id: 3, type: 'expense', category: 'food', amount: 85.5, date: '2025-01-03' },
  { id: 4, type: 'expense', category: 'food', amount: 42.25, date: '2025-01-07' },
  { id: 5, type: 'income', category: 'freelance', amount: 600, date: '2025-01-10' },
  { id: 6, type: 'expense', category: 'transport', amount: 60, date: '2025-01-12' },
];
```

- [ ] `getBalance(transactions)`: income minus expenses
- [ ] `totalByCategory(transactions)` returns an object like `{ rent: 1200, food: 127.75, … }` for expenses
- [ ] `largestExpense(transactions)` returns the whole transaction object
- [ ] `formatMoney(amount)` returns a string like `'$1,234.50'` (look up `toLocaleString` or `Intl.NumberFormat`)
- [ ] `printReport(transactions)` logs a neat summary using all of the functions above

## Quality checklist

- [ ] Every function does one thing and has a descriptive verb name
- [ ] `const` by default, `===` everywhere, no `var`
- [ ] No repeated code. If you copy-paste, turn it into a function instead
- [ ] Each function has been tested with at least two inputs in the console

## Stretch goals

- [ ] Add "Lizard, Spock" ([rules](https://bigbangtheory.fandom.com/wiki/Rock,_Paper,_Scissors,_Lizard,_Spock)). With a lookup table this is easy; with `if`s, it's painful!
- [ ] Make the computer "learn": choose the move that beats the player's most common choice so far
- [ ] Add a `filterByDateRange(transactions, from, to)` function
