<p align="center">
  <img src="docs/media/traider-banner.svg" alt="trAIder Max — Stock research, from source data to cited analysis" width="100%" />
</p>

<p align="center">
  <strong>A stock-research workspace that connects financial data, SEC filings, and local AI.</strong>
</p>

<p align="center">
  <a href="https://traidermax.vercel.app/">Try the live demo</a> ·
  <a href="docs/ARCHITECTURE.md">Explore the architecture</a> ·
  <a href="docs/GETTING_STARTED.md">Run the full app</a> ·
  <a href="https://github.com/akshaykalson/traider_max/tree/vercel">Demo source</a>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-111827?style=flat-square&amp;logo=nextdotjs&amp;logoColor=white" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&amp;logo=fastapi&amp;logoColor=white" />
  <img alt="PostgreSQL and pgvector" src="https://img.shields.io/badge/PostgreSQL_%2B_pgvector-4169E1?style=flat-square&amp;logo=postgresql&amp;logoColor=white" />
  <img alt="LangGraph" src="https://img.shields.io/badge/LangGraph-1C3C3C?style=flat-square" />
  <img alt="Ollama" src="https://img.shields.io/badge/Ollama-18181B?style=flat-square&amp;logo=ollama&amp;logoColor=white" />
</p>

## The project

Stock research often means switching between price charts, financial statements, company filings, and a separate chat tool. **trAIder Max** brings those views into one workspace. Its assistant, **Eos**, combines calculated metrics with retrieved filing excerpts to produce structured analysis with source citations.

The core design separates **financial calculations in Python** from **narrative synthesis by a local language model**. The full application runs with Next.js, FastAPI, PostgreSQL/pgvector, Ollama, and a staged ingestion worker.

## Try it in a minute

