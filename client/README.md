# IntellMeet — Client

React 19 + TypeScript + Vite frontend with Tailwind CSS v4, shadcn/ui-style components (Radix),
TanStack Query, Zustand, React Router v7, WebRTC, and Socket.io. Part of the
[IntellMeet monorepo](../README.md).

## Run

```bash
npm install            # from the repo root (workspaces)
npm run dev -w client   # Vite on :5173
npm run build -w client
npm test -w client
```

Configure the backend URL via `client/.env`:

```
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

## Layout

```
src/
├─ components/   ui/ (button, card, dialog, …) · layout/ (AppShell, Sidebar) · auth/
├─ features/     auth · meetings · post-meeting · teams · analytics · dashboard · marketing
├─ lib/          api (axios + refresh) · socket · query-client · utils(cn)
├─ store/        auth · ui · theme (Zustand)
├─ hooks/ types/ config.ts
```

## Notes

- **Theming:** CSS-variable design tokens with light/dark; toggle persists to `localStorage`.
- **Code-splitting:** authenticated pages are lazy-loaded per route.
- **Real-time:** `features/meetings/useCall.ts` manages the WebRTC mesh; panels share one socket.
