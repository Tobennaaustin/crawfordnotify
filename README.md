# CrawfordNotify

A centralized, verified, real-time school notification platform for Crawford University. Official senders (administration, management, departments, lecturers, course reps, SRC) publish announcements; students receive them instantly in a clean, trustworthy feed they can react to, search, and bookmark.

This is a TypeScript monorepo with three workspaces:

```
crawfordnotify/
├── shared/   # Types, enums, and the RBAC map — the single source of truth
├── server/   # Express + MongoDB + Socket.io REST & realtime API
└── client/   # React + Vite + Tailwind single-page app
```

## Highlights

- **Verified broadcast model** — students read, react, and bookmark; only verified sender roles can publish. Authorization is permission-based (see `shared/src/enums.ts`), not hardcoded role checks.
- **Audience targeting** — announcements target everyone, all students, specific departments, or specific roles, resolved through one audience engine.
- **Real-time everywhere** — new announcements, reaction counts, and view counts stream over Socket.io into the feed with no refresh.
- **Multi-channel delivery** — an in-app feed plus a pluggable push (FCM) and email (NodeMailer) strategy. Without credentials these log to the console so the app runs out of the box.
- **Responsive by design** — a sticky sidebar on desktop, a native-feel bottom tab bar on mobile (safe-area aware), with light and dark themes.
- **End-to-end type safety** — the client and server import the same types from `@crawfordnotify/shared`.

## Tech stack

React 18, Vite, TypeScript, Tailwind CSS, Zustand, TanStack Query, React Router, Axios, socket.io-client · Node, Express, Mongoose (MongoDB), Socket.io, Zod, JWT, bcrypt, NodeMailer.

## Prerequisites

- Node.js 18+
- A running MongoDB instance (local `mongodb://127.0.0.1:27017` is fine)

## Getting started

```bash
# 1. Install all workspaces from the repo root
npm install

# 2. Configure the server environment
cp server/.env.example server/.env
# edit server/.env if your MongoDB URI or secrets differ

# 3. Seed the database with demo departments, users, and announcements
npm run seed

# 4. Run the backend and frontend together (builds shared first)
npm run dev
```

- API: http://localhost:4000
- App: http://localhost:5173 (the Vite dev server proxies `/api` and the socket to the backend)

### Demo accounts

All seeded accounts use the password **`Password123!`**

| Role         | Email                     |
|--------------|---------------------------|
| Administrator| admin@crawford.edu        |
| Management   | management@crawford.edu   |
| Lecturer     | lecturer@crawford.edu     |
| Course Rep   | courserep@crawford.edu    |
| Student      | student@crawford.edu      |

Sign in as a sender (e.g. lecturer) to publish from the **Compose** tab, then watch it arrive live in a student session.

## Useful scripts (run from the repo root)

| Command | Description |
|---------|-------------|
| `npm run dev` | Run shared (watch), server, and client together |
| `npm run dev:server` | Run only the backend |
| `npm run dev:client` | Run only the frontend |
| `npm run seed` | Reset and seed the database |
| `npm run build` | Type-check and build all three workspaces |

## Testing

The backend ships with a Vitest suite covering the security-critical and core logic — the RBAC permission map, audience-to-room routing, pagination, password hashing, JWT round-trips, and the announcement mapper.

```bash
npm run test -w @crawfordnotify/server      # run once
npm run test:watch -w @crawfordnotify/server # watch mode
```

## Architecture in brief

Each backend feature is layered `routes → controller → service → repository → model`. The publish lifecycle is: authorize → validate → persist → resolve audience → materialize recipients + notifications → emit realtime → dispatch push/email (non-blocking) → respond. Scheduled announcements are promoted by an interval worker. See `server/src/modules/announcements/announcement.service.ts` for the core flow.

## What's fully implemented vs. extension points

**Fully implemented:** authentication & JWT refresh, the permission system, all nine collections with their indexes, announcement publishing with audience fan-out, reactions, bookmarks, in-app notifications, realtime feed/reaction/view updates, search, scheduling, sender analytics, and the complete responsive UI.

**Console-stubbed (swap in credentials to activate):** FCM push and SMTP email both log to the console until `FCM_SERVER_KEY` / `SMTP_*` are set in `server/.env`.

**Left as extension points:** file/image attachment uploads (the data model supports attachment URLs; no upload pipeline is wired) and richer per-announcement analytics dashboards.
