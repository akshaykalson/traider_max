# trAIder: Frontend (Next.js)

This is the frontend component of the trAIder dashboard, focusing on visual excellence, smooth animations, and a unified analysis experience.

## ✨ Features (Perplexity UI Style)

- **Unified Overview**: Consolidates `Chart`, `Metrics`, and `AIBriefing` into a single, comprehensive view.
- **Glassmorphic Sidebar**: Animated, collapsible sidebar with support for custom logo branding.
- **Market Ticker**: Framer Motion powered live ticker strap at the top.
- **Interactive ChatBot**: Floating UI for conversational finance (Backend integration pending).
- **Pro Theme**: Advanced Dark/Light mode support using `next-themes`.

## 🛠 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Charts**: Recharts
- **State**: React Hooks (Internal)

## 📁 Key File Overview

- `components/views/Overview.tsx`: The primary dashboard container.
- `components/views/Financials.tsx`: Detailed quarterly reporting views.
- `components/ChatBot.tsx`: Persistent chat interface.
- `lib/mockData.ts`: Central source of truth for UI testing and structures.

## 🤝 Handover for Bhavani / AI Agent

The frontend is currently disconnected from the API. To integrate:
1. Replace `mockData.ts` usage with `axios` or `fetch` calls to the backend (Port 3001).
2. The `ChatBot.tsx` component needs a websocket or REST connection to the backend chat gateway.
3. Ensure the `StockProfile` type here stays in sync with the backend DTOs.

## 🚀 Running Locally

```bash
npm run dev
```
