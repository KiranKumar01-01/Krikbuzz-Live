# Krikbuzz Live architecture

```text
                    Browser (mobile-first HTML/CSS/JS)
                              | HTTPS / WSS
            ┌─────────────────┴─────────────────────┐
            |        Node.js single process         |
            |  Express REST API + WebSocket /ws     |
            |  bcrypt + JWT + role enforcement       |
            |  fanout, reconnect/replay gate         |
            |  simulator 2.6-sec timer               |
            └─────────────────┬─────────────────────┘
                    ┌─────────┴─────────────┐
              PostgreSQL             Groq chat API
             (SQLite dev)            commentary/moderation
                    |                      |
            balls, users, chat       failure-safe fallback
            predictions, state
```

## SQL data model

`users(id PK, email UNIQUE, name, password_hash, role, created_at)`
`balls(match_id, seq, innings, over_no, ball_no, legal, bat_runs, extra_runs, total_runs, extra_type, wicket, batter, bowler, batting_team, bowling_team, commentary, created_at; PK(match_id,seq))`
`predictions(id PK, user_id, match_id, innings, over_no, bucket, points, created_at; UNIQUE(user_id,match_id,innings,over_no))`
`chats(id PK, user_id, match_id, text, created_at)`
`summaries(innings PK,text,created_at)`
`state(key PK,value)` used to retain monotonic `seq` across demo cycles.

## Replay correctness

1. Client stores highest seen `seq` and sends `/ws?matchId=demo&since=seq`.
2. Server registers socket **first** and places live events into a replay buffer.
3. Server queries delivery log `seq > since ORDER BY seq`, sending in order.
4. Server drains buffered events, dropping duplicate sequence numbers.
5. Client deduplicates by `seq`; on a detected gap, it runs `GET /balls?since=`.

Data replay is durable only for the currently active demo match cycle; the active-cycle reset deliberately clears historic deliveries. For an always-growing event log, archive cycles rather than delete historic records.

## Security/trade-offs

- JWT validation uses HS256 and server-side role lookup for every protected request. Passwords use bcrypt. Signup **cannot** request admin role. Admin provisioned only through server environment at first boot.
- Moderation uses a real configured LLM. On provider outage or missing key, chat rejects with `422` rather than bypass moderation. Rate limiting is per-process; a scaled version needs Redis atomic counters.
- AI commentary is asynchronous **after persistence + fanout**, with a deterministic source-backed fallback. Grounded Q&A uses facts computed directly from the ball log, never an unrestricted generative answer.
- Database writes for simulation are serialized via one in-process simulator flag. This is **not** safe for multiple independent simulator instances. PostgreSQL row locks and leader election should be added for multi-instance deployments.
- CORS is not needed: frontend, API and WebSocket are same-origin. TLS handled by deployment provider. Configure strong secrets and provider outbound restrictions.
- A large crowd needs Redis pub/sub, dedicated fanout workers, backpressure monitoring, sticky routing or shared replay, pooled database connections, message compression, and a simulator-leader lock. At 100,000 fans, fanout socket buffers and egress are likely first bottlenecks.
- Known cricket-model simplifications: ball simulator selects illustrative batters and bowlers; no full strike rotation, bowling restrictions, partnerships or DLS. It is a demo, not a professional scoring engine.
