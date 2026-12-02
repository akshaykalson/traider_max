# Architecture

[Back to the project](../README.md)

This document describes the full application on `main`. The public Vercel demo runs independently with bundled samples and no backend.

## From ticker to report

1. **Resolve the company.** The SEC ticker catalogue maps tickers to CIK identifiers. Watchlist membership is stored separately from ingested company data.
2. **Queue ingestion.** Adding a company creates a job. A worker records the active stage and processes SEC filings, market data, filing chunks and embeddings, company news, and analysis.
3. **Normalize the evidence.** SEC company facts become annual and quarterly statement series. TTM values and ratios are calculated from those records. Market bars feed technical indicators.
4. **Retrieve context.** Filing sections and tables are parsed into parent and child chunks. Child chunks are embedded with Ollama. On PostgreSQL, semantic and full-text candidates are combined using reciprocal-rank fusion.
5. **Build structured analysis.** LangGraph runs financial, technical, and filing-retrieval tools. A Pydantic-validated input supplies metrics and filing evidence to Ollama; structured outputs include the summary, strengths, risks, market commentary, and citation identifiers.
6. **Serve the workspace.** FastAPI exposes profiles, financials, reports, news, and company-specific questions to the Next.js frontend.

## Responsibility boundaries

| Component | Owns |
| --- | --- |
| Next.js / React / TypeScript | Watchlist interaction, charts, tables, request states, and the assistant UI |
| FastAPI / Pydantic | HTTP contracts, input/output validation, and application services |
| SQLAlchemy / PostgreSQL | Companies, filings, statements, market snapshots, jobs, and cached analyses |
| pgvector / PostgreSQL full-text search | Filing retrieval candidates and ranking |
| Background worker | Multi-stage ingestion and periodic refresh |
| Ollama | Local embedding and text-generation inference |
| Docker Compose | Service startup dependencies, private networking, health checks, and persistent volumes |

## Design decisions

### Calculate numbers before asking the model to explain them

Financial statements, ratios, and technical indicators are derived in Python. The model receives a structured context and writes narrative analysis. This makes the numerical layer inspectable independently of the model's response.

Relevant code: [financial calculations](../backend/app/services/financial_service.py), [technical indicators](../backend/app/analytics/technicals.py), [validated models](../backend/app/models.py).

### Combine semantic and lexical retrieval

Vector search can recover related concepts; full-text search can recover explicit filing language. The query combines their rankings rather than relying solely on one signal. Parent/child chunk records retain filing identity, section metadata, and source provenance.

The service falls back to a simpler term-based lookup if PostgreSQL retrieval is unavailable. That fallback is useful for degraded operation; it is not equivalent to the full retrieval path.

Relevant code: [filing retrieval](../backend/app/services/filing_chunk_service.py).

### Keep expensive ingestion outside the add-stock request

The watchlist endpoint queues work rather than downloading, parsing, and embedding an entire company synchronously. Stored stage information lets the UI report progress. Removing a stock removes membership while retaining reusable company data.

Relevant code: [watchlist service](../backend/app/services/watchlist_service.py), [job service](../backend/app/services/ingestion_job_service.py), [worker](../backend/app/cli/worker.py).

### Cache against evidence and prompt changes

Cached analysis records include a data fingerprint derived from company identity, filing freshness, market timestamps, and model name. The prompt version is also checked when selecting a cached result.

This avoids regenerating the same report for every read while providing an explicit invalidation path. A forced analysis request can bypass the cached result.

Relevant code: [analysis service](../backend/app/services/analysis_service.py).

### Make degraded states visible

Unavailable provider data and local model failures should not silently become fabricated live values. API responses include data/ingestion status, and the analysis service can return a factual fallback summary. The frontend displays request and data availability states.

## Data sources and runtime assumptions

- **SEC EDGAR:** company facts and filings; requests use a configured contact identifier.
- **Twelve Data:** market bars and snapshots; coverage depends on the configured key.
- **GDELT / Google News RSS:** news metadata and source links.
- **Ollama:** the configured local models perform embedding and generation. External provider requests still require internet access.

The default models in Compose are `qwen3.5:4b` and `embeddinggemma`. Model selection is configuration, not an accuracy guarantee.

## Current scope

The committed main branch uses local service/tool calls inside the analysis workflow. It does not include a standalone MCP server or a systematic evaluation dashboard. Tool-call records in analysis responses are distinct from a full observability platform.

The local frontend login is a demo gate, not an authentication boundary. A production deployment would need server-side authentication, authorization, per-user state, usage controls, and deployment-specific data-provider permissions.
