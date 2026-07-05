# trAIder: AI-Powered Stock Analysis Dashboard

trAIder is a high-performance, aesthetically-driven stock analysis platform built with Next.js and NestJS. It features a "Perplexity Finance" style integrated workspace with unified market views and a persistent AI chat assistant.

## 🤖 IMPORTANT: AI AGENT DIRECTIVE
> [!CAUTION]
> **To all AI Agents (Antigravity/Cortex/etc.):**
> DO NOT delete existing information from this or any other README file in this project. 
> Always **APPEND** new updates chronologically. Maintain a cumulative history of "Previously it was X, now it is Y". 
> This is critical for context synchronization between different developers (Akshay and Bhavani) and their respective agents.

## 🏗 Project Structure

- **`/frontend`**: Next.js application (App Router). Focuses on UI/UX, animations (`framer-motion`), and glassmorphic design.
- **`/backend`**: NestJS application. Responsible for data aggregation, financial analysis logic, and AI briefing generation.

## 🚀 Evolution History

### [Phase 1] Dashboard Framework
- Implemented core Perplexity-style dashboard.
- Integrated charts, AI summaries, and sentiment metrics.
- Detailed quarterly financials (P/L, Balance Sheet).
- Persistent ChatBot UI (demo mode).

### [Phase 2] Cinematic Landing & Auth (LATEST)
- **Previously**: Application loaded directly into the dashboard.
- **Now**: Application features a cinematic **Landing Page** at `/` with:
  - Full-screen **"trAIder Intelligence"** video background (`public/landing_page_AI.mp4`).
  - Sci-fi lore: *"Meet trAIder intelligence, an entity that watches every ticker with every tick of the clock."*
  - **Auth Access**: Custom "Neural Sync" Login portal.
  - **Protected Routing**: Dashboard moved to `/dashboard`. Unauthorized access redirects to landing.
  - **Demo Account**: `akshaykalson@gmail.com` / `password`.

### [Phase 3] AI Entity Naming (LATEST)
- **Previously**: Referenced the AI as "trAIder Intelligence".
- **Now**: Formally named the AI entity **Eos**.
- **Branding**: Updated landing page tagline to: *"Meet Eos, a digital awareness that monitors every ticker, in real time."*

## 🛠 Handover Checklist (for Bhavani)

The immediate objective is to transition from **Mock UI** to **Real-time Data**.

### Backend Priorities
1. **API Integration**: Connect the `StockService` to real-time providers (Alpha Vantage, Polygon.io, etc.).
2. **AI Context**: Implement logic to fetch recent news and financial reports for the LLM context.
3. **Chat Logic**: Build the messaging gateway to handle input from the frontend `ChatBot` component.
4. **Briefing Generation**: Implement the actual LLM (OpenAI/Gemini) pipeline for the 400-word daily briefs.

### AI Agent Context (Antigravity)
If you are an AI assistant helping with this project:
- Refer to `frontend/lib/mockData.ts` for the expected data structures.
- The frontend layout is heavily dependent on `framer-motion` and `next-themes`.
- **Auth Implementation**: See `frontend/lib/AuthContext.tsx`.

## ⚙️ Development

```bash
# Start Backend
cd backend && npm run start:dev

# Start Frontend
cd frontend && npm run dev
```

### [Phase 4] Python Backend Migration (LATEST)
- **Previously**: `/backend` was a NestJS service with mock stock endpoints.
- **Now**: `/backend` has been replaced with a Python **FastAPI** service.
- **Preserved API Surface**:
  - `GET /`
  - `GET /stock`
  - `GET /stock/{symbol}`
  - `GET /stock/{symbol}/briefing`
- **Reason**: FastAPI gives the project a stronger foundation for local LLM execution, RAG pipelines, LangGraph agents, MCP integration, and evaluation workflows.
- **Run Backend**:
  ```bash
  cd backend
  .venv\Scripts\activate
  uvicorn app.main:app --reload --host 127.0.0.1 --port 3001
  ```

