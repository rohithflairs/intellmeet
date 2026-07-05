# IntellMeet — Server

Express + TypeScript API with MongoDB (Mongoose), Socket.io real-time, JWT auth, and an
OpenAI-optional AI summarizer. Part of the [IntellMeet monorepo](../README.md).

## Run

```bash
npm install          # from the repo root (workspaces)
npm run dev -w server # tsx watch on :5000  (in-memory Mongo if MONGO_URI unset)
npm run seed -w server
npm test -w server
```

## Layout

```
src/
├─ config/       env (zod) · db (mongo + memory fallback) · logger · metrics
├─ models/       User Meeting Message Note Summary Team Task
├─ routes/       auth · meeting · team · analytics
├─ controllers/  request handlers
├─ services/     auth · meeting · team · ai (OpenAI | local)
├─ middleware/   auth(JWT) · requireRole · validate(zod) · rateLimit · error
├─ sockets/      socketAuth → meeting.handlers · kanban.handlers
└─ seed/         demo users, teams, tasks, past meetings + summaries
```

## Key endpoints

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register` `/login` `/demo` `/refresh` `/logout` | Auth |
| GET/PATCH | `/api/auth/me` | Profile |
| CRUD | `/api/meetings` (+ `/:id/join` `/:id/end` `/:id/summary`) | Meetings + AI |
| CRUD | `/api/teams` (+ `/:id/tasks`, `/tasks/:taskId`) | Teams & tasks |
| GET | `/api/analytics/overview` | Dashboard metrics |
| GET | `/health` · `/metrics` | Ops |

Real-time events: `meeting:*`, `webrtc:signal`, `chat:*`, `note:update`, `kanban:*`.
