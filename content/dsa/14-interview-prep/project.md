---
title: Capstone: Your Interview-Ready Portfolio
difficulty: Advanced
time: 15–25 hours
summary: Turn the course into proof of skill. Curate a polished repository of your best solutions and projects in your chosen language, run a series of timed mock interviews, enter live contests, and write a study plan for the topics beyond this course.
---

You've built data structures, solved over 80 problems and finished thirteen projects. This capstone turns that work into something you can show an employer, and into habits that keep the skills sharp.

## Part 1: the portfolio repository

Polish your `dsa-practice` repository from module 1 into a showcase:

```text
dsa-practice/
├── README.md              ← what's here, your language, how to run the tests, results tables
├── structures/            ← dynamic array, hash map, linked list buffer, AVL map, heap, trie, DSU
├── problems/              ← organized by pattern, each with tests and a complexity comment
├── projects/              ← links or folders for the module projects
└── notes/
    ├── patterns.md        ← your own version of the cheat sheet
    └── mistakes.md        ← bugs you made and how to avoid them
```

## Part 2: mock interviews

Run **at least five** timed, 45-minute mock interviews, ideally with a friend acting as interviewer (or record yourself thinking out loud). Use problems you **haven't seen**, picked by someone else or at random from a large list. For each, write a short review: what went well, where you got stuck, and what you'd do differently.

## Part 3: live contests

Enter **three** live contests (Codeforces, AtCoder Beginner Contest or LeetCode weekly). Upsolve every problem you didn't finish, and add the solutions to the repository.

## Requirements

- [ ] Every data structure you built in the course is in `structures/`, with tests that pass with one command
- [ ] At least 40 problems in `problems/`, grouped by pattern, each with tests and a complexity comment
- [ ] `notes/patterns.md`: your own pattern-recognition table with one example problem per row
- [ ] `notes/mistakes.md`: at least ten bugs you made during the course and the lesson from each
- [ ] Five mock-interview reviews, including the problem, the time taken and what you'd improve
- [ ] Three contest write-ups with your results and upsolved problems
- [ ] A README with a summary table: problems solved per pattern, and project highlights
- [ ] A study plan for the next three months, covering at least two topics from the "next steps" lesson

## Quality checklist

- [ ] Code follows one consistent style (a formatter is set up and documented)
- [ ] Continuous integration (for example GitHub Actions) runs all tests on every push
- [ ] A recruiter could understand your README in under a minute

## Stretch goals

- [ ] Re-solve 15 problems in a **second** language and compare the two versions in a short write-up
- [ ] Implement a segment tree and KMP, with tests, from the "next steps" lesson
- [ ] Write a blog post explaining one algorithm from the course in your own words
