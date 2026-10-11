---
title: Document Q&A Assistant (RAG)
difficulty: Advanced
time: 12–16 hours
summary: Build a question-answering assistant over a real document collection, with chunking, embeddings, retrieval, cited answers from an LLM, an evaluation set, and a small web interface.
---

You'll build the most common LLM application in industry: an assistant that answers questions from a set of documents and cites its sources. You'll also build the evaluation that tells you whether it actually works.

## Choose your documents

Pick 20–200 documents you can legally use and know well enough to judge answers:

- The documentation of an open-source library you like (most are on GitHub as Markdown)
- Your university's course handbook or regulations
- A government guide (tax, immigration, transport) in your country
- Your own notes from this course

## Setup

```bash
mkdir doc-qa && cd doc-qa
python3 -m venv .venv && source .venv/bin/activate
pip install anthropic sentence-transformers numpy rank-bm25 gradio
export ANTHROPIC_API_KEY="sk-ant-..."
```

`sentence-transformers` runs open-source embedding models locally (e.g. `all-MiniLM-L6-v2`), so indexing costs nothing.

## Requirements

### Indexing (`index.py`)
- [ ] Load documents and split them into chunks of ~300–500 tokens with overlap, respecting headings and paragraphs
- [ ] Prepend each chunk's document title and section heading to its text
- [ ] Embed all chunks and save the vectors and metadata to disk (`np.save` plus a JSON file is fine)

### Retrieval (`retrieve.py`)
- [ ] Embedding search with cosine similarity, returning the top k chunks with scores
- [ ] BM25 keyword search
- [ ] Hybrid retrieval combining both (e.g. reciprocal rank fusion)

### Answering (`answer.py`)
- [ ] A prompt that puts the retrieved chunks in `<source>` tags and instructs the model to answer only from them, cite sources like [2], and say when the answer isn't there
- [ ] Use structured output to return `{answer, citations: [source ids], answerable: bool}`
- [ ] Use prompt caching for the stable part of the prompt

### Evaluate (`eval.py`)
- [ ] Write at least 30 questions with the source document that answers each one, including 5 that the documents **can't** answer
- [ ] **Retrieval metric:** recall@5, the fraction of answerable questions whose correct source is in the top 5. Compare embedding, BM25 and hybrid retrieval
- [ ] **Answer metrics:** citation accuracy, and the correct "not answerable" rate on the 5 trick questions
- [ ] An LLM-as-judge faithfulness check, validated against your own grades on 15 answers
- [ ] A results table in the README, before and after at least two improvements

### Interface
- [ ] A Gradio chat app that shows the answer and expandable cited sources

## Quality checklist

- [ ] No API keys in the repository (use environment variables and `.gitignore`)
- [ ] Errors are handled: empty retrieval, API failures and refusals
- [ ] The README explains the architecture with a diagram, the eval results, and known failure cases

## Stretch goals

- [ ] Add a reranking step and measure its effect on recall@5
- [ ] Add query rewriting for follow-up questions in a conversation ("what about for part-time staff?")
- [ ] Turn retrieval into a tool and let the model decide when, and how many times, to search
