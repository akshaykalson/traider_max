# trAIder Max · Next.js frontend

[Project overview](../README.md) · [Live demo](https://traidermax.vercel.app/) · [Full setup](../docs/GETTING_STARTED.md)

This branch contains the frontend for the full local application. It connects to FastAPI for watchlists, financial statements, analysis, news, and company-specific questions.

## Develop

Use Node.js 22 to match the frontend Docker image.

```bash
npm ci
npm run dev
```

The frontend serves at `http://localhost:3000`. Run the backend stack separately. Set `NEXT_PUBLIC_API_URL` before building if the API is not at `http://127.0.0.1:3001`.

```bash
npm run build
npm start
```

## Entry points

- [app/dashboard/page.tsx](app/dashboard/page.tsx): selected stock, watchlist state, and backend requests.
- [lib/api.ts](lib/api.ts): TypeScript API contracts and request helpers.
- [lib/stockData.ts](lib/stockData.ts): maps API responses into frontend view models.
- [components/views](components/views): overview, financial data, and analysis.
- [components/ChatBot.tsx](components/ChatBot.tsx): company-specific questions and citations.
- [lib/AuthContext.tsx](lib/AuthContext.tsx): local demo login; not production authentication.

## Public demo

The [vercel branch](https://github.com/akshaykalson/traider_max/tree/vercel) is a standalone static demo. It uses local sample data and preset answers rather than this branch's backend integration.

## Historical notes

The original frontend README is preserved in [docs/history/frontend-README.md](../docs/history/frontend-README.md).
