# IntellMeet — Architecture

## System overview

IntellMeet is a MERN monorepo with a clear split between a **stateless REST API** (authoritative
persistence) and a **stateful real-time layer** (Socket.io) that share the same Express/HTTP server.

```
┌──────────────────────────── Client (React SPA) ────────────────────────────┐
│  Router (lazy) → Feature modules → TanStack Query (server state)            │
│                                   → Zustand (auth/ui/theme)                  │
│  lib/api.ts  (axios + JWT interceptor + refresh-on-401)                      │
│  lib/socket.ts (socket.io-client, JWT handshake)                            │
│  useCall.ts  (WebRTC mesh: RTCPeerConnection per peer)                      │
└───────────────┬───────────────────────────────────────┬─────────────────────┘
        REST/JWT│                                        │Socket.io (WSS)
                ▼                                        ▼
┌──────────────────────────── Server (Express + TS) ─────────────────────────┐
│  app.ts     helmet · cors · cookie-parser · pino-http · /metrics · /health  │
│  routes/    /api/auth  /api/meetings  /api/teams  /api/analytics            │
│  middleware auth(JWT) · requireRole · validate(zod) · rateLimit · error     │
│  sockets/   socketAuth → meeting.handlers + kanban.handlers                 │
│  services/  auth · meeting · team · ai (OpenAI | local)                     │
│  models/    User Meeting Message Note Summary Team Task (Mongoose)          │
└───────────────┬───────────────────────────┬───────────────┬─────────────────┘
                ▼                            ▼               ▼
           MongoDB / memory            Redis (opt.)     OpenAI (opt.)
```

## Request lifecycle (REST)

1. `axios` attaches the in-memory **access token** (`Authorization: Bearer`).
2. `requireAuth` verifies the JWT and populates `req.user`.
3. `validate(zodSchema)` parses/normalizes `req.body`.
4. Controller → service → Mongoose model. Errors thrown as `ApiError` are normalized by the central
   error middleware into `{ message, errors? }`.
5. On `401`, the client interceptor calls `/auth/refresh` (httpOnly refresh cookie) **once**, updates
   the token, and replays the request.

## Authentication

- **Access token** (short-lived, ~15m) in memory; **refresh token** (7d) in an httpOnly cookie.
- Refresh tokens carry a `tokenVersion`; logout increments it, invalidating outstanding refreshes.
- Passwords hashed with bcrypt (cost 12); `password` field is `select: false` and stripped from JSON.

## Real-time: WebRTC mesh + signaling

Video is **peer-to-peer** (mesh). The server never sees media — it only relays signaling:

```
  New peer B joins ──▶ server sends B the list of existing peers [A]
  B (initiator) ──creates offer──▶ server relays ──▶ A
  A ──creates answer──▶ server relays ──▶ B
  both ──ICE candidates──▶ relayed ──▶ direct P2P media flows
```

The newcomer always initiates offers to existing peers, which avoids offer **glare**. Media state
(mic/cam), chat messages, typing indicators, and shared notes are broadcast to a per-meeting room
(`meeting:{id}`). Notes are broadcast live and persisted debounced.

## Real-time: live Kanban

Task mutations go through REST (authoritative), then the controller broadcasts
`kanban:task-updated` / `kanban:task-deleted` to the team room (`team:{id}`). Clients viewing the
board join that room (`kanban:join`) and invalidate their TanStack Query cache on broadcast — so
every viewer's board stays in sync.

## AI meeting intelligence

`services/ai.ts` exposes `generateIntelligence(text, participantNames)`:

- **OpenAI path** (when `OPENAI_API_KEY` set): a JSON-mode chat completion returns
  `{ summary, keyPoints, actionItems[] }`.
- **Local fallback** (default): extractive summarization (word-frequency sentence scoring), key-point
  selection, and rule-based action-item extraction with assignee detection (`@mention`, participant
  name match, or "Name will…" heuristic).

Source text = captured live-caption transcript, **augmented** with chat + shared notes so a summary
is always possible even without speech input.

## Scaling & observability

- **Horizontal scaling:** set `REDIS_URL` to enable the Socket.io Redis adapter so rooms span nodes.
- **Zero-setup dev:** no `MONGO_URI` ⇒ `mongodb-memory-server` boots an ephemeral database.
- **Observability:** structured `pino` logs, `/health` (platform checks), `/metrics` (Prometheus via
  `prom-client`).

## Data model (essentials)

| Model | Key fields |
|-------|-----------|
| `User` | name, email (unique), password (hashed), role, tokenVersion |
| `Meeting` | title, code (unique), host, status, participants[], durationSec, hasSummary |
| `Message` / `Note` | per-meeting chat messages / one shared-notes doc |
| `Summary` | meeting, transcript, summary, keyPoints[], actionItems[{text,assignee,done}], provider |
| `Team` / `Task` | team owner+members; task status/assignee/order/sourceMeeting |
