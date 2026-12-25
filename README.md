<div align="center">

# 🏏 Krikbuzz Live

### Every ball. Every moment. One match centre.

A real-time cricket experience built for **India AI Open 2026 — Round 2**.

![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-API-222222?logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-Realtime-0284c7)
![Groq](https://img.shields.io/badge/Groq-AI-f55036)
![Render](https://img.shields.io/badge/Render-Deployment-625bf6?logo=render)

**[Live demo](https://krikbuzz-live-9wmv.onrender.com) · [API health](https://krikbuzz-live-9wmv.onrender.com/api/health) · [Source code](https://github.com/KiranKumar01-01/Krikbuzz-Live)**

</div>

## Product preview

Krikbuzz Live combines a stadium-inspired dark interface, a simulated India versus Australia T20 match, live scores, fan engagement and match intelligence in one workspace.

![Public match centre](docs/screenshots/landing-hero.webp.png)

*Public match centre with live score, wickets, overs and run rate.*

> Demo data: this is a simulated cricket experience, not an official live cricket data service. Screenshots were captured locally during development.

## At a glance

| Experience | What it provides |
|---|---|
| Live match centre | Scoreboard, wickets, overs, run rate and delivery events |
| Scorecard and analytics | Player statistics, boundaries, extras and innings progression |
| Fan predictions | Over-run buckets, locking and points-based leaderboard |
| Fan Zone | Authenticated chat, AI moderation and rate limiting |
| Ask the Match | Answers derived from recorded match facts |
| AI highlights | Innings summaries with deterministic fallback |
| Admin controls | Server-authorized simulator operations |

## Interface gallery

### 01 · Match dashboard

![Authenticated match dashboard](docs/screenshots/match-dashboard.webp)

*Authenticated match dashboard.*

### 02 · Live commentary and delivery feed

![Ball-by-ball commentary](docs/screenshots/live-commentary.webp)

*Ball-by-ball commentary.*

![Detailed delivery feed](docs/screenshots/live-delivery-feed.webp)

*Detailed delivery feed.*

### 03 · Scorecard

![Player scorecard](docs/screenshots/scorecard.webp)

*Player scorecard.*

### 04 · Fan predictions

![Fan predictions and locked-over state](docs/screenshots/fan-predictions.webp)

*Fan predictions and locked-over state.*

### 05 · Fan Zone

![Fan Zone conversation](docs/screenshots/fan-zone.webp)

*Fan Zone conversation.*

### 06 · Ask the Match

![Ask the Match AI](docs/screenshots/ask-match-ai.webp)

*Ask the Match AI.*

### 07 · AI highlights

![Innings highlights](docs/screenshots/ai-highlights.webp)

*Innings highlights.*

## Features

- Automatic demo delivery generation at a configured 2.6-second interval while the service is running.
- WebSocket event streaming, ordered sequence replay and reconnect support.
- JWT authentication, bcrypt password hashing and server-enforced fan/admin roles.
- Persistent PostgreSQL storage in production and SQLite for local development.
- Over predictions with server-side locking and leaderboard scoring.
- Fan chat with an in-process limit of five messages per ten seconds and fail-closed AI moderation.
- Optional Groq commentary and innings summaries with deterministic fallbacks; grounded Q&A uses match facts rather than invented statistics.
- Responsive interface, browser voice input where supported, and an installable PWA shell.

## Architecture

```mermaid
flowchart TD
    U[Browser / Fan / Admin] <-->|HTTPS REST| S[Node.js + Express on Render]
    U <-->|WebSocket events| W[WebSocket gateway]
    S --> A[JWT authentication and cricket rules]
    T[Demo simulator] --> A
    A --> D[(Neon PostgreSQL)]
    A --> W
    S --> G[Groq API]
    G --> S
```

The frontend, REST API, simulator and WebSocket gateway share a single Node.js service. PostgreSQL stores application state; local development can use SQLite instead. AI requests are separate from the immediate delivery broadcast path.

### Delivery lifecycle

```mermaid
flowchart LR
    A[Simulate delivery] --> B[Apply cricket rules]
    B --> C[Persist event and sequence]
    C --> D[Broadcast live event]
    C --> E[Optional AI commentary]
    E --> F[Commentary update]
```

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | Node.js 22+, Express |
| Realtime | ws WebSocket library |
| Database | PostgreSQL via pg; node:sqlite locally |
| Authentication | JWT, bcryptjs |
| AI | Groq OpenAI-compatible API |
| Hosting | Render + Neon (Singapore database region) |
| Testing | Node test runner, WebSocket consistency script |

## Repository structure

```text
Krikbuzz-Live/
├── public/                 # UI, styles, PWA assets
├── server/
│   ├── index.js            # API, auth, simulator and WebSocket
│   ├── cricket.js          # Cricket rules and match facts
│   ├── storage.js          # PostgreSQL / SQLite storage
│   └── ai.js               # Commentary, moderation and Q&A
├── tests/                  # Cricket and storage tests
├── scripts/load.js         # WebSocket consistency probe
├── docs/screenshots/       # Product gallery
├── .env.example
├── package.json
├── package-lock.json
├── ARCHITECTURE.md
├── TEST_STATUS.md
└── README.md
```

## Run locally · Windows PowerShell

Prerequisites: Git, npm and Node.js 22 or newer with `node:sqlite` support.

```powershell
git clone https://github.com/KiranKumar01-01/Krikbuzz-Live.git
cd Krikbuzz-Live
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(40).toString('hex'))"
notepad .env
```

Set the generated JWT secret and your private admin credentials in `.env`. Use a supported Groq model available to your account.

```dotenv
PORT=4000
NODE_ENV=development
JWT_SECRET=REPLACE_WITH_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
DATABASE_URL=
PGSSL=true
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=REPLACE_WITH_STRONG_PASSWORD
SIM_INTERVAL_MS=2600
GROQ_API_KEY=
GROQ_MODEL=qwen/qwen3.8-27b
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_TIMEOUT_MS=15000
```

An empty `DATABASE_URL` enables local SQLite. Configure a real Groq key to enable AI moderation. Never commit `.env`, keys or passwords.

```powershell
npm test
npm start
```

Open [http://localhost:4000](http://localhost:4000). Public signup creates a fan account. Admin credentials are provisioned server-side; existing admin passwords are not automatically reset on restart.

## API reference

Protected operations require a Bearer JWT. `:id` is the match identifier (`demo` for the simulator).

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/signup` | Register fan |
| POST | `/api/auth/login` | Authenticate |
| GET | `/api/matches` | List matches |
| GET | `/api/matches/:id` | Match snapshot |
| GET | `/api/matches/:id/balls?since=N` | Replay delivery events |
| GET / POST | `/api/matches/:id/predictions` | Read / submit predictions |
| GET | `/api/matches/:id/leaderboard` | Prediction rankings |
| GET / POST | `/api/matches/:id/chat` | Read / send chat |
| POST | `/api/matches/:id/ask` | Match question |
| GET | `/api/matches/:id/summaries` | Innings summaries |
| POST | `/api/matches/:id/simulate` | Admin simulator controls |
| WS | `/ws?matchId=demo&since=N` | Live event stream |

Example prediction body:

```json
{"innings":1,"over":0,"bucket":"6-10"}
```

## Prediction system

| Bucket | Over total |
|---|---|
| `0-5` | 0–5 runs |
| `6-10` | 6–10 runs |
| `11+` | 11 or more runs |

| Outcome | Points |
|---|---:|
| Exact bucket | 10 |
| Adjacent bucket | 3 |
| Otherwise | 0 |

Predictions are intended to lock when the target over starts. The server enforces one prediction per user per over. Concurrent locking and scoring still require acceptance testing.

## Cloud deployment

The application was successfully deployed to Render on 25 December 2026 with Neon PostgreSQL.

| Setting | Value |
|---|---|
| Branch | main |
| Build command | `npm ci` |
| Start command | `npm start` |
| Health path | `/api/health` |
| Port | 4000 |
| Database | Neon PostgreSQL, Singapore |

Set production environment variables in Render, including `DATABASE_URL`, `PGSSL=true`, `JWT_SECRET`, admin credentials and Groq configuration. Keep a single instance for the current simulator architecture.

**Live:** https://krikbuzz-live-9wmv.onrender.com

## Testing and release status

| Check | Evidence / status |
|---|---|
| Original package unit tests | 8/8 passed in package build environment |
| Original JavaScript syntax checks | Passed in package build environment |
| Render dependency install and build | Passed; 0 audit vulnerabilities reported |
| Production PostgreSQL startup | Passed; server reported `with pg` |
| Public deployment | Render reported service live |
| Local UI | Screenshots included above |
| Production auth, predictions, chat and Q&A | End-to-end acceptance testing pending |
| 50-client WebSocket latency | Not yet measured |
| Continuous availability through 31 January 2027 | Not guaranteed on free hosting |

To run the WebSocket consistency probe:

```powershell
$env:LOAD_URL = 'wss://krikbuzz-live-9wmv.onrender.com/ws?matchId=demo&since=0'
$env:LOAD_CLIENTS = '50'
npm run load
```

This probe compares received sequences; it does not establish a sub-second latency SLA. Test within one active demo cycle.

## Known limitations and future work

- Render Free may suspend the service during inactivity; an always-on deployment is needed to guarantee uninterrupted simulation.
- Groq rate limits can affect commentary and moderation availability. Chat fails closed when moderation is unavailable.
- Demo cycles reset delivery history while preserving the sequence counter; this is not a permanent archive of all matches.
- The current architecture is single-instance; distributed Redis fan-out and distributed rate limiting are not implemented.
- Full competition compliance requires measured load testing and production feature verification.

## Credits

**Project:** Krikbuzz Live · India AI Open 2026

**GitHub:** [KiranKumar01-01](https://github.com/KiranKumar01-01)

Developed with AI assistance. The public [reference project](https://github.com/Chandushre/KrikkBuzz_LIve) informed documentation presentation and challenge understanding; this implementation uses its own Node.js/Express service structure.

<div align="center">

**Built for cricket fans. Every ball matters. 🏏**

</div>
