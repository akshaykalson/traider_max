<p align="center">
  <img src="docs/media/traider-banner.svg" alt="trAIder Max — Interactive product demo" width="100%" />
</p>

<p align="center">
  <strong>Explore the trAIder Max stock-research workspace. No account required.</strong>
</p>

<p align="center">
  <a href="https://traidermax.vercel.app/">Open the live demo</a> ·
  <a href="https://github.com/akshaykalson/traider_max/tree/main">Full application source</a> ·
  <a href="https://github.com/akshaykalson/traider_max/blob/main/docs/ARCHITECTURE.md">Architecture</a> ·
  <a href="DEPLOY.md">Deploy this demo</a>
</p>

## What this branch contains

This is the standalone **Vercel demo** of trAIder Max: a Next.js/React interface for exploring stock charts, financial statements, analytical ratios, and Eos commentary.

**All figures are illustrative samples and all assistant answers are presets.** The demo runs entirely as a static site, without a database, API keys, or an LLM. The full FastAPI, PostgreSQL/pgvector, Ollama, and LangGraph implementation is on [`main`](https://github.com/akshaykalson/traider_max/tree/main).

[![trAIder Max demo with a watchlist, price chart, and company snapshot](docs/media/demo-overview.jpg)](https://traidermax.vercel.app/)

## Take a quick tour

1. Open [traidermax.vercel.app](https://traidermax.vercel.app/).
2. Switch between Apple and Microsoft in the watchlist.
3. Explore **Overview**, **Analysis**, and **Financial Data**.
4. Use **+** to search for and add Tesla.
5. Ask Eos “What are the risks?” to try a preset answer.
6. Press **Reset demo** to restore the starting workspace.

Each browser page owns its watchlist and chat state. Changes do not affect other visitors; reloading starts a fresh workspace. Theme preference can persist.

<details>
<summary>Analysis preview</summary>

![Sample financial snapshots and analytical ratio categories](docs/media/demo-analysis.jpg)

</details>

## Stack and implementation

| Area | Choice |
| --- | --- |
| Application | Next.js, React, TypeScript |
| Interface | Tailwind CSS, Framer Motion, Lucide |
| Charts | Recharts |
| State | In-memory watchlists and React chat state |
| Hosting | Static Next.js export on Vercel |
| Checks | TypeScript compilation and Node's test runner |

- [Dashboard](app/dashboard/page.tsx): selection, tabs, watchlist updates, and reset.
- [Workspace model](lib/demo-workspace.ts): isolated watchlist state and catalogue search.
- [Sample response adapter](lib/api.ts): preset, company-specific reports and answers.
- [Behavior tests](tests/demo.test.cjs): visitor isolation, resets, search, unknown tickers, and responses without backend requests.

## Run and verify

Use Node.js **24.x**.

```bash
git clone --branch vercel https://github.com/akshaykalson/traider_max.git
cd traider_max
npm ci
npm run dev
```

Then open http://localhost:3000.

```bash
npm test
npm run build
```

The build exports the site to `out/`. On Vercel, keep **Framework: Next.js**, **Root Directory: ./**, and **Output Directory Override: off** so the framework integration detects the correct build artifacts. No environment variables are required.

**[Complete deployment instructions](DEPLOY.md)**

## Demo versus full app

The demo lets visitors evaluate the interface immediately. For real ingestion, deterministic calculations, retrieval, local model generation, caching, and background jobs, review the [main branch](https://github.com/akshaykalson/traider_max/tree/main).

Arbitrary ticker ingestion, live market data, SEC document retrieval, and free-form AI conversations are outside this demo's scope. Do not merge this deployment-only branch into main; the two branches intentionally have different layouts.

## Project notes

**Maintainer:** [Akshay Kalson](https://github.com/akshaykalson)
**History:** [Previous project README](docs/history/project-README.md) · [Original component documentation](docs/history)

*For research and demonstration; not investment advice.*
