# Architecture

The guiding idea: **each area of household life is a self-contained "module,"**
and the app and server are just thin shells that host modules. That's what makes
this easy to grow over the years.

```
┌─────────────────────────────────────────────────────────────┐
│  mobile/  — Expo app (iOS · Android · desktop web)           │
│                                                             │
│   Dashboard ──asks──▶ GET /api/modules  (what's installed?) │
│      │                                                      │
│      └─ taps a card ─▶ module/[id] ─▶ registered screen     │
│                          (WorkoutsScreen, MealsScreen, …)   │
└───────────────────────────────┬─────────────────────────────┘
                                │  HTTPS + household password
                                ▼
┌─────────────────────────────────────────────────────────────┐
│  server/  — Node + Express                                  │
│                                                             │
│   /api/assistant ─────────────▶ ClaudeService ─▶ Claude API │
│   /api/modules   ─▶ moduleRegistry ─┐                       │
│                                     ├─ workouts  ─┐         │
│   /api/modules/workouts/*  ─────────┤─ meals      ├─▶ Prisma│
│   /api/modules/meals/*      ────────┤─ finances   │   │     │
│   /api/modules/finances/*   ────────┤─ tasks      ┘   ▼     │
│   /api/modules/tasks/*      ────────┘            Database   │
└─────────────────────────────────────────────────────────────┘
```

## The three pieces

### `packages/shared`
Plain TypeScript types (`WorkoutProgram`, `Expense`, `AssistantRequest`, the
`ModuleId` union, the `ApiResult<T>` envelope). Both the app and the server
import these, so a change to a data shape is picked up on both sides at compile
time. No logic lives here — just the contract.

### `server`
An Express API. Notable files:

- **`src/claude.ts`** — the one wrapper around the Claude API. Holds the API key
  (server-side only), picks the model, streams responses. Every module calls
  `claude.ask(system, prompt)`.
- **`src/core/types.ts`** — the `ServerModule` interface every module implements
  and the `ModuleContext` (`prisma`, `claude`) they're handed.
- **`src/core/moduleRegistry.ts`** — mounts each module at
  `/api/modules/<id>` and exposes the discovery endpoint `/api/modules`.
- **`src/modules/index.ts`** — the single list of installed modules. This is the
  on/off switch for features.
- **`src/modules/<name>/index.ts`** — one folder per module, each owning its own
  routes.
- **`src/auth.ts`** — the household-password gate (deliberately simple; swap it
  when you want per-person accounts).
- **`prisma/schema.prisma`** — the database. SQLite by default; one line to move
  to PostgreSQL.

### `mobile`
An Expo app using **Expo Router** (file-based routing that works on native and
web). Notable files:

- **`app/index.tsx`** — sign-in + the dashboard, which renders a card per module
  reported by the server.
- **`app/module/[id].tsx`** — a single generic route that hosts *any* module's
  screen. New modules need no new route file.
- **`src/modules/registry.tsx`** — maps a module id to its screen component.
- **`src/modules/*Screen.tsx`** — one screen per module.
- **`src/api/client.ts`** — the fetch wrapper (adds the password header, unwraps
  the response envelope, reads the API URL from `EXPO_PUBLIC_API_URL`).
- **`src/store/auth.tsx`** — stores the password + who's using the app.
- **`src/components/`, `src/theme/`** — shared UI and styling.

## Data & auth flow

1. The app stores a **household password** and the current user's name locally.
2. Every request carries the password in the `x-household-password` header;
   `requireHousehold` rejects anything else.
3. The **app never sees the Anthropic key** — it asks the server, the server
   asks Claude.
4. All persistence goes through **Prisma**, so swapping SQLite for Postgres is a
   config change, not a code change.

## Why modules

Because your needs will change. A module is the unit of change:

- **Server module** = a folder + one line in `modules/index.ts`.
- **App module** = a screen + one line in `registry.tsx`.
- The dashboard, routing, auth, database access, and Claude access are all
  provided *to* the module — you write only what's unique to the new feature.

The walkthrough is in [`ADDING_A_MODULE.md`](./ADDING_A_MODULE.md).
