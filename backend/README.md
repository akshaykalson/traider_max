# trAIder Max · FastAPI backend

[Project overview](../README.md) · [Architecture](../docs/ARCHITECTURE.md) · [Full setup](../docs/GETTING_STARTED.md)

The backend ingests SEC filings and market data, calculates financial and technical metrics, retrieves filing evidence, and serves structured Eos analysis using local Ollama models.

## Key modules

| Module | Responsibility |
| --- | --- |
| [app/main.py](app/main.py) | FastAPI application, CORS, health, and router registration |
| [app/services/sec_ingestion.py](app/services/sec_ingestion.py) | SEC filings and normalized annual/quarterly facts |
| [app/services/financial_service.py](app/services/financial_service.py) | Statements, ratios, TTM values, and provenance |
| [app/services/market_data_service.py](app/services/market_data_service.py) | Market bars, snapshots, and derived metrics |
| [app/services/filing_chunk_service.py](app/services/filing_chunk_service.py) | Filing parsing, local embeddings, and hybrid retrieval |
| [app/services/analysis_service.py](app/services/analysis_service.py) | LangGraph workflow, validated reports, questions, and caching |
| [app/cli/worker.py](app/cli/worker.py) | Staged ingestion jobs and refresh |
| [tests](tests) | API, calculation, parsing, and fallback tests |

## Local development

Python 3.12 matches the Docker image. From this directory:

```bash
python -m venv .venv
# Activate .venv for your shell.
python -m pip install -r requirements-dev.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 3001
```

Configure the database, Ollama URL, SEC contact identifier, and provider credentials in your process environment when running outside Compose. The default standalone database is SQLite; the full retrieval path uses PostgreSQL/pgvector. Follow the [full-stack guide](../docs/GETTING_STARTED.md) for a prepared data/model environment.

## Tests

```bash
python -m pytest -q
```

Tests configure isolated fixture data and an in-memory database. Passing these tests is not a live-provider or model-quality evaluation.

The HTTP route catalogue is in the [setup guide](../docs/GETTING_STARTED.md#useful-api-routes); Swagger UI is served at `http://localhost:3001/docs`.

## Historical notes

The previous cumulative backend README is preserved in [docs/history/backend-README.md](../docs/history/backend-README.md). References there to NestJS, mock-only endpoints, or pending integrations describe earlier phases.
