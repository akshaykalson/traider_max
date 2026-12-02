# Run trAIder Max

[Project overview](../README.md) · [Architecture](ARCHITECTURE.md) · [No-install demo](https://traidermax.vercel.app/)

## Choose the right version

- **Try the UI:** open the public demo. It uses sample data and preset answers.
- **Run ingestion and local AI:** use the `main` branch and the full-stack setup below.
- **Deploy the static demo:** use `vercel` and its [deployment guide](https://github.com/akshaykalson/traider_max/blob/vercel/DEPLOY.md).

## Full stack with Docker Compose

### Prerequisites

- Git and Docker with the Compose plugin.
- Internet access to download images, models, filings, and market/news data.
- Resources sufficient for the configured Ollama generation and embedding models.
- The supplied `compose.yaml` includes `gpus: all` on the Ollama service. Use a Docker-compatible GPU setup. For CPU-only execution, remove that single line from your local Compose file; inference will generally be slower. Keep the remaining service configuration intact.

### Configure

```bash
git clone --branch main https://github.com/akshaykalson/traider_max.git
cd traider_max
cp .env.example .env
```

On PowerShell, `Copy-Item .env.example .env` is equivalent to the copy command above.

Edit your local `.env`:

| Variable | Purpose |
| --- | --- |
| `SEC_USER_AGENT` | Identify your application and provide a real contact email |
| `POSTGRES_PASSWORD` | Set a password for the local PostgreSQL container |
| `TWELVE_DATA_API_KEY` | Use your own key for supported symbols; the bundled public demo token has limited coverage |
| `OLLAMA_MODEL` | Generation model; defaults to `qwen3.5:4b` |
| `EMBEDDING_MODEL` | Embedding model; defaults to `embeddinggemma` |

Keep `.env` private. The example file contains configuration placeholders.

### Start

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f backend worker
```

Initial startup downloads the models, synchronizes the seed companies, and prepares the retrieval corpus. Compose waits for ingestion dependencies before starting the API. A completed one-shot ingestion container is expected; a failed ingestion job needs investigation before the backend can become healthy.

| Service | Local address |
| --- | --- |
| Dashboard | http://localhost:3000 |
| FastAPI health | http://localhost:3001/ |
| Interactive API docs | http://localhost:3001/docs |

<details>
<summary>Local frontend demo login</summary>

The full app currently has a client-side demo login implemented in [AuthContext.tsx](../frontend/lib/AuthContext.tsx):

- Email: `akshaykalson@gmail.com`
- Password: `password`

These are hard-coded demonstration values, not credentials for an external account. The backend is not protected by this UI gate. Use the no-login hosted demo for sharing.

</details>

To stop the stack while retaining its named data volumes:

```bash
docker compose down
```

## Development mode

```bash
docker compose -f compose.yaml -f compose.dev.yaml up --build
```

For individual service work, see [frontend instructions](../frontend/README.md) and [backend instructions](../backend/README.md).

## Validation commands

The backend tests use an isolated in-memory SQLite database and fixtures. They cover API behavior and calculations without requiring the full ingestion stack; they do not validate live providers, full PostgreSQL vector retrieval, or model quality.

```bash
cd backend
python -m venv .venv
# Activate the virtual environment for your shell.
python -m pip install -r requirements-dev.txt
python -m pytest -q
```

Use Python 3.12 to match the backend Docker image. For frontend compilation:

```bash
cd frontend
npm ci
npm run build
```

From the `vercel` branch, `npm test` checks the demo workspace behavior and `npm run build` exports the static site.

## Useful API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/stock` | Current shared local watchlist |
| GET | `/securities/search?q=apple` | Search the synchronized SEC catalogue |
| POST | `/watchlist` | Queue a company using a JSON body such as `{"symbol":"AAPL"}` |
| DELETE | `/watchlist/{symbol}` | Remove watchlist membership |
| GET | `/stock/{symbol}/financials` | Statements, ratios, filings, and provenance |
| GET | `/stock/{symbol}/analysis` | Structured report and citations |
| GET | `/stock/{symbol}/news` | Company-news metadata and filing events |
| POST | `/stock/{symbol}/ask` | Ask a question using `{"question":"What are the main risks?"}` |

## Troubleshooting

- **GPU initialization fails:** verify Docker GPU access, or use the CPU-only adjustment above.
- **Backend stays unhealthy:** inspect `docker compose logs sec-ingest market-ingest rag-ingest news-ingest`; dependency failures can prevent startup.
- **Some stocks have no market values:** check your provider key, symbol coverage, and quota.
- **Ollama cannot produce a report:** inspect `docker compose logs ollama ollama-models`. Model downloads may still be running; fallback output is not an LLM-generated report.
- **Frontend cannot reach the API:** check `NEXT_PUBLIC_API_URL` and `CORS_ORIGINS`. The public API URL is embedded at frontend build time, so rebuild after changing it.
- **Foreign issuer filings unavailable:** 20-F normalization is not fully supported by this version.
