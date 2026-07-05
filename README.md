<div align="center">

# 🤖 IntellMeet

### AI-Powered Enterprise Meeting & Collaboration Platform

Real-Time Video Meetings · AI Summaries · Smart Action Items · Team Collaboration

**Production-grade full-stack MERN application** — React 19 · TypeScript · Node/Express · MongoDB · Socket.io · WebRTC

</div>

---

## Overview

Enterprises waste thousands of hours in unproductive meetings. **IntellMeet** turns every meeting
into an actionable, trackable event: real-time video with screen sharing, live chat and shared
notes, AI-generated summaries and action items, live-syncing Kanban boards, and a productivity
analytics dashboard — all in one place.

> _"Meetings are the biggest time killer in enterprises. IntellMeet transforms them into productive
> experiences — reducing meeting follow-up time by 40–60%."_

**Runs with zero paid keys and near-zero setup:** MongoDB falls back to an in-memory database if no
connection string is set, and AI summaries fall back to a built-in deterministic summarizer when no
OpenAI key is present.

---

## ✨ Features

| ID  | Feature | What it does |
|-----|---------|--------------|
| **F01** | **Authentication & Profiles** | JWT access + refresh tokens, bcrypt hashing, role-based access (admin/member), rate-limited auth, one-click demo login, profile editing |
| **F02** | **Real-Time Video Meetings** | WebRTC mesh video with Socket.io signaling, screen sharing, client-side recording, live presence, mic/camera controls |
| **F03** | **AI Meeting Intelligence** | Live captions (Web Speech API), automatic summary, key points, and action-item extraction with assignee detection (OpenAI-optional, local fallback) |
| **F04** | **Real-Time Chat & Collaboration** | In-meeting chat with typing indicators, collaborative shared notes synced live |
| **F05** | **Post-Meeting Dashboard** | Searchable meeting history, transcripts, summaries, action-item tracking, export to Markdown / JSON / PDF |
| **F06** | **Teams & Project Management** | Team workspaces, drag-and-drop Kanban boards with **live cross-client sync**, turn action items into tasks |
| **F07** | **Analytics & Insights** | Meeting frequency, average duration, action-item completion, tasks-by-status — charts + KPIs |

---

## 🧱 Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | **React 19 + TypeScript + Vite** | Fast HMR, code-splitting, type safety |
| UI | **Tailwind CSS v4 + shadcn/ui-style + Radix UI** | Accessible, themeable (light/dark), minimal-corporate design |
| State | **TanStack Query + Zustand** | Server-state caching + lightweight client state |
| Routing | **React Router v7** (lazy routes) | Code-split per feature |
| Backend | **Node.js + Express + TypeScript** | Lightweight, fast, typed |
| Database | **MongoDB + Mongoose 8** | Flexible schema; in-memory fallback for zero-setup dev |
| Real-Time | **Socket.io + WebRTC** | Low-latency signaling, chat, presence, live Kanban |
| AI | **OpenAI (optional) + local summarizer** | High-quality summaries with a no-cost fallback |
| Auth | **JWT + bcrypt** | Stateless, secure |
| Cache / Scale | **Redis (optional)** | Socket.io adapter for horizontal scaling |
| Observability | **pino logging + Prometheus `/metrics`** | Structured logs + metrics endpoint |
| Tooling | **ESLint · Prettier · Vitest · Docker · GitHub Actions** | Quality + CI/CD + containerized deploys |

---

## 🗺️ Architecture

```
                             ┌──────────────────────────────────────────┐
                             │                Browser (SPA)               │
                             │  React 19 · Vite · Tailwind · TanStack     │
                             │  Query · Zustand · WebRTC · socket.io-cli  │
                             └───────────────┬───────────────┬───────────┘
                          HTTPS (REST + JWT) │               │ WSS (Socket.io)
                                             ▼               ▼
                             ┌──────────────────────────────────────────┐
                             │        Express API (Node + TypeScript)     │
                             │  Auth · Meetings · AI · Teams · Analytics  │
                             │  helmet · cors · rate-limit · zod · pino   │
                             │                                            │
                             │  Socket.io namespaces:                     │
                             │   • signaling (WebRTC offer/answer/ICE)    │
                             │   • chat + presence + typing               │
                             │   • shared notes  • kanban live sync       │
                             └───────┬───────────────┬───────────┬────────┘
                                     ▼               ▼           ▼
                             ┌────────────┐   ┌───────────┐  ┌──────────────┐
                             │  MongoDB   │   │   Redis   │  │  OpenAI API  │
                             │ (Mongoose) │   │ (optional │  │  (optional — │
                             │  or memory │   │  adapter) │  │ local fallbck)│
                             └────────────┘   └───────────┘  └──────────────┘

  Peers exchange media directly (WebRTC mesh); the server only relays signaling.
```

See [`docs/architecture.md`](docs/architecture.md) for data-flow details.

---

## 📁 Project Structure

