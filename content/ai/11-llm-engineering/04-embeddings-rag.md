---
title: Embeddings and Retrieval-Augmented Generation
minutes: 45
---

An LLM doesn't know your company's documents, your product's manual or yesterday's news. **Retrieval-augmented generation (RAG)** fixes that: find the passages relevant to a question, put them in the prompt, and have the model answer from them. It's the most common architecture in real LLM applications.

## The RAG pipeline

```text
INDEXING (once, offline)                      QUERYING (every question)
documents ─► split into chunks                question ─► embed
          ─► embed each chunk                          ─► find the most similar chunks
          ─► store vectors + text                      ─► put them in the prompt
                                                       ─► LLM answers, citing the chunks
```

## Embeddings for search

An **embedding model** turns a piece of text into a vector, so that texts with similar meanings get nearby vectors. It's the same idea as the word vectors in module 10, but for whole sentences and paragraphs. With embeddings, "How do I reset my password?" matches "Steps to recover account access" even though they share no words. That's **semantic search**.

You compare vectors with **cosine similarity** (module 3) and find the nearest neighbours (module 7). Embedding models are available from model providers and as open-source models (e.g. via the `sentence-transformers` library).

## Chunking

Documents are split into **chunks** before embedding, for two reasons: a whole document's single vector blurs many topics together, and you only want to put the relevant parts into the prompt.

- Typical chunk sizes are a few hundred tokens, often with some **overlap** so sentences at a boundary aren't cut off from their context.
- Split on natural boundaries (headings, paragraphs) where you can.
- Keep **metadata** with each chunk (source, title, section, date) for filtering and citations.

## A complete retrieval pipeline

This playground builds the retrieval half of RAG. It uses TF-IDF vectors (word-weight vectors) because they run in the browser. In production you'd swap in a neural embedding model; the rest of the pipeline is identical.

```playground Retrieval for RAG
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

handbook = {
    "Leave policy": "Full-time employees receive 25 days of paid annual leave per year. Unused leave of up to 5 days can be carried over to the next year. Requests must be submitted in the HR portal at least two weeks in advance.",
    "Remote work": "Employees may work remotely up to three days per week with their manager's approval. A home office allowance of 300 euros is available once every two years for equipment such as chairs and monitors.",
    "Expenses": "Business travel expenses are reimbursed within 30 days. Submit receipts through the finance app. Meals are covered up to 40 euros per day while travelling. Alcohol is not reimbursed.",
    "Security": "Passwords must be at least 14 characters and rotated if compromised. Report lost laptops to IT security within one hour. Never share credentials over chat or email.",
    "Parental leave": "Primary caregivers receive 20 weeks of fully paid parental leave. Secondary caregivers receive 6 weeks. Leave can begin up to four weeks before the expected birth or adoption date.",
}

# 1. Chunk: split each document into sentences, keeping the source as metadata
chunks = []
for title, text in handbook.items():
    for sentence in text.split(". "):
        chunks.append({"source": title, "text": sentence.strip().rstrip(".") + "."})

# 2. Embed every chunk (TF-IDF here; a neural embedding model in production)
vectorizer = TfidfVectorizer(stop_words="english", sublinear_tf=True)
chunk_vectors = vectorizer.fit_transform([c["text"] for c in chunks])

def retrieve(question, k=3):
    q = vectorizer.transform([question])
    scores = (chunk_vectors @ q.T).toarray().ravel()    # cosine similarity (TF-IDF rows are unit length)
    best = np.argsort(-scores)[:k]
    return [(chunks[i], float(scores[i])) for i in best if scores[i] > 0]

def build_prompt(question, k=3):
    hits = retrieve(question, k)
    context = "\n".join(f'<source id="{i + 1}" title="{c["source"]}">{c["text"]}</source>'
                        for i, (c, _) in enumerate(hits))
    return f"""Answer the question using only the sources below. Cite sources like [1].
If the sources don't contain the answer, say "I couldn't find that in the handbook."

<sources>
{context}
</sources>

Question: {question}"""

for q in ["How many days of annual leave do I get?", "Can I expense a glass of wine at dinner?",
          "What is the parental leave for secondary caregivers?", "What's the office wifi password?"]:
    print("Q:", q)
    hits = retrieve(q)
    for c, s in hits:
        print(f"   {s:.2f}  [{c['source']}] {c['text']}")
    if not hits:
        print("   (no chunk shares a word with this question)")
    print()

print("PROMPT SENT TO THE LLM:\n" + build_prompt("What is the parental leave for secondary caregivers?"))
```

Look closely at the failures, because they're the most important lesson here:

- **The wine question retrieves nothing**, although the expenses policy answers it. The handbook says "alcohol" and "meals"; the question says "wine" and "dinner". Keyword vectors only match shared words. Neural embeddings match **meaning**, which is exactly why production RAG uses them.
- **The wifi question retrieves the wrong thing**: it matched on "office", not on the security policy (which says "Passwords", a different word to TF-IDF). The handbook doesn't answer it anyway, which is why the prompt tells the model what to say when the sources don't contain the answer.

A retrieval system is only as good as what it actually returns, so always inspect the retrieved chunks, not just the final answers.

## Generation

With the prompt built, generation is one API call:

```python
answer = client.messages.create(
    model="claude-opus-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": build_prompt(question)}],
)
```

## Vector databases

For thousands of chunks, a NumPy array is fine. For millions, use a vector index or database, which uses **approximate nearest neighbour** algorithms (such as HNSW) to search fast. Options range from libraries (FAISS) to extensions of databases you already run (pgvector for PostgreSQL) to dedicated services.

## Making RAG work well

Most RAG failures are **retrieval** failures: the right chunk never reaches the model. Improvements, roughly in order of payoff:

- **Look at your data.** For 20 real questions, check which chunks come back. Is the answer in them?
- **Better chunking.** Respect document structure, and prepend titles and section headings to each chunk.
- **Hybrid search.** Combine keyword search (BM25, good at exact names and codes) with embedding search (good at meaning).
- **Reranking.** Retrieve 50 candidates cheaply, then rerank them with a stronger model and keep the top 5.
- **Query rewriting.** Have an LLM rewrite a vague or conversational question into a better search query.
- **Metadata filters.** Restrict search by date, product or permission level before ranking.

:::tip Long context vs RAG
Today's models can read hundreds of thousands of tokens. If your whole knowledge base fits comfortably in the context window, try simply putting it all in the prompt with prompt caching. It's simpler, and often just as good. RAG earns its complexity when the corpus is too big, changes often, or needs per-user access control.
:::

:::exercise Practice
1. Add two more documents to the handbook and three questions about them.
2. Change chunking from sentences to whole documents. Which questions get better or worse answers? Why?
3. Implement a simple hybrid score: `0.5 * tfidf_score + 0.5 * keyword_overlap`, where keyword overlap is the fraction of question words found in the chunk.
:::

```quiz
? What problem does RAG solve?
+ It gives the model relevant information it wasn't trained on, by retrieving it and putting it in the prompt
- It makes the model smaller
- It retrains the model on your documents
> Retrieval at question time, no retraining needed.

? Why split documents into chunks?
- Embedding models can't process punctuation
+ A whole document's vector blurs topics together, and you only want the relevant parts in the prompt
- Chunks are cheaper to store than documents
> Smaller, focused chunks retrieve more precisely.

? Your RAG app gives wrong answers. What should you check first?
+ Whether the retrieved chunks actually contain the answer
- Whether a bigger LLM fixes it
- Whether the temperature is too high
> Most failures happen in retrieval, before the LLM sees anything.
```
