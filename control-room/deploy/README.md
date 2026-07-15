# Deploying the Control Room to DigitalOcean (24/7)

You have two good options. Pick one.

---

## Option A — Droplet + Docker Compose (recommended, keeps SQLite)

Simplest and cheapest. The database is a single SQLite file kept on a
persistent Docker volume, so there's nothing extra to manage.

1. **Create a Droplet** (the smallest, ~$6/mo, is plenty for two people).
   Choose the "Docker" Marketplace image so Docker is preinstalled, or install
   it yourself.

2. **Get the code onto the droplet:**
   ```bash
   git clone <your-repo-url>
   cd MindLiftPrototype/control-room
   cp .env.example .env
   nano .env          # set ANTHROPIC_API_KEY and HOUSEHOLD_PASSWORD
   ```

3. **Start it:**
   ```bash
   docker compose up -d --build
   ```
   The API now runs on port 4000 and restarts automatically if the droplet
   reboots. Check it: `curl http://localhost:4000/health`.

4. **Add HTTPS** with a reverse proxy. The easiest is Caddy — point a domain at
   your droplet, then:
   ```bash
   # /etc/caddy/Caddyfile
   control-room.example.com {
       reverse_proxy localhost:4000
   }
   ```
   Caddy fetches and renews TLS certificates automatically.

5. **Point the app at it:** set `EXPO_PUBLIC_API_URL=https://control-room.example.com`
   in `mobile/.env` (and in your web/app build config) and set `CORS_ORIGIN` on
   the server to your web app's URL.

**Backups:** the whole database is one file inside the `control-room-data`
volume. Copy it anywhere:
```bash
docker compose cp server:/app/server/data/control-room.db ./backup-$(date +%F).db
```

---

## Option B — App Platform + managed PostgreSQL

App Platform's disk is wiped on every deploy, so SQLite won't persist there —
use the included managed Postgres instead. One schema change is required:

1. In `server/prisma/schema.prisma`, change the datasource provider:
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```

2. Deploy with the spec:
   ```bash
   doctl apps create --spec .do/app.yaml
   ```
   App Platform builds the Dockerfile, provisions Postgres, injects
   `DATABASE_URL`, and runs `prisma db push` on start (from the Dockerfile CMD).

3. Set the `ANTHROPIC_API_KEY` and `HOUSEHOLD_PASSWORD` secrets in the App
   Platform dashboard (they're marked `SECRET` in the spec).

---

## Growing out of SQLite later (Option A → Postgres)

For two people SQLite is genuinely fine for a long time. If you ever want
Postgres (concurrent heavy writes, multiple servers):

1. Flip the provider as in Option B, step 1.
2. Add a `db` service to `docker-compose.yml` (a `postgres:16` image) and point
   `DATABASE_URL` at it.
3. `docker compose exec server npm run prisma:push --workspace server`.

Because every module goes through Prisma, no module code changes.