```
intellmeet/
├─ client/                 # React 19 + Vite frontend
│  └─ src/
│     ├─ components/        # ui/ (shadcn-style) · layout/ · auth/
│     ├─ features/         # auth · meetings · post-meeting · teams · analytics · dashboard
│     ├─ lib/              # api client · socket · utils        store/ · hooks/ · types/
├─ server/                 # Express + TypeScript backend
│  └─ src/
│     ├─ models/           # User · Meeting · Message · Note · Summary · Team · Task
│     ├─ routes/ controllers/ services/     middleware/  validators/
│     ├─ sockets/          # signaling · chat/presence/notes · kanban handlers
│     └─ seed/             # demo users, teams, tasks, past meetings + summaries
├─ docs/                   # architecture.md · REPORT.md (source for the PDF)
├─ docker-compose.yml  ·  render.yaml  ·  netlify.toml  ·  .github/workflows/ci.yml
```

---

## 🚀 Quick Start

**Prerequisites:** Node.js ≥ 20 (tested on 22), npm ≥ 10. MongoDB is **optional** (in-memory fallback).

```bash
# 1. Install all workspaces
npm install

# 2. (Optional) configure env — copy the example, all defaults work out of the box
cp .env.example server/.env
cp .env.example client/.env    # only VITE_* vars are read by the client

# 3. (Optional) seed rich demo data (needs a real MONGO_URI to persist)
npm run seed

# 4. Run both apps (server :5000, client :5173)
npm run dev
```

Open **http://localhost:5173** and click **“Continue with demo account”**.

### 🔑 Demo account

```
Email:    demo@intellmeet.app
Password: demo1234
```

Or just press **“Continue with demo account”** on the login page — no signup required.

> 💡 **Try real-time features:** open the app in two browser windows (or an incognito window),
> join the same meeting code, and you'll see live video, chat, presence, and shared notes. Drag a
> Kanban card in one window and watch it move in the other.

---

## ⚙️ Environment Variables

Everything has a safe default; nothing is required to run locally.

| Variable | Scope | Default | Purpose |
|----------|-------|---------|---------|
| `PORT` | server | `5000` | API port |
| `MONGO_URI` | server | _(empty → in-memory)_ | MongoDB connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | server | dev values | Token signing secrets |
| `CORS_ORIGIN` | server | `http://localhost:5173` | Allowed frontend origin(s), comma-separated |
| `OPENAI_API_KEY` | server | _(empty → local AI)_ | Enables OpenAI summaries |
| `REDIS_URL` | server | _(empty)_ | Enables Socket.io Redis adapter |
| `VITE_API_URL` / `VITE_SOCKET_URL` | client | `http://localhost:5000` | Backend URL |

---

## 📜 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run server + client together |
| `npm run build` | Type-check & build both |
| `npm test` | Run all tests (Vitest) |
| `npm run lint` | Lint both workspaces |
| `npm run seed` | Seed demo data |

---

## 🧪 Testing

```bash
npm test
```

- **Server:** auth routes end-to-end (supertest + in-memory Mongo), AI local-summarizer unit tests.
- **Client:** utility functions + component render (Vitest + React Testing Library).

---

## ☁️ Deployment

The backend uses **persistent WebSockets**, so it needs a host that supports long-running Node
processes — **not** Vercel/Netlify serverless functions.

### Option A — Single service on Render _(recommended: one URL, no CORS)_
The Node server also serves the built React app, so cookies are first-party and there's no
cross-origin wiring. Push to GitHub → Render → **New → Blueprint** → pick this repo
([`render.yaml`](render.yaml)) → set **`MONGO_URI`** (MongoDB Atlas free tier). Done — one URL.

- Build: `npm ci && npm run build` · Start: `npm run start -w server` · Health: `/health`
- No `CORS_ORIGIN` / `VITE_API_URL` needed — the frontend is same-origin.

### Option B — Frontend on Vercel/Netlify + Backend on Render _(two services)_
1. **Backend → Render** web service: build `npm ci && npm run build -w server`, start
   `npm run start -w server`; set `MONGO_URI` and `CORS_ORIGIN` = your frontend URL.
2. **Frontend → Vercel** (Root Directory = `client`) with `VITE_API_URL` / `VITE_SOCKET_URL` = the
   Render backend URL. `client/vercel.json` / `netlify.toml` handle SPA routing.

### Option C — Docker (local or any container host)
```bash
docker compose up --build      # web → http://localhost:8080
```
Brings up MongoDB, Redis, the API, and the nginx-served frontend.

> ⚠️ Free backend tiers sleep when idle; the first request after idling cold-starts (~30–60s), then
> it's fast. A tiny keep-alive ping or a paid tier removes this.

---

## 🔒 Security & Privacy

- JWT access + **refresh-token rotation** (httpOnly cookie), bcrypt password hashing
- **Role-based access control** (admin/member) and per-resource membership checks
- **Rate limiting** on auth endpoints (brute-force mitigation) + general API limiter
- `helmet` security headers, strict CORS with credentials, **zod** input validation
- No secrets in the repo — only `.env.example`; peers exchange media P2P (WebRTC)

---

## 🧭 Roadmap

- TURN server for strict-NAT WebRTC traversal · SFU for large meetings
- Real Whisper server-side transcription · Cloudinary/S3 recording storage
- Kubernetes + Helm charts · Prometheus + Grafana dashboards · Sentry error tracking

---

<div align="center">

Built for **Zidio Development** — Web Development (MERN) Domain · 2026

</div>
