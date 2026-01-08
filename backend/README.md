# trAIder: Backend (NestJS)

The analytical backbone of trAIder, built with NestJS for robust data aggregation and AI-driven insights.

## 🏗 Architecture

- **StockModule**: Manages all symbol-specific data and AI content.
- **StockService**: The primary logic hub for fetching profile data, news, and briefings.
- **StockController**: Exposes REST endpoints for the Next.js frontend.

## 📡 API Endpoints (Current)

- `GET /stock`: Fetch watchlist of all symbols.
- `GET /stock/:symbol`: Fetch detailed profile for a specific stock.
- `GET /stock/:symbol/briefing`: Fetch AI-generated summary (approx. 400 words).

## 🚀 Priority Roadmap for Bhavani

Bhavani, the frontend is ready and waiting for live data. Here are the next steps:

1. **Service Realization**: Update `StockService` to fetch from real APIs (Alpha Vantage, Polygon, etc.) instead of returning static `mockData`.
2. **AI Implementation**:
   - Integrate an LLM (OpenAI/Gemini) to process news and financial data.
   - The `/briefing` endpoint should generate context-aware summaries.
3. **Chat Integration**: 
   - Implement a gateway (WebSocket or REST) to receive user messages from the frontend ChatBot.
   - Provide "Finance Expert" persona responses.
4. **Data Sync**: Ensure the `StockProfile` class in `src/stock/stock.service.ts` remains the source of truth for data structures shared with the frontend.

## 🛠 Development

```bash
# Watch mode
npm run start:dev

# Port
Runs on http://localhost:3001
CORS is currently enabled for all origins for development ease.
```
