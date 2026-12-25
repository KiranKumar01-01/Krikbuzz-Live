# PowerShell — laptop → GitHub → live deployment

## First run

1. Install current supported Node.js (22+), Git and a code editor on Windows.
2. Extract the ZIP into `C:\flutter_projects\Krikbuzz-Live`.
3. Open PowerShell.

```powershell
cd C:\flutter_projects\Krikbuzz-Live
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(40).toString('hex'))"
notepad .env
npm install
npm test
npm start
```

Copy the printed random string to `.env` as `JWT_SECRET`. Also set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and (to activate AI chat) `GROQ_API_KEY`. Terminal must stay open while you test locally. Open `http://localhost:4000` in the browser. Use Ctrl+C to stop.

## New GitHub repo (submitters must use their own account)

GitHub.com → New repository → `Krikbuzz-Live` → **Public** → do not pre-create README/.gitignore. The repository must be created AFTER the challenge unlock time. From PowerShell:

```powershell
cd C:\flutter_projects\Krikbuzz-Live
git init
git branch -M main
git status --ignored
git add .
git commit -m "Build Krikbuzz Live realtime match centre"
git remote add origin https://github.com/YOUR-USERNAME/Krikbuzz-Live.git
git push -u origin main
```

Replace `YOUR-USERNAME` with the correct submission account. The supplied example GitHub account in the prompt may belong to someone else; use the eligible participant's own account. **Check `git status --ignored` and `git ls-files` to verify `.env` is not committed.** Later:

```powershell
git add .
git commit -m "Refine prediction tests and UI"
git push
```

## Railway public deployment

1. Visit `https://railway.com/` → New project → Deploy from GitHub repo → select the repository.
2. Add a PostgreSQL service to the same Railway project; use its connection variable reference for `DATABASE_URL` in app variables.
3. Add app variables `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `GROQ_API_KEY` and `PGSSL=false` (for Railway internal DB if appropriate). Do not include credentials in your public repo.
4. Ensure start command is `npm start`, install/build uses `npm install`, root is repository root, and application uses service `PORT` automatically.
5. Generate domain under service networking. Copy this public HTTPS URL to submission.
6. Check public `https://YOURDOMAIN/api/health` shows `{"status":"ok"}`.
7. In incognito, open domain, sign up, observe a delivery every ~2.6 sec while connected, test prediction and chat, log in as admin and test simulator, test page refresh and reconnect.
8. Run `npm run load` locally against live WebSocket using a PowerShell session: `$env:LOAD_URL='wss://YOURDOMAIN/ws?matchId=demo&since=0'; npm run load`. Review failures; reset env with `Remove-Item Env:LOAD_URL`.

**Hosting warning:** A sleeping or scaled-to-zero web service cannot guarantee a forever-live simulator, sub-second fanout or uninterrupted availability through 31 Jan 2027. Choose an always-on plan and monitor usage / deploy state. This deployment cannot be completed automatically from inside the ZIP without your Railway/GitHub authorizations.

## 3 lines for submission (edit to match what actually works)

Krikbuzz Live is a mobile-first live T20 match centre with a persistent ball feed, predictions, leaderboard and AI-powered fan chat.  
Built with Node.js, Express, WebSockets, PostgreSQL, JWT, and grounded match-data Q&A with optional Groq commentary/moderation.  
Next: Redis multi-instance fanout, a richer cricket rules engine and push notifications.

## Walkthrough questions

**Reconnect:** Server registers socket, buffers live events, replays SQL rows after `since` in ascending order, flushes buffered seq-unique events. Client deduplicates and can fetch missing balls.

**Hallucinations:** Match Q&A never asks an LLM to invent statistics; it computes answers from stored deliveries. Unsupported questions get a refusal. AI commentary receives only delivery fields.

**100,000 concurrent fans:** WebSocket memory and egress first, then single-node Redis/bandwidth/db bottlenecks. Use multiple gateways, Redis pub/sub and durable replay storage; add backpressure, autoscaling and simulator leadership.
