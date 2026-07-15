# 🏠 Household Control Room

A private control room for you and your wife to run your household from one
place — **workout programs, meal plans, finances, shared tasks** — with
**Claude** built in to help. It's one app that runs on your **phone (iOS &
Android)** and as a **desktop web app**, backed by a small server you host on
**DigitalOcean** for 24/7 availability.

It's built to grow: adding a whole new area of life (trips, home maintenance,
kids' schedules, whatever) is a small, well-defined amount of work. See
[`ADDING_A_MODULE.md`](./ADDING_A_MODULE.md).

---

## What's in the box

| Piece | Tech | What it is |
|------|------|-----------|
| **`mobile/`** | Expo (React Native + TypeScript) | The app. One codebase → iOS, Android, and desktop web. |
| **`server/`** | Node + Express + Prisma + TypeScript | The API. Talks to Claude and stores your data. |
| **`packages/shared/`** | TypeScript | Types shared by both, so they never drift apart. |
| **`deploy/` + `docker-compose.yml` + `.do/`** | Docker | 24/7 hosting on DigitalOcean. |

Four modules ship on day one: **Workouts**, **Meal Plans**, **Finances**,
**Household Tasks**. Three of them use Claude (generate a workout program,
plan a week of meals, summarize spending).

---

## Run it locally in 5 minutes

You'll need [Node.js 20+](https://nodejs.org) and an
[Anthropic API key](https://console.anthropic.com).

```bash
cd control-room
npm install                       # installs everything + builds shared types

# 1. Configure the server
cp server/.env.example server/.env
#   edit server/.env → set ANTHROPIC_API_KEY and HOUSEHOLD_PASSWORD
npm run prisma:push --workspace server   # creates the local database

# 2. Start the server (terminal 1)
npm run dev:server                # → http://localhost:4000

# 3. Start the app (terminal 2)
cp mobile/.env.example mobile/.env
npm run dev:web                   # opens the desktop web app in your browser
#   or: npm run dev:mobile        # scan the QR code with the Expo Go app on your phone
```

Sign in with the household password you set, and you're in.

> **On a real phone during development?** Set `EXPO_PUBLIC_API_URL` in
> `mobile/.env` to your computer's LAN IP (e.g. `http://192.168.1.20:4000`) so
> the phone can reach the server. On the Android emulator use `http://10.0.2.2:4000`.

---

## Put it online (24/7)

The whole point is that it's always there. Host the server on a small
DigitalOcean droplet with Docker:

```bash
cp .env.example .env              # set your secrets
docker compose up -d --build
```

Full instructions — including HTTPS and backups — are in
[`deploy/README.md`](./deploy/README.md).

---

## How it stays easy to extend

Everything is organized into **modules**. A module is one area of household
life. On the server it's a folder that plugs into a registry; in the app it's a
screen registered by id. The dashboard builds itself from whatever modules are
installed — add one and a new card simply appears.

- Architecture overview → [`ARCHITECTURE.md`](./ARCHITECTURE.md)
- Step-by-step "add a new module" tutorial → [`ADDING_A_MODULE.md`](./ADDING_A_MODULE.md)

---

## Where Claude fits

The server holds your Anthropic API key (it's never shipped to the app) and
exposes it through one small `ClaudeService`. Any module can call it. Today it
powers workout generation, meal planning, and expense summaries — and any new
module gets the same helper for free. Swap the model (Opus / Sonnet / Haiku) in
one env var.
