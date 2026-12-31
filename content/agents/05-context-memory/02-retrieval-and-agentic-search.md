---
title: Retrieval & Agentic Search
minutes: 25
---

Agents constantly need information they weren't trained on: your docs, your codebase, your tickets, today's web. There are two broad ways to get it to them: **retrieve it for them** before the model runs (classic RAG), or **let them search** with tools as they work (agentic search).

## Classic RAG

**Retrieval-augmented generation**: embed your documents into vectors ahead of time, embed the question, find the closest chunks, and paste them into the prompt.

```text
question ─▶ embed ─▶ nearest chunks in a vector index ─▶ prompt = chunks + question ─▶ model
```

Strengths: one model call, fast and cheap per question, works well for focused Q&A over a known corpus. Weaknesses: one shot at retrieval. If the first search misses (wrong wording, the answer is spread across documents, the question needs a follow-up lookup), the model never sees the right material.

(Gradient's LLM module covers embeddings and RAG in depth if you want the details.)

## Agentic search

Give the agent **search tools** and let it decide what to look for, read the results, refine the query, and follow leads:

```python
tools = [
    {"name": "search_docs", "description": "Keyword + semantic search over the help center. Returns titles, "
                                            "ids and 2-line snippets. Refine the query if results look off.",
     "input_schema": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]}},
    {"name": "read_doc", "description": "Read a help center article by id. Long articles are paginated.",
     "input_schema": {"type": "object", "properties": {"id": {"type": "string"}, "page": {"type": "integer"}},
                      "required": ["id"]}},
]
```

This is how coding agents explore codebases: not with a vector index, but with `grep`, `glob` and `read_file`, searching for a function name, reading the file, following an import, searching again. It costs more calls, but it's adaptive, always up to date (no index to rebuild), and handles questions that need several hops.

| | Classic RAG | Agentic search |
| --- | --- | --- |
| Calls per question | 1 | Several |
| Handles multi-hop questions | Poorly | Well |
| Needs an index | Yes (and keeping it fresh) | Not necessarily (grep, APIs, search engines) |
| Best for | High-volume, focused Q&A | Complex research, code, investigation |

Many systems combine them: a vector search **tool** the agent can call alongside keyword search and direct reads.

## Search tool design

- **Return snippets and ids, not full documents.** Let the agent decide what's worth reading in full.
- **Support both exact and fuzzy search.** Embeddings miss exact identifiers (error codes, function names); keyword search misses paraphrases. Hybrid search, or two tools, covers both.
- **Include metadata** that helps choose: dates, sources, section titles.
- **Paginate long documents** so reading one doesn't flood the context.

## Citations

When an agent answers from sources, make it **cite** them, and keep the sources' ids so you (or your UI) can show where each claim came from. It makes answers checkable and discourages invention. Some APIs support citations natively: Anthropic's API can return the exact passages of provided documents that support each part of an answer.

```playground A tiny search tool an agent could call
import re
from collections import Counter

DOCS = {
    "doc_export":  "Export invoices: open Invoices, filter the list, then choose Export CSV. Large exports are emailed.",
    "doc_vat":     "VAT numbers: add your VAT number under Settings > Billing. It appears on every new invoice.",
    "doc_refund":  "Refunds: customers on annual plans can request a prorated refund within 30 days of renewal.",
    "doc_err_e42": "Error E42 means the invoice PDF failed to render. Retry, or remove emoji from line items.",
}
def words(t): return re.findall(r"[a-z0-9]+", t.lower())

def search_docs(query, k=2):
    q = Counter(words(query))
    scored = sorted(((sum(min(c, Counter(words(text))[w]) for w, c in q.items()), doc_id) for doc_id, text in DOCS.items()), reverse=True)
    hits = [{"id": d, "snippet": DOCS[d][:60] + "…"} for s, d in scored[:k] if s > 0]
    return hits or "No results. Try different words or an error code."

# An agent refining its search over two steps:
print("search_docs('invoice pdf broken') →", search_docs("invoice pdf broken"))
print("search_docs('error E42')          →", search_docs("error E42"))
print("search_docs('kubernetes')         →", search_docs("kubernetes"))
```

```quiz
? A question needs information from two documents, where the second one is only identified by something in the first. Which approach handles this better?
- Classic single-shot RAG
+ Agentic search, where the agent can read the first result and search again
- Neither
> Multi-hop questions need the ability to search, read and search again.

? Why do coding agents often use grep and file reads instead of a vector index?
+ Exact identifiers matter, the code changes constantly, and the agent can follow leads step by step
- Vector search doesn't work on code at all
- grep is the only tool models know
> Agentic search over the live files is always current and precise.

? What should a search tool return?
- The full text of every matching document
+ Short snippets with ids and useful metadata, so the agent can choose what to read in full
- Only the single best match
> Let the agent spend context on what's actually relevant.
```
