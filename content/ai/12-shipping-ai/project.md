---
title: Capstone: Ship an AI Product
difficulty: Advanced
time: 25–40 hours
summary: Design, build, evaluate, deploy and monitor a complete AI application that solves a real problem, combining a trained model or LLM pipeline with an API, a UI, tests and a written report.
---

This is the project that ties the whole course together and becomes the centrepiece of your portfolio. You'll take one real problem from idea to a deployed, monitored product, and document it like a professional.

## Pick a problem

Choose something with a real user (even if that user is you or a friend) and data you can get. Ideas:

- A **study assistant** that answers questions from your course notes with citations, and quizzes you on weak topics
- A **receipt and expense tracker**: photo → extracted fields (structured output) → spending categories and monthly insights
- A **job-posting analyser** that extracts skills, matches them against a CV, and suggests what to learn next
- A **sensor or sports-data predictor** using a trained model, with a dashboard
- A **support-ticket triage** service: classify, prioritize and draft a reply, with a human approval step

## Requirements

### 1. Design (write this first)
- [ ] A one-page design doc: the user, the problem, why AI helps, how you'll measure success, and what could go wrong
- [ ] An architecture diagram: data → model or LLM pipeline → API → UI → monitoring
- [ ] Justify your approach (classic ML, deep learning, LLM prompting, RAG, fine-tuning) against at least one alternative

### 2. Build
- [ ] A clean repository structure (as in the reproducibility lesson) with pinned dependencies
- [ ] At least one component you built and evaluated yourself: a trained model, a retrieval system or an LLM pipeline with structured output
- [ ] A FastAPI backend with input validation, error handling and a `/health` endpoint
- [ ] A simple UI (Gradio, Streamlit or a web page)

### 3. Evaluate
- [ ] An eval set of at least 50 examples with programmatic checks, plus an LLM judge or human review where needed
- [ ] A baseline to compare against, and a results table across at least three iterations
- [ ] Results broken down by an important segment or input type, and the five worst failures, analysed

### 4. Ship
- [ ] Unit tests and at least one end-to-end API test, run automatically by GitHub Actions on every push
- [ ] A Docker image, deployed to a public URL (Hugging Face Spaces, Cloud Run, Render or similar)
- [ ] Secrets kept out of the repository

### 5. Operate
- [ ] Logging of requests, latency, cost and outputs (anonymized)
- [ ] One drift or quality check that runs on logged data
- [ ] A model card

### 6. Present
- [ ] A README that a recruiter can understand in two minutes: what it does, a demo GIF or screenshot, results and the architecture
- [ ] A 3–5 minute demo video or a blog post about the most interesting problem you solved

## Stretch goals

- [ ] Get five real users to try it, collect feedback, and ship one improvement based on it
- [ ] Add a cost dashboard and reduce cost per request by 30% without lowering your eval scores
- [ ] Add an agentic feature with tools, guardrails and human approval for actions
