# Krikbuzz Live — India AI Open Round 2

A mobile-first real-time cricket match centre using Node.js, Express, native WebSockets, PostgreSQL (or local Node SQLite), JWT authentication and optional Groq-powered AI commentary/chat moderation. All required API paths are exposed at the same origin as the UI.

**Status:** Source-code submission candidate. Local pure-logic tests can be run with `npm test`. A deployed application, database integration and 50-client latency result must be checked before submission; do not describe unrun checks as passed.

## Windows PowerShell setup (Node 22+)

```powershell
cd C:\flutter_projects
Expand-Archive -Path "$HOME\Downloads\Krikbuzz-Live.zip" -DestinationPath "." -Force
cd .\Krikbuzz-Live
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(40).toString('hex'))"
notepad .env
npm install
npm test
npm start
```

In `.env`, set `JWT_SECRET` to the generated random string (do not paste it into chat), `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD`. `DATABASE_URL` is optional locally: no URL means local `data/krikbuzz.sqlite`, using built-in `node:sqlite` in Node 22+. For cloud hosting, use **PostgreSQL** (`DATABASE_URL`) rather than the ephemeral SQLite database. Open `http://localhost:4000` in Chrome. Signup creates the `fan` role only. To test admin actions, sign in using the admin credentials set in `.env` **before first server start**. Existing admin passwords are not automatically reset on every restart.

## AI setup

Obtain your own API key through the relevant provider account. Set `GROQ_API_KEY` for LLM commentary and mandatory AI moderation. Default model and endpoint are shown in `.env.example`. Without a key, balls still get **deterministic** short commentary and grounded Q&A is still available; chat **fails closed with HTTP 422** rather than pretending an AI moderation check ran. An unreachable AI provider likewise fails closed for chat. Do not expose secrets through the UI or Git.

## Contract

| Requirement | Path / feature |
|---|---|
| Health | `GET /api/health` returns `{ "status": "ok" }` |
| JWT signup/login | `POST /api/auth/signup`, `POST /api/auth/login` |
| Match overview | `GET /api/matches` |
| Replay | `GET /api/matches/demo/balls?since=11` |
| Live | `GET /ws?matchId=demo&since=11` (WebSocket upgrade) |
| Predict | `POST /api/matches/demo/predictions` with `{ "innings": 1, "over": 0, "bucket": "6-10" }` |
| Leaderboard | `GET /api/matches/demo/leaderboard` |
| Chat | `POST /api/matches/demo/chat` with `{ "text": "Amazing shot!" }` |
| Ask | `POST /api/matches/demo/ask` with `{ "question": "Who is top scorer?" }` |
| Simulator controls | `POST /api/matches/demo/simulate` with `{ "action": "wicket" }`, admin only |

Demo sends a ball every 2.6 seconds while running (except during slow database/CPU conditions). Delivery messages are `{ "type": "ball", "seq": 1, "matchId": "demo", "ball": {...} }`. Snapshot replay selects `seq > since` in ascending order. The server buffers live broadcasts while replaying, deduplicating by seq.

**Important limitation:** The demo resets balls when the second innings finishes to loop indefinitely, while preserving the next sequence counter in the `state` table. It is not a durable archive of all historical match cycles; for a production implementation use distinct match-cycle IDs and keep historic deliveries. `GET /api/matches/demo/balls?since=...` returns the currently active demo cycle. Load-test against the active cycle rather than across a reset.

## Local smoke test

1. Start `npm start`; check `http://localhost:4000/api/health`.
2. Register from the UI and log in. Use the prediction buttons **before the first ball of a new over**.
3. Open the site in two browsers, observe identical live scores and message feed. Disconnect one browser's internet and reconnect; ensure `seq` catches up.
4. Send chat with Groq configured. Flood 6 messages in under 10 seconds; the sixth should receive HTTP 429.
5. Test an abusive message and verify HTTP 422.
6. Log in as admin and test pause/resume, six, wicket and speed controls.
7. Run `npm run load` with server running; verify it reports no sequence gaps. Use browser devtools or a more rigorous probe to measure sub-second fan-out. The current load script checks event consistency, not a complete p99 latency SLA.
8. Stop and restart; users and ball history should survive locally.

## Deploy on Railway (recommended setup for this package)

1. Create a **new, public GitHub repository after 21 Dec 2026 00:00 IST**. Do not reuse or fork the supplied reference as the submission unless contest rules explicitly permit it.
2. Push this project (see `DEPLOY_WINDOWS.md`).
3. On [Railway](https://railway.com/), create a new project → Deploy from GitHub repo; add a PostgreSQL database from Railway's database templates.
4. Set the app `DATABASE_URL` to the **Postgres service variable reference** provided by Railway (not a localhost URL). Set `PGSSL=false` for Railway internal PostgreSQL if Railway's internal certificate/config requires it. Configure `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `GROQ_API_KEY`, and optionally `GROQ_MODEL`.
5. Build command `npm install`, start command `npm start`. Generate a public domain. The app binds to Railway's `PORT` automatically. Test the public `/api/health` and public WebSocket; ensure database data survives a redeploy.
6. Choose an **always-on service** and check plan limits / credits to ensure it will operate through **31 Jan 2027**; a free/sleeping tier may fail the competition's continuous 3-second demo and 50-client test. Hosting can incur fees. Verify plan details in Railway's current dashboard.
7. Verify a clean incognito session, signup, admin login, prediction, realtime and AI. Use `LOAD_URL=wss://YOURDOMAIN/ws?matchId=demo&since=0` plus `npm run load` to smoke-test connectivity. Run a separate measured 50-client latency test before claiming the 1-second SLA.

Do **not** deploy a long-running WebSocket server to a static Vercel-only deployment. Keep Node API, WebSocket and simulator together on a process host.

## Feature checklist

- M1: Server-enforced fan/admin JWT, bcrypt password hashing.
- M2: Persisted monotonic sequence, score, wicket/extra/legal-ball rules, batting and bowling statistics (simplified simulation).
- M3: Native WebSocket fanout, ordered `since` replay and late-event buffer; ping/pong heartbeat.
- M4: One-per-over prediction unique index, server-side lock after first ball, bucket scoring and ranked leaderboard.
- M5: Persistent fan chat, in-process 5/10s rate limit and Groq moderation with fail-closed 422.
- M6: Nonblocking AI commentary where configured and deterministic grounded Q&A. AI provider may fall back to deterministic commentary if unavailable.
- M7: Mobile-first UI, text labels, keyboard controls, empty/error/loading states.
- G2: End-of-innings highlights, optional Groq generation.
- Bonus: Installable PWA shell, last cached scorecard, browser voice input where supported, and client-side wicket notifications while the page is open. Not server-side push notifications.
- G1 **NOT IMPLEMENTED**: Redis multi-instance hub. This is a **single instance** architecture.

## AI assistance transparency

The project code was generated with AI assistance. Review, run, test, modify and be prepared to explain all code before representing the work as your own. Do not copy or claim authorship of another contestant's repository. Add your personal AI tool usage record, and keep accurate acceptance testing results.

## Test log / acceptance record

`node --test tests/cricket.test.js`: inspect the output on your laptop. Full DB/WebSocket/hosting tests should be logged only after running. Add test dates and actual observations here before submitting.

## Reference

Public repository `Chandushre/KrikkBuzz_LIve` was consulted for its documented architecture/status and the challenge contract, **not copied wholesale**. This repository uses its own simplified service structure and UI.
