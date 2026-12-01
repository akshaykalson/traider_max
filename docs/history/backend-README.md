# trAIder: Backend (FastAPI)

This backend is now implemented in Python with FastAPI. It preserves the previous stock API surface while creating a better foundation for local LLM, RAG, LangGraph, and evaluation work.

## Architecture

- `app/main.py`: FastAPI app, CORS, health check, router registration.
- `app/routers/stock.py`: HTTP routes for stock profiles and AI briefings.
- `app/services/stock_service.py`: business logic and current mock stock data.
- `app/services/sec_ingestion.py`: SEC orchestration, document caching, and normalized annual and quarterly facts.
- `app/services/financial_service.py`: statement read models and deterministic filing-derived ratios.
- `app/services/ingestion_job_service.py`: queued, staged background ingestion workflow.
- `app/services/news_service.py`: company-news metadata and SEC 8-K event aggregation.
- `app/database_models.py`: PostgreSQL records for companies, filings, and normalized facts.
- `app/models.py`: Pydantic response models using the frontend's existing JSON field names.
- `tests/test_stock_api.py`: API contract tests.

## API Endpoints

- `GET /`: Health check.
- `GET /stock`: Fetch watchlist of all symbols.
- `GET /stock/{symbol}`: Fetch profile for one stock.
- `GET /stock/{symbol}/briefing`: Fetch mock AI briefing.
- `GET /stock/{symbol}/financials`: Fetch 10-K/10-Q/8-K documents, annual and quarterly statements, TTM values, ratios, formulas, parser coverage, and provenance.
- `GET /stock/{symbol}/news`: Fetch recent company-news metadata and SEC 8-K events.

## Development

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 3001
```

The API runs on `http://127.0.0.1:3001`.

## Tests

```bash
pytest
```

Install `requirements-dev.txt` instead of `requirements.txt` before running the test suite in a new environment.

## Docker

The repository root owns the Compose configuration. Build and start the production stack with:

```bash
docker compose up --build -d
```

FastAPI listens on port `8000` inside its container and is published locally as `http://127.0.0.1:3001`.

## SEC Financial Ingestion

The backend stores the latest five 10-K filings, eight 10-Q filings, and twelve 8-K filings for each Watch List company. Selected annual and quarterly US-GAAP facts are normalized into PostgreSQL.

Runtime variables:

- `DATABASE_URL`: SQLAlchemy PostgreSQL or SQLite connection string.
- `SEC_USER_AGENT`: Descriptive application name and real contact email required by SEC fair-access guidance.
- `SEC_SSL_VERIFY`: Keep `true` by default. Set to `false` only for local demos on machines with a broken certificate chain.
- `SEC_DATA_DIR`: Persistent location for raw JSON and cached filing HTML.
- `SEC_FILING_YEARS`: Number of annual reports to keep, currently `5`.
- `SEC_QUARTERLY_PERIODS`: Number of quarterly reports to keep, currently `8`.
- `SEC_EVENT_FILINGS`: Number of current reports to keep, currently `12`.

Manual synchronization:

```bash
python -m app.cli.sync_sec --symbols AAPL MSFT TSLA
```

The financial endpoint returns filing accession and source URLs, cached-document URLs and checksums, five-year annual statements, deterministic ratio formulas, ratio history, and metric history. Market-price-dependent values intentionally return `Price data required` until a price provider is connected.

## Next Implementation Step

Implement the selected market-price provider and replace saved quote/chart values. This will unlock P/E, EV/EBITDA, Price/Sales, valuation models, and technical indicators. The local LLM and RAG layers remain subsequent milestones.

## Dynamic Watch List Update

The backend now synchronizes the SEC ticker/exchange catalogue and uses its CIK as the identity shared by search, Watch List membership, and filing ingestion.

Additional modules:

- `app/routers/securities.py`: Search the locally synchronized SEC security catalogue.
- `app/routers/watchlist.py`: Add and remove persisted Watch List memberships.
- `app/services/ticker_catalog_service.py`: Upsert the SEC ticker, company, exchange, and CIK mapping.
- `app/services/watchlist_service.py`: Coordinate membership and on-demand SEC ingestion.

Additional endpoints:

- `GET /securities/search?q=amazon`: Search by ticker prefix or company name.
- `POST /watchlist` with `{"symbol":"AMZN"}`: Add a company and ingest up to five 10-K filings when they are not already cached.
- `DELETE /watchlist/AMZN`: Remove membership while retaining downloaded filings and normalized facts.

`GET /stock` now returns the persisted Watch List rather than a hard-coded universe. The current implementation is a single local profile; user-specific Watch Lists belong with the later authentication persistence work. The importer currently supports 10-K fundamentals, so SEC-listed foreign issuers that file 20-F are marked unavailable rather than being shown with invented financial data.

## Local Analysis and RAG

The backend now separates numeric computation from language generation:

- `app/services/market_data_service.py` ingests daily adjusted market bars and stores snapshots.
- `app/analytics/technicals.py` calculates versioned technical indicators in Python.
- `app/services/financial_service.py` combines SEC facts with the latest market snapshot for valuation ratios.
- `app/services/filing_chunk_service.py` parses 10-K sections, creates parent/child chunks, embeds them through Ollama, and runs hybrid pgvector/full-text retrieval.
- `app/services/analysis_service.py` uses LangGraph to run financial, technical, and retrieval tools before local structured synthesis.

