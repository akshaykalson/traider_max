# Deploy the trAIder Max demo to Vercel

This branch is a standalone static Next.js app. It needs no backend, database, API keys, environment variables, Docker, or Ollama.

## Import this branch

1. In your Vercel account, choose **Add New → Project** and connect GitHub.
2. Import **akshaykalson/traider_max**, selecting the **vercel** branch. If the import screen accepts a Git URL, use:
   https://github.com/akshaykalson/traider_max/tree/vercel
3. Use these settings:
   - Framework: **Next.js**
   - Root Directory: **./** (the root of the vercel branch, not frontend)
   - Node.js: **24.x**
   - Install command: **npm ci**
   - Build command: **npm run build**
   - Output directory: **out**
   - Environment variables: **none**
4. Set the project's **Production Branch** to **vercel**. Vercel may initially choose main; check this before relying on automatic production deployments. If needed, change it in project settings and deploy the vercel branch.
5. Share the production project's **.vercel.app** address. Ensure **Deployment Protection / Vercel Authentication** is disabled for that public deployment so visitors do not need a Vercel account.

The included vercel.json supplies the build settings. No paid backend services are used. Vercel Hobby is intended for personal, noncommercial projects and has usage limits.

## Demo behavior

- Both / and /dashboard/ open the dashboard immediately, without login.
- Each page starts with AAPL and MSFT. Add TSLA using the watchlist search.
- Removing, adding, or chatting affects only that browser page.
- Reloading or pressing **Reset demo** restores the default watchlist and clears chat.
- Eos answers are explicitly labeled preset demo responses; there is no live LLM.
- Prices, financials, charts, ratios, and reports are illustrative sample data from the original app, not current market data.
- Theme preference may persist in the browser; investment/workspace state does not.
- Opening the app in another tab starts a separate workspace.
- Arbitrary ticker ingestion, current news, SEC file downloads, and free-form AI chat remain in the full app on main.

## Local development and verification

Use Node.js 24:

    npm ci
    npm test
    npm run build
    npm run dev

To preview the exported build with Python:

    python -m http.server 4173 --bind 127.0.0.1 --directory out

Then open http://127.0.0.1:4173/.

## Branch layout

The local folder **trAIder Vercel demo** is a separate Git worktree on branch **vercel**. Its contents appear at the repository root on GitHub's vercel branch. The demo was copied from the current local frontend. The original parent checkout and main branch are separate: creating this demo does not change or commit files in the parent checkout, and it does not update main.

Do not merge this deployment-only branch into main: it intentionally replaces the full-stack repository layout with a standalone demo. Future demo edits and pushes should be made from this folder.

References:
- https://vercel.com/docs/git
- https://vercel.com/docs/deployment-protection
- https://vercel.com/docs/plans/hobby
