# LearnLoop

An offline-first learning platform. Learners download short courses, read lessons and take quizzes without a connection, and keep their progress on the device. An optional AI study assistant works when online.

## Deploy to Vercel

1. Unzip and push this folder to a GitHub repository (or run `npx vercel` inside it).
2. In Vercel choose **Add New → Project** and import the repository. `vercel.json` already sets the framework, build command and output folder.
3. Before deploying, create a Gemini API key at [Google AI Studio](https://aistudio.google.com/apikey). In Vercel, open the project’s **Settings → Environment Variables**, add `GEMINI_API_KEY` with the key as its value, and select **Production**, **Preview**, and **Development** as needed. Save it and redeploy. Keep the key server-side: do not add a `VITE_` prefix or commit it to GitHub. `GEMINI_MODEL` is optional (default `gemini-flash-latest`); `GEMINI_FALLBACK_MODEL` is an optional backup (default `gemini-flash-lite-latest`) used when the primary model is temporarily unavailable or rate-limited.

Without a key everything else works and the assistant says it is not set up.

## Sign in and guest access

The public landing page has one entry action. Learners can use **Continue as guest** to open the dashboard with progress saved locally in that browser, or sign in with Google. Google sign-in uses a Vercel serverless endpoint to verify the Google credential and sets a short lived, HTTP-only session cookie. Course progress remains in local browser storage; the app does not currently sync learner data between devices.

To enable Google sign-in, create a Web OAuth client ID in Google Cloud Console and add the authorized JavaScript origin for your deployment (for example, `https://learn-loop-theta.vercel.app`). Set these Vercel environment variables for Production, Preview, and Development:

- `VITE_GOOGLE_CLIENT_ID` — the public Web OAuth client ID used by the sign-in button.
- `GOOGLE_CLIENT_ID` — the same client ID, used by the server to verify credentials.
- `AUTH_SECRET` — a private random string with at least 32 characters. Keep it server-side.

For local work, add the same values to `.env.local`. Google sign-in needs the serverless API routes available; guest access works without Google setup.

## Run on Windows

Double-click `start-windows.bat`, then use http://localhost:4173 in Chrome or Edge. Keep its window open while you use the app.

## Run locally

Requires Node 20.19 or newer.

```bash
npm install
npm run dev       # development, no service worker
npm test
npm run build
npm run preview   # production build with offline support (no /api/ai)
```

For the assistant in `npm run dev`, copy `.env.example` to `.env.local` and add your key after `GEMINI_API_KEY=`. This file is ignored by Git. Restart the dev server after changing it.

## Folder structure

```
api/              Vercel serverless function (ai.js) and its helpers (_lib/)
content/          Course source: lessons and quizzes
plugins/          Vite plugin and template that generate the service worker
public/           Manifest, icons, thumbnails (content/ is generated at build)
scripts/          build-content.mjs: content/ -> public/content/*.json
src/
  app/            Routes and catalogue context
  components/     layout, ui, course, lesson, assistant
  pages/          One file per screen
  services/       IndexedDB, downloads, progress, connection, AI client, preferences
  hooks/          React bindings for the services
  lib/            Pure logic: scoring, resume, search
  styles/         Design tokens and layout
tests/            Unit tests for content, scoring, search, resume and the API
```

## How offline works

- The service worker caches the app shell and the course catalogue, never lesson bodies.
- **Download course** fetches the course JSON and writes lessons and quizzes to IndexedDB in one transaction.
- Progress, quiz drafts, scores, bookmarks and saved AI answers are written to IndexedDB immediately.
- Connectivity uses `navigator.onLine` plus a request to the app's own server.

### Test it on the deployed URL

1. Open the site once while online and wait until Downloads shows "App available offline: Yes".
2. Download a course.
3. Turn off your network (or DevTools → Network → Offline).
4. Reload, read a lesson, take the quiz, reload again. Progress should remain.
5. Open a course you did not download: it should say it is unavailable offline.

## Status

| Requirement | Status |
|---|---|
| FR-01 to FR-09: catalogue, search, filters, lessons, download, progress, quiz, offline status, resume, simplify | Built. Tested on a local production build |
| FR-10 AI quiz and revision notes, saved for offline | Built. Tested with a stubbed model, not a real Gemini key |
| FR-11 Sync queue | Not built: there is no backend, so there is nothing to synchronise |
| FR-12 Bookmarks | Built and tested (lesson bookmarks) |
| Vercel deployment, phones and tablets (real devices) | Not yet tested |

## Content and attribution

All course text is original LearnLoop material, with a further-reading link per course. No Kaggle or third-party dataset is bundled. The text has not been reviewed by an external expert.

Libraries: React, React Router, Vite, idb, Lucide (ISC), Inter and JetBrains Mono (SIL OFL).

## Known limitations

- Data stays in one browser; clearing browser data removes it. There are no accounts or cloud sync.
- AI needs a connection and can be wrong. Each question is independent.
- The API rate limit is per server instance. Set a quota on your Gemini key, or add Vercel firewall rate limiting, before sharing widely.
- Success and warning colours are darker than the PRD suggestions, for text contrast.