Additional endpoints:

- `GET /stock/{symbol}/analysis`: Return cached or newly generated structured analysis, technical groups, price history, citations, and tool trace.
- `GET /stock/{symbol}/analysis?force=true`: Regenerate the local LLM synthesis.
- `POST /stock/{symbol}/ask` with `{"question":"..."}`: Run the dynamic local tool-calling loop.

Manual jobs:

```bash
python -m app.cli.sync_market --symbols AAPL MSFT TSLA
python -m app.cli.sync_rag --symbols AAPL MSFT TSLA
```

Runtime variables include `TWELVE_DATA_API_KEY`, `MARKET_SSL_VERIFY`, `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `EMBEDDING_MODEL`, and `RAG_TOP_K`. The default market key is Twelve Data's AAPL-only demo key. Keep `MARKET_SSL_VERIFY=true` unless a local certificate-chain issue blocks the demo. The default local models are `qwen3.5:4b` and `embeddinggemma`.

Numeric metrics remain deterministic and auditable. The model receives compact annual, quarterly, TTM, valuation, technical, and retrieved SEC evidence and returns only narrative synthesis. Generation is performed by the background worker and cached; request-time reads are immediate after ingestion completes.

## Background Worker

Adding a symbol queues work instead of blocking the HTTP request. Run the worker locally with:

```bash
python -m app.cli.worker
```

Docker Compose starts the same worker automatically. Its stages are `sec`, `market`, `rag`, `news`, and `analysis`; the Watch List API exposes the current ingestion stage for frontend polling. Completed symbols are refreshed when they exceed `REFRESH_INTERVAL_MINUTES`.

The worker also performs lightweight quote refreshes independently of the full ingestion job. `MARKET_QUOTE_REFRESH_SECONDS` defaults to `60`, which keeps latest price, change, and volume fresh without re-downloading filings or rebuilding embeddings every minute. Full SEC/RAG/news/Eos refresh defaults to daily because SEC filings and filing embeddings change far less frequently than prices.

Parser v3 records per-filing parse audits and indexes 10-K, 10-Q, and 8-K item sections plus meaningful filing tables.

## Four-Year Analysis Context

`stock-analysis-input-v2` supplies the local model with the latest four annual periods as compact, Pydantic-validated dictionaries. It includes income statement, balance-sheet, and cash-flow series; ratio histories, formulas, and candidate statuses; current market valuation; technical groups; and retrieved filing excerpts.

The system prompt requires strengths and risks to identify concrete values and historical direction. Filing-based narrative claims must select from the supplied SEC citation IDs. The frontend treats the structured model output as the final Overview pros and cons, while numeric calculations remain owned by Python and SQL.

## MCP Server

The backend exposes its analysis tools through the official Python MCP SDK.

- `app/mcp/server.py`: MCP server named `trAIder Financial RAG`.
- `app/mcp/client.py`: in-memory MCP client used by `analysis_service.py`.
- `app/services/analysis_toolkit.py`: shared implementation behind both MCP and HTTP analysis flows.

Tools:

- `get_financial_metrics(symbol)`: SEC statements, ratios, TTM values, and flag candidates.
- `get_technical_indicators(symbol)`: deterministic price-derived indicators from stored bars.
- `get_company_news(symbol)`: stored company-news metadata and SEC 8-K event links.
- `search_sec_filings(symbol, query, top_k=6)`: hybrid filing retrieval with citation IDs.
- `get_filing_section(symbol, citation_id)`: retrieve a citation chunk returned by filing search.

Run as stdio for a desktop MCP host:

```bash
python -m app.mcp.server
```

Run as Streamable HTTP:

```bash
uvicorn app.mcp.server:app --host 127.0.0.1 --port 3002
```

Docker Compose runs the same MCP server as `mcp-server` at `http://127.0.0.1:3002/mcp`.

## Observability and Evaluation

The backend now stores local traces and evaluation results without depending on a hosted observability platform.

Trace storage:

- `analysis_trace_events`: per-step events for tool calls and LLM synthesis.
- `GET /observability/analysis-runs`: list recent analysis runs with durations and event counts.
- `GET /observability/analysis-runs/{run_id}/events`: inspect the waterfall for one run.

Evaluation storage:

- `evaluation_runs`: one row per evaluation suite execution.
- `evaluation_results`: per-case metrics, retrieved context, citations, tool trace, answer, and error.
- `GET /observability/evaluations`: list stored evaluation runs.
- `GET /observability/evaluations/{run_id}`: inspect a run and its case-level results.

Run the local smoke suite:

```bash
python -m app.cli.eval_rag
python -m app.cli.eval_rag --case-id aapl-risk-factors
python -m app.cli.eval_rag --include-generation
```

The first metric set is deterministic and local: retrieval hit rate, context precision, required tool coverage, answer relevance, citation grounding, a faithfulness proxy, and latency. Ragas or LangSmith can be layered on top later, but the capstone now has a clear baseline for measuring RAG quality and debugging failures.
