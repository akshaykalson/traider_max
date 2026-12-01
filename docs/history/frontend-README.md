# trAIder: Frontend (Next.js)

This is the frontend component of the trAIder dashboard, focusing on visual excellence, smooth animations, and a unified analysis experience.

## 🤖 AI AGENT DIRECTIVE
> [!CAUTION]
> DO NOT delete existing information. Always APPEND new feature notes to maintain history.

## 🚀 Evolution History

### [Phase 1] Dashboard Core
- **Overview**: Consolidated Chart, Metrics, and AIBriefing.
- **Financials**: Detailed quarterly reporting views.
- **ChatBot**: Persistent interactive interface.

### [Phase 2] Cinematic Entry (LATEST)
- **Previously**: Root `/` was the Dashboard.
- **Now**: Root `/` is the **Cinematic Landing Page**.
  - **Video Background**: Sci-fi visuals (`public/landing_page_AI.mp4`).
  - **Tagline**: *"Meet trAIder intelligence, an entity that watches every ticker with every tick of the clock."*
  - **Dashboard Protection**: Moved to `/dashboard`. 
  - **Auth Logic**: Integrated `AuthContext` with mock demo credentials.

## 🛠 Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Auth**: React Context (Internal Mock)

## 📁 Key File Overview
- `app/page.tsx`: Landing Page Entry.
- `app/dashboard/page.tsx`: The primary dashboard (Protected).
- `lib/AuthContext.tsx`: Mock Auth Provider.
- `components/LandingHero.tsx`: Sci-fi video hero.
- `components/LoginForm.tsx`: Neural sync portal.

## 🤝 Handover for Bhavani / AI Agent
1. **API Integration**: Switch from `mockData.ts` to backend endpoints.
2. **Chat Connection**: Link `ChatBot.tsx` to the backend gateway.
3. **Session Management**: Update `AuthContext.tsx` when a real backend auth system is implemented.

## 🚀 Running Locally
```bash
npm run dev
```

### [Phase 3] Docker Runtime (LATEST)
- **Previously**: The frontend was run only through the host Node.js installation.
- **Now**: A multi-stage Docker image supports both a minimal standalone production runtime and containerized hot-reload development.
- **Production stack**: Run `docker compose up --build -d` from the repository root.
- **Development stack**: Run `docker compose -f compose.yaml -f compose.dev.yaml up --build` from the repository root.

### [Phase 4] FastAPI Integration (LATEST)
- **Previously**: Dashboard identity, prices, changes, and watchlist values came directly from `lib/mockData.ts`.
- **Now**: Those core fields are fetched from FastAPI through a typed client in `lib/api.ts`.
- **Briefings**: Opening the Analysis tab calls `GET /stock/{symbol}/briefing` and renders the Markdown response with loading, error, and retry states.
- **Temporary boundary**: Charts, news, detailed financial statements, ratios, and technical indicators remain saved frontend data until live providers are implemented.
