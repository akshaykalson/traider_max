# trAIder: AI-Powered Stock Analysis Dashboard

trAIder is a high-performance, aesthetically-driven stock analysis platform built with Next.js and NestJS. It features a "Perplexity Finance" style integrated workspace with unified market views and a persistent AI chat assistant.

## 🏗 Project Structure

- **`/frontend`**: Next.js application (App Router). Focuses on UI/UX, animations (`framer-motion`), and glassmorphic design.
- **`/backend`**: NestJS application. Responsible for data aggregation, financial analysis logic, and AI briefing generation.

## 🚀 Current State

- **Frontend**: Overhauled to a Perplexity-style unified layout. 
  - Integrated charts, AI summaries, and sentiment metrics in the `Overview` tab.
  - Detailed quarterly financials (P/L, Balance Sheet) in the `Financials` tab.
  - Persistent ChatBot UI (demo mode) available on all pages.
  - Currently using `mockData.ts` for rapid UI development.
- **Backend**: Basic NestJS structure with mock services.
  - CRUD endpoints for stocks and briefings are defined but use static data.
  - CORS and ports (3001) are configured for local development.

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
- Ensure backend responses match the existing `StockProfile` class in `backend/src/stock/stock.service.ts`.

## ⚙️ Development

```bash
# Start Backend
cd backend && npm run start:dev

# Start Frontend
cd frontend && npm run dev
```
