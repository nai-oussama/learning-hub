---
title: Serving Models Behind an API
minutes: 40
---

A model in a notebook helps nobody. To be useful, it has to answer requests from an app, a website or another service. The standard pattern is to wrap the model in a small **web API**, package it in a **container**, and deploy that container.

## Batch vs online inference

| | Batch | Online (real-time) |
|---|---|---|
| When | on a schedule (nightly, hourly) | per request, in milliseconds to seconds |
| Example | score every customer for churn risk each night | detect fraud as a payment happens |
| Infrastructure | a scheduled job writing results to a table | an always-on API service |

Batch is simpler, cheaper and easier to monitor. Use it unless the prediction is needed immediately.

## A prediction API with FastAPI

**FastAPI** builds fast web APIs from type-annotated Python, with automatic input validation and interactive documentation:

```python serve.py
from contextlib import asynccontextmanager
import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field

MODEL_VERSION = "churn-2026-10-01"
model = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model
    model = joblib.load("models/churn_model.joblib")   # load once at startup, not per request
    yield

app = FastAPI(title="Churn API", lifespan=lifespan)

class Customer(BaseModel):
    tenure_months: int = Field(ge=0, le=600)
    monthly_fee: float = Field(ge=0)
    support_calls: int = Field(ge=0)
    plan: str
    region: str

class Prediction(BaseModel):
    churn_probability: float
    offer_retention_deal: bool
    model_version: str

@app.post("/predict", response_model=Prediction)
def predict(customer: Customer) -> Prediction:
    row = pd.DataFrame([customer.model_dump()])
    p = float(model.predict_proba(row)[0, 1])
    return Prediction(churn_probability=round(p, 4), offer_retention_deal=p > 0.35,
                      model_version=MODEL_VERSION)

@app.get("/health")
def health():
    return {"status": "ok", "model_version": MODEL_VERSION}
```

```bash
pip install fastapi uvicorn
uvicorn serve:app --reload        # then open http://localhost:8000/docs
```

Invalid inputs (a negative tenure, a missing field) are rejected with a clear 422 error before they reach the model. Always return the **model version**, so every prediction can be traced back to the model that made it.

## Serving an LLM feature

An LLM-backed endpoint looks the same from the outside. The differences are inside: calls are slow and cost money, so add timeouts, retries, caching of repeated requests, rate limits per user, and streaming responses for chat. Keep API keys in environment variables or a secrets manager, never in code or containers.

## Containers with Docker

A **Docker image** packages your code, model file, Python version and dependencies so the service runs identically on your laptop and in the cloud:

```dockerfile Dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY serve.py .
COPY models/ models/
EXPOSE 8000
CMD ["uvicorn", "serve:app", "--host", "0.0.0.0", "--port", "8000"]
```

```bash
docker build -t churn-api:2026-10-01 .
docker run -p 8000:8000 churn-api:2026-10-01
```

## Deploying

Container platforms (Google Cloud Run, AWS App Runner, Azure Container Apps, Fly.io, Render) take your image and run it behind HTTPS, scaling with traffic. For demos, **Hugging Face Spaces** hosts Gradio and Streamlit apps for free. For heavy deep learning models, specialised serving tools (like vLLM for LLMs, or TorchServe and Triton) batch requests and use GPUs efficiently.

## Performance basics

- **Load the model once** at startup, never per request.
- Measure **latency percentiles** (p50, p95, p99), not just the average: the slowest requests are what users notice.
- Make models smaller and faster with **quantization** (lower-precision weights), **distillation** (training a small model to imitate a big one) or exporting to **ONNX**.
- **Batch** requests together when throughput matters more than per-request latency.

:::exercise Practice
1. Serve your churn pipeline from module 7 with FastAPI. Send requests from `/docs` and with `curl`.
2. Write tests with FastAPI's `TestClient`: a valid request returns a probability between 0 and 1, and an invalid one returns 422.
3. Build and run the Docker image. Then measure p50 and p95 latency over 500 requests with a short Python script.
:::

```quiz
? When is batch inference the better choice?
+ When predictions aren't needed instantly and can be computed on a schedule
- Whenever the model is large
- For fraud checks during payment
> Batch is simpler, cheaper and easier to monitor.

? Why load the model at startup rather than inside the request handler?
- FastAPI requires it
+ Loading is slow; doing it per request would add that delay to every prediction
- Models can only be loaded once per computer
> Load once, predict many times.

? What problem does Docker solve?
- It makes models more accurate
+ It packages code, dependencies and runtime so the service runs the same everywhere
- It replaces the need for an API
> "It works on my machine" stops being a problem.
```
