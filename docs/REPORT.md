# 🤖 IntellMeet — AI-Powered Enterprise Meeting & Collaboration Platform

**Production-Grade Full-Stack MERN Application with Real-Time Video, AI Meeting Intelligence & Team Collaboration**

> _Author:_ **[Your Name]** · @harsadash · 2026
> _Prepared for:_ Zidio Development — Web Development (MERN) Domain
> _Version:_ 2.0 — Industry Edition

> This Markdown is the **source for the submission PDF**. Export to PDF via your editor's
> “Print / Save as PDF”, or a Markdown-to-PDF tool, and add 5–10 screenshots where indicated.

---

## 1. Project Overview

### Vision & Objectives
Turn every meeting into an actionable, trackable event. IntellMeet unifies real-time video, AI
meeting intelligence, chat, task management, and analytics into one platform for modern
remote/hybrid teams.

### Target Users
Enterprise and startup teams running recurring standups, planning sessions, design reviews, and
retrospectives who need meetings to produce **outcomes**, not just discussion.

### Business Value
- **40–60% less meeting follow-up time** via AI summaries + automatic action items.
- **25–40% higher productivity** through real-time collaboration and task tracking.
- One tool replaces separate video, notes, task-tracking, and analytics tools.

### Non-Functional Goals
| Goal | Target |
|------|--------|
| Real-time latency | < 200 ms for chat / signaling / presence |
| Availability | 99.95% (stateless API scales horizontally) |
| Security | JWT + refresh rotation, RBAC, rate limiting, OWASP-aware |
| Scalability | Socket.io Redis adapter; P2P mesh offloads media from the server |

---

## 2. Key Features

| ID | Feature | Description | Acceptance Criteria |
|----|---------|-------------|---------------------|
| F01 | Authentication & Profiles | JWT + refresh, bcrypt, roles, demo login | Signup/login/refresh work; RBAC enforced; rate-limited |
| F02 | Real-Time Video Meetings | WebRTC mesh, screen share, recording, presence | Multi-party video; low latency; mic/cam controls |
| F03 | AI Meeting Intelligence | Live captions, summary, action items + assignees | Summary generated with no paid key (local fallback) |
| F04 | Real-Time Chat & Notes | In-meeting chat, typing, shared notes | Live sync across all participants |
| F05 | Post-Meeting Dashboard | History, transcript, summary, export | Searchable; export MD/JSON/PDF |
| F06 | Teams & Kanban | Live drag-drop board, action-item → task | Board syncs across clients in real time |
| F07 | Analytics & Insights | Meeting/task/action-item metrics | Charts + KPIs from live data |

---

## 3. Technology Stack

| Category | Technology | Rationale / Alternatives |
|----------|-----------|--------------------------|
| Frontend | React 19 + TypeScript + Vite | Fast HMR, code-splitting |
| UI | Tailwind CSS v4 + Radix (shadcn-style) | Accessible, themeable, minimal-corporate |
| State | TanStack Query + Zustand | Server-state cache + light client state |
| Backend | Node.js + Express + TypeScript | Lightweight, typed, scalable |
| Database | MongoDB + Mongoose 8 | Flexible schema; in-memory fallback |
| Real-Time | Socket.io + WebRTC | Signaling, chat, presence, live Kanban |
| AI | OpenAI (optional) + local summarizer | Quality with a no-cost fallback |
| Auth | JWT + bcrypt | Stateless, secure |
| Cache/Scale | Redis (optional) | Socket.io adapter |
| DevOps | Docker · GitHub Actions · Render/Vercel | Containerized, CI/CD, cloud deploy |

---

## 4. Architecture

_See `docs/architecture.md` for the full diagram and data flows._ In short: a stateless REST API and
a Socket.io real-time layer share one Express server. Video is peer-to-peer (WebRTC mesh) — the
server only relays signaling — while chat, presence, notes, and Kanban updates broadcast over
per-room channels. MongoDB persists data; Redis (optional) lets Socket.io scale across nodes.

> **[Insert architecture screenshot / Excalidraw diagram here]**

---

## 5. Detailed Execution Timeline

| Phase | Deliverables | Milestone |
|-------|--------------|-----------|
| **1 — Foundation** | Monorepo, tooling, Tailwind theme, Express + Mongo (memory fallback) | Both apps boot; health green |
| **2 — Auth (F01)** | User model, JWT+refresh, RBAC, rate-limit, auth UI, demo login | End-to-end auth verified |
| **3 — Meetings (F02/F04)** | Meeting CRUD, WebRTC signaling, chat/presence/notes, video room | Two clients meet + chat live |
| **4 — AI (F03/F05)** | AI service + local fallback, captions, summaries, history, export | Summary generated w/o paid key |
| **5 — Teams/Analytics (F06/F07)** | Teams, live Kanban, analytics endpoints + charts | Board syncs; charts render |
| **6 — Polish & Ops** | Code-splitting, tests, Docker, CI, deploy configs, docs | Green CI; deployable |

Each phase was verified with scripted end-to-end tests (auth, real-time sockets, AI, Kanban).

---

## 6. Technical Highlights

### Security (OWASP-aware)
- JWT **access + refresh-token rotation** (httpOnly cookie, `tokenVersion` invalidation)
- bcrypt hashing (cost 12); `password` never serialized
- **Role-based access** + per-resource membership checks
- **Rate limiting** on auth + general API; `helmet` headers; strict CORS; **zod** validation
- No committed secrets (`.env.example` only)

### Performance & Scalability
- **WebRTC mesh** keeps media off the server (P2P)
- **Route-level code-splitting** — main bundle ~68 KB gzip; heavy charts load on demand
- TanStack Query caching; Socket.io **Redis adapter** for horizontal scaling
- In-memory Mongo for instant local runs

### Challenges Solved
- **WebRTC glare** → newcomer-initiates-offers rule eliminates duplicate offers
- **Populated-ref membership bug** → normalized id comparison across ObjectId/populated docs
- **Tailwind v4 + Vitest/Vite type clash** → separated Vite and Vitest configs
- **AI without paid keys** → deterministic local summarizer with assignee detection

---

## 7. Deployment & Operations

- **Recommended:** Frontend → Vercel/Netlify, Backend → Render (WebSockets supported), DB → MongoDB Atlas.
- **One-click:** `render.yaml` Blueprint provisions API + static frontend.
- **Docker:** `docker compose up --build` runs the full stack locally.
- **CI/CD:** GitHub Actions installs, lints, tests, and builds on every push.
- **Health/metrics:** `/health` and Prometheus `/metrics` endpoints.

---

## 8. Visuals

> **[Insert 5–10 screenshots / GIFs:** landing page, dashboard, video room (2 participants),
> AI summary + action items, Kanban board mid-drag, analytics dashboard (light + dark).**]**

---

## 9. Personal Reflection

Building IntellMeet end-to-end reinforced how much of "real-time" is careful protocol design:
avoiding WebRTC glare, keeping a single source of truth (REST) while broadcasting derived updates
(sockets), and degrading gracefully (in-memory DB, local AI) so the product runs anywhere. The
biggest lesson was **verifiability** — every feature shipped behind a scripted end-to-end check,
which caught real bugs (the populated-ref membership issue) before they reached the UI.

**Future roadmap:** TURN/SFU for large calls, server-side Whisper transcription, recording storage
on S3/Cloudinary, Kubernetes + Helm, and Prometheus/Grafana dashboards.

---

_Built for Zidio Development — Web Development (MERN) Domain · 2026_