**[Open traidermax.vercel.app](https://traidermax.vercel.app/)** — no account or installation required.

1. Explore Apple and Microsoft in **Overview**, **Analysis**, and **Financial Data**.
2. Use the watchlist **+** button to add Tesla.
3. Ask the assistant “What are the risks?” to explore a preset response.
4. Select **Reset demo** to start again.

> **Demo scope:** The hosted site uses illustrative sample data and preset Eos answers. It demonstrates the interface and isolated guest workspaces; it does not run live market ingestion, SEC retrieval, or an LLM. The complete backend implementation lives on this `main` branch.

[![trAIder Max public demo showing the watchlist, price chart, and company snapshot](docs/media/demo-overview.jpg)](https://traidermax.vercel.app/)

<details>
<summary>View the analysis screen</summary>

![The demo's fundamental analysis view with financial snapshots and ratio categories](docs/media/demo-analysis.jpg)

Screenshots above are from the public sample-data demo.

</details>

## Engineering highlights

| Capability | Implementation |
| --- | --- |
| **Financial data pipeline** | Ingests SEC company facts and 10-K, 10-Q, and 8-K filings; normalizes annual and quarterly statements, TTM values, and filing provenance. |
| **Deterministic analytics** | Calculates financial ratios and market indicators in Python, including SMA, MACD, RSI, volatility, and drawdown. |
| **Hybrid filing retrieval** | Combines pgvector similarity search with PostgreSQL full-text search using reciprocal-rank fusion; filing text is organized into parent and child chunks. |
| **Controlled AI workflow** | LangGraph coordinates financial, technical, and retrieval tools. Pydantic validates structured analysis inputs and narrative outputs. |
| **Background ingestion** | A database-backed job queue exposes ingestion stages while a worker processes filings, market data, embeddings, news, and analysis. |
| **Local inference and caching** | Ollama runs generation and embeddings locally. Analysis caches account for filing freshness, market timestamps, model choice, and prompt version. |
| **Interactive frontend** | A typed Next.js/React interface connects watchlists, charts, statements, analysis, citations, and company-specific questions. |

## How it fits together

```mermaid
flowchart LR
    Sources["SEC EDGAR · Twelve Data · News"] --> Worker["Ingestion worker"]
    Worker --> DB[("PostgreSQL + pgvector")]
    Worker --> Files["Cached filings"]
    Worker --> Models["Ollama: embeddings + generation"]
    UI["Next.js dashboard"] <--> API["FastAPI"]
    API <--> DB
    API --> Graph["LangGraph analysis"]
    Graph --> Tools["Financial · Technical · Retrieval tools"]
    Tools --> DB
    Graph <--> Models
```

**Flow:** add a ticker → ingest and normalize data → calculate metrics → retrieve filing evidence → synthesize a cited report → explore it in the dashboard.

See [architecture and design decisions](docs/ARCHITECTURE.md) for the retrieval pipeline, caching, and failure behavior.

## Two branches, two purposes

| | `main` — full application | `vercel` — public demo |
| --- | --- | --- |
| Data | Provider-backed ingestion and local persistence | Bundled illustrative samples |
| Eos | Local Ollama generation with financial tools and retrieval | Explicitly labeled preset answers |
| Storage | PostgreSQL, pgvector, and cached filing volumes | Temporary browser memory |
| Watchlist | One shared local profile | Independent per browser page; reset on reload |
| Runtime | Docker Compose with backend services | Static Next.js export on Vercel |
| Best for | Reviewing the implementation and running the full stack | Trying the product immediately |

The demo is maintained independently. It is not a replacement for the full application.

## Run locally

The full stack requires Docker Compose, internet access for data/model downloads, a valid SEC contact identifier, and enough resources for the selected Ollama models. The supplied Compose file requests GPU access; see the guide for CPU-only setup.

```bash
git clone --branch main https://github.com/akshaykalson/traider_max.git
cd traider_max
cp .env.example .env
# Edit .env: set SEC_USER_AGENT and a local POSTGRES_PASSWORD.
# Add your own TWELVE_DATA_API_KEY for broader market-data coverage.
docker compose up --build -d
```

Open the dashboard at **http://localhost:3000** and API documentation at **http://localhost:3001/docs**. First startup downloads models and ingests data before the API becomes healthy.

**[Full setup, local demo login, and troubleshooting](docs/GETTING_STARTED.md)** · **[Vercel deployment guide](https://github.com/akshaykalson/traider_max/blob/vercel/DEPLOY.md)**

## Code worth exploring

| Area | Entry point |
| --- | --- |
| Dashboard state and API integration | [`frontend/app/dashboard/page.tsx`](frontend/app/dashboard/page.tsx) |
| LangGraph workflow and structured reports | [`analysis_service.py`](backend/app/services/analysis_service.py) |
| Hybrid retrieval and filing chunking | [`filing_chunk_service.py`](backend/app/services/filing_chunk_service.py) |
| Annual, quarterly, and TTM fundamentals | [`financial_service.py`](backend/app/services/financial_service.py) |
| Market indicator calculations | [`technicals.py`](backend/app/analytics/technicals.py) |
| Ingestion stages and background execution | [`worker.py`](backend/app/cli/worker.py) |
| API contracts and calculation tests | [`backend/tests`](backend/tests) |
| Source selection and financial methodology | [Data-sourcing blueprint](docs/data-sourcing-blueprint.md) |

## Validation and current boundaries

The backend includes pytest coverage for API contracts, watchlist operations, financial calculations, filing parsing, technical indicators, and analysis fallbacks. The [demo branch](https://github.com/akshaykalson/traider_max/tree/vercel/tests) separately tests workspace isolation, reset behavior, search, and preset answers. See the setup guide for commands.

This is a portfolio/research application, not a production trading platform:

- The full app's login is a frontend demonstration, not secure authentication; its backend watchlist is shared.
- Market-data availability and freshness depend on provider coverage and quotas.
- Foreign issuers requiring 20-F normalization are not fully supported.
- Reports include citations, but retrieval and model output still require human review. No investment-performance or model-quality benchmark is claimed.
- Production authentication, multi-user authorization, broader filing coverage, and systematic RAG evaluation are future work.

## Project notes

**Maintainer:** [Akshay Kalson](https://github.com/akshaykalson)
**Project history:** [Development timeline](docs/DEVELOPMENT_HISTORY.md) · [Original component documentation](docs/history)

Earlier README content is preserved in the history documents. The current overview describes the implementation committed to this branch.

*For research and demonstration; not investment advice.*
