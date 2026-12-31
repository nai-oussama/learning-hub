---
title: Support Ticket Triage
difficulty: Beginner
time: 3–5 hours
summary: Build a triage pipeline that turns raw support emails into validated, structured tickets, and measure its accuracy on a labeled test set.
---

A practical first use of an LLM in a product, and the foundation of the support agent you'll build later.

## Requirements

- [ ] A folder of at least **20 realistic support emails** (write them yourself, or adapt public examples), each saved with your own "correct" label: category, urgency, and the customer's email
- [ ] A Pydantic `Ticket` model with `category` (enum), `urgency` (enum), `summary` (one sentence), `customer_email` (nullable), and `needs_human` (bool)
- [ ] A system prompt that explains the categories with one example each and says when `needs_human` should be true
- [ ] A `triage(email_text) -> Ticket` function using structured output
- [ ] Business-rule validation in code: e.g. urgency `high` requires a summary that mentions a deadline or an outage; emails must match the sender when present
- [ ] An `evaluate.py` that runs every email, compares with your labels, and prints accuracy per field and a list of mismatches
- [ ] A short README: your accuracy, the three most common mistakes, and one prompt change you made because of them (with before/after accuracy)

## Stretch goals

- [ ] Run the same evaluation with a smaller, cheaper model and compare accuracy and cost
- [ ] Add a `reasoning` field before `category` and measure whether accuracy changes
- [ ] Process all emails with a batch API (50% cheaper on Anthropic's Message Batches) and compare total cost