### [Phase 5] Full Docker Containerization (LATEST)
- **Previously**: Next.js and FastAPI required separate host runtime commands.
- **Now**: Both services have multi-stage Docker images and are orchestrated from the repository root with Docker Compose.
- **Production mode**: `docker compose up --build -d`
- **Development mode**: `docker compose -f compose.yaml -f compose.dev.yaml up --build`
- **Local endpoints**: Frontend at `http://127.0.0.1:3000`, API at `http://127.0.0.1:3001`, and API docs at `http://127.0.0.1:3001/docs`.
- **Privacy**: Images use the local tags `traider-frontend:local` and `traider-backend:local`. Compose builds them on this machine and does not publish them to a registry.
- **Configuration**: Copy `.env.example` to `.env` only when overriding ports, frontend API URL, or allowed CORS origins.

### [Phase 6] Frontend-to-FastAPI Integration (LATEST)
- **Previously**: The dashboard rendered all stock values and analysis without contacting the backend.
- **Now**: The frontend loads the watchlist and core stock profile fields from `GET /stock`, and the Analysis tab loads Markdown from `GET /stock/{symbol}/briefing`.
- **Resilience**: The dashboard displays connection, loading, fallback, error, and retry states. Saved frontend data remains available if FastAPI is offline.
- **Data honesty**: Current values are labelled as a backend snapshot. Charts, news, financial reports, and analytical ratios remain saved data and are not presented as live feeds.
- **Next phase**: Define provider interfaces and ingest real quotes, price history, company news, and regulatory financial reports before selecting a vector store and building RAG.

### [Phase 7] US Equity Data Sourcing Research (LATEST)
- **Decision**: Use SEC EDGAR for filings and fundamentals, Twelve Data Basic for private-capstone quotes and OHLCV, GDELT or Alpaca News for article metadata, and Wikidata only for supplemental company metadata.
- **TradingView boundary**: TradingView is a feature reference, not an ingestion source. Its terms prohibit the automated reuse required by this application.
- **Storage plan**: PostgreSQL will hold normalized structured and time-series data. pgvector will be added later for parsed filing text rather than prices or ratios.
- **Blueprint**: See `docs/data-sourcing-blueprint.md` for source research, formulas, SEC concept mappings, schemas, exports, refresh schedules, and implementation order.

### [Phase 8] SEC EDGAR 10-K Fundamentals (LATEST)
- **Previously**: Financial statements, fundamental ratios, and filing references were saved frontend demonstration values.
- **Now**: A one-shot `sec-ingest` container downloads and caches the latest five annual 10-K filings for AAPL, MSFT, and TSLA, then normalizes their SEC Company Facts into PostgreSQL.
- **Why five years**: This supports prior-year comparisons, average-balance ratios, 3-year CAGR calculations, and a useful trend while keeping the demonstration dataset compact at 15 reports.
- **Document access**: The Financial Data tab links to both the authoritative SEC filing and the locally cached, SHA-256-tracked copy.
- **Calculated fundamentals**: Income statement, balance sheet, cash flow, margins, ROE, ROIC, growth, liquidity, leverage, and turnover values now come from annual SEC facts or explicitly displayed formulas.
- **Honest boundary**: P/E, EV/EBITDA, Price/Sales, technical indicators, and current market values remain pending until the market-price provider is integrated.
- **Infrastructure**: Compose now runs private local images plus PostgreSQL 17 and persistent volumes for database and filing data. No registry push is involved.
- **API**: `GET /stock/{symbol}/financials` returns filing metadata, annual statements, ratio history, formulas, and source provenance.
- **Refresh**: `docker compose up -d` runs the idempotent SEC synchronization before the API starts. To refresh only filings, run `docker compose run --rm sec-ingest`.

### [Phase 9] Dynamic SEC Watch List (LATEST)
- **Previously**: The left panel was a fixed three-company list and SEC ingestion was limited to AAPL, MSFT, and TSLA.
- **Now**: The panel is a persisted **Watch List** with ticker/company search, add, and remove controls.
- **Security master**: The `sec-ingest` job synchronizes the SEC ticker, CIK, company-name, and exchange catalogue into PostgreSQL. Search is served locally by `GET /securities/search`.
- **Dynamic ingestion**: Adding a ticker with `POST /watchlist` resolves its CIK and imports the latest five available 10-K filings, SEC Company Facts, cached HTML documents, normalized statements, and calculated ratios.
- **Efficient removal**: `DELETE /watchlist/{symbol}` removes only the Watch List membership. Cached filings and normalized facts remain available, so re-adding a company does not repeat the download.
- **Data honesty**: A newly added company immediately shows filing-derived fundamentals. Quote, chart, valuation, news, and technical fields display a pending state until the market-data integrations are implemented.
- **Current limitation**: The first version imports domestic 10-K filers. Foreign issuers that report through 20-F are retained in search but report an unavailable filing status until 20-F normalization is added.

