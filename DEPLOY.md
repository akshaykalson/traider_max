# Deploy the trAIder Max demo to Vercel

This branch is a standalone static Next.js app. It needs no backend, database, API keys, environment variables, Docker, or Ollama.

## Import this branch

1. In your Vercel account, choose **Add New → Project** and connect GitHub.
2. Import **akshaykalson/traider_max**. Vercel may initially build main without offering a branch selector; the first build can fail because main has a different layout. Once the project exists, follow step 4 to select vercel.
3. Use these settings:
   - Framework: **Next.js**
   - Root Directory: **./** (the root of the vercel branch, not frontend)
   - Node.js: **24.x**
   - Install command: **npm ci**
   - Build command: **npm run build**
   - Output directory: **framework default; turn OFF Override**. Do not enter out. Vercel needs the Next.js build manifests in .next even though Next.js exports static assets to out.
   - Environment variables: **none**
4. Open **Settings → Environments → Production → Branch Tracking**, enter **vercel**, and save. Then choose **Deployments → Create Deployment** and enter **vercel**. Do not redeploy the failed main deployment: that reuses its original source.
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

## Troubleshooting: NEXT_NO_ROUTES_MANIFEST

If the error refers to out/routes-manifest.json, open **Settings → Build and Deployment** and turn off **Output Directory → Override**, then save and create a deployment from the latest vercel commit. The repository no longer sets outputDirectory in vercel.json. Keep the Next.js framework preset and Root Directory ./; no app source or lockfile change is needed.

The Node.js 26.x versus 24.x warning is separate from this error. Set the project Node.js version to 24.x to match package.json.

Official explanation: https://github.com/vercel/vercel/blob/main/errors/now-next-routes-manifest.md
