# Verification snapshot — 25 December 2026

## Passed in build environment

- `npm test`: **8/8 tests passed** (7 cricket logic tests and 1 SQLite persistence/replay test).
- `node --check` on all JavaScript files: **passed**.
- `node:sqlite` supported by installed Node v22.16.0 (experimental warning).

## Not verified here

- `npm install`: registry/network unavailable in the build environment.
- Full Express HTTP server startup, auth signup/login routes and WebSocket network integration.
- Browser UI and mobile breakpoints on real devices.
- PostgreSQL production connection and durable cloud storage.
- Groq moderation and commentary with a real API key.
- 50-client WebSocket test and under-one-second latency threshold.
- Any Railway deployment or Jan 31 uptime requirement.

This distinction is important for accurate engineering and competition claims. Run the laptop and live acceptance tests documented in README.md and DEPLOY_WINDOWS.md before submitting.