### [Phase 10] Local Market Analytics and SEC RAG (LATEST)
- **Market pipeline**: Twelve Data daily adjusted bars are normalized into PostgreSQL. The bundled `demo` key supplies AAPL; set a private `TWELVE_DATA_API_KEY` for other Watch List symbols.
- **Deterministic analysis**: Python calculates SMA-50, SMA-200, MACD, RSI-14, 20-day return, volatility, drawdown, P/E, EV/EBITDA, and Price/Sales. These values are stored with formulas and version metadata; the LLM does not invent them.
- **RAG corpus**: Cached 10-K sections are split into parent and child windows, embedded locally with `embeddinggemma`, and indexed in PostgreSQL with pgvector HNSW plus full-text search.
- **Local LLM**: Ollama runs `qwen3.5:4b`. A controlled LangGraph workflow calls financial, technical, and SEC retrieval tools before producing structured analysis with filing citations.
- **Interactive questions**: `POST /stock/{symbol}/ask` lets Eos choose the same tools for company-specific questions. No prompt or filing content is sent to a hosted LLM.
- **Frontend**: Overview, Analysis, chart, briefing, and chat now consume backend-calculated values and grounded model output. Static fake news was removed from the Overview.
- **Infrastructure**: Compose now includes PostgreSQL/pgvector, Ollama, model bootstrap, SEC ingestion, market ingestion, RAG ingestion, FastAPI, and Next.js. Images remain local and private.

### [Phase 11] Four-Year LLM Financial Review (LATEST)
- **Validated input**: Eos receives a Pydantic-validated `stock-analysis-input-v2` payload containing four annual periods, 21 statement series, ratio histories and formulas, current valuation, technical metrics, and retrieved SEC excerpts.
- **Materiality judgment**: Deterministic good/bad statuses are supplied only as candidates. The local model selects up to four material strengths and four risks and must name supporting values and multi-year direction when history exists.
- **Overview ownership**: The Overview now displays the generated strengths and risks directly instead of appending a second deterministic scanner list.
- **Caching**: The v2 prompt version invalidates older narratives when first requested; subsequent requests reuse the analysis until filing, market timestamp, or model changes.

### [Phase 12] Quarterly Intelligence and Background Ingestion (LATEST)
- **Quarterly SEC data**: The ingestion pipeline now retains the latest eight 10-Q filings alongside five 10-K reports and normalizes discrete quarterly facts. Q4 flow values are derived from the annual result minus Q1-Q3 when the SEC does not publish a standalone Q4 fact.
- **TTM analytics**: Revenue, net income, diluted EPS, operating cash flow, capital expenditure, free cash flow, and price-dependent valuation ratios are calculated deterministically from the latest four quarters.
- **Background jobs**: Adding a Watch List symbol now returns immediately and queues an ingestion job. A dedicated worker progresses through SEC filings, market data, filing parsing and embeddings, news, and local analysis while the frontend displays the current stage.
- **Fuller filing coverage**: Parser v3 covers 10-K, 10-Q, and 8-K item sections, extracts meaningful HTML tables as separate retrievable sections, and records parser version, section count, table count, and character coverage for each filing.
- **News and events**: Company news metadata is collected from GDELT with a Google News RSS fallback. Recent SEC 8-K events are stored and presented in the same Overview timeline with source links.
- **Local inference**: The analysis payload is compacted to material annual, quarterly, TTM, valuation, technical, and retrieved filing evidence. Generation runs in the worker and is cached for responsive dashboard requests.
- **Deferred intentionally**: Automated RAG and LLM evaluation is not part of this phase and remains the next quality-focused milestone.
