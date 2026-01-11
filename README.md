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
