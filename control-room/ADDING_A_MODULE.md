# Adding a new module

This is the workflow you'll use to grow the app over time. As an example we'll
add a **Trips** module (plan and store trips, with a Claude-generated itinerary).
The same six steps work for anything: home maintenance, kids' schedules,
gardening, gift ideas — whatever comes up.

Total: about 15–30 minutes, touching six small places.

---

## 1. Add the id and data type (`packages/shared/src/index.ts`)

```ts
// add "trips" to the union
export type ModuleId = "workouts" | "meals" | "finances" | "tasks" | "trips";

// describe the data the module stores
export interface Trip {
  id: string;
  destination: string;
  dates: string;        // e.g. "Aug 12–19"
  itinerary: string;    // Markdown, possibly Claude-generated
  createdBy: string;
  createdAt: string;
}
```

## 2. Add a database table (`server/prisma/schema.prisma`)

```prisma
model Trip {
  id          String   @id @default(cuid())
  destination String
  dates       String
  itinerary   String
  createdBy   String
  createdAt   DateTime @default(now())
}
```

Then update the database and regenerate the client:

```bash
npm run prisma:push --workspace server
```

## 3. Write the server module (`server/src/modules/trips/index.ts`)

```ts
import { z } from "zod";
import type { ServerModule } from "../../core/types";

const trips: ServerModule = {
  id: "trips",
  title: "Trips",
  description: "Plan trips. Claude can draft an itinerary.",

  register(router, { prisma, claude }) {
    router.get("/", async (_req, res) => {
      res.json({ ok: true, data: await prisma.trip.findMany({ orderBy: { createdAt: "desc" } }) });
    });

    const genSchema = z.object({
      destination: z.string().min(1),
      dates: z.string().default(""),
      createdBy: z.string().default("household"),
    });
    router.post("/generate", async (req, res) => {
      const parsed = genSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ ok: false, error: parsed.error.message });
      try {
        const itinerary = await claude.ask(
          "You are a thoughtful travel planner. Produce a day-by-day itinerary in Markdown. No preamble.",
          `Plan a trip to ${parsed.data.destination} for these dates: ${parsed.data.dates}`
        );
        const trip = await prisma.trip.create({
          data: { destination: parsed.data.destination, dates: parsed.data.dates, itinerary, createdBy: parsed.data.createdBy },
        });
        res.json({ ok: true, data: trip });
      } catch (err) {
        res.status(502).json({ ok: false, error: (err as Error).message });
      }
    });

    router.delete("/:id", async (req, res) => {
      await prisma.trip.delete({ where: { id: req.params.id } });
      res.json({ ok: true, data: { id: req.params.id } });
    });
  },
};

export default trips;
```

You get `prisma` and `claude` handed to you — no wiring needed.

## 4. Turn it on (`server/src/modules/index.ts`)

```ts
import trips from "./trips";
// ...
export const modules: ServerModule[] = [workouts, meals, finances, tasks, trips];
```

The registry mounts it at `/api/modules/trips` and it now appears in the
`/api/modules` list automatically.

## 5. Build the app screen (`mobile/src/modules/TripsScreen.tsx`)

Copy `WorkoutsScreen.tsx` as a starting point — it already shows the pattern
(load a list, generate with Claude, render Markdown, delete). Swap the paths to
`/api/modules/trips` and the fields to match `Trip`.

## 6. Register the screen (`mobile/src/modules/registry.tsx`)

```ts
import { TripsScreen } from "./TripsScreen";
// ...
export const moduleScreens: Partial<Record<ModuleId, React.ComponentType>> = {
  workouts: WorkoutsScreen,
  meals: MealsScreen,
  finances: FinancesScreen,
  tasks: TasksScreen,
  trips: TripsScreen,
};
```

Also add an accent color and icon in `mobile/src/theme/theme.ts` (optional — it
falls back to a default if you don't).

---

## Done

Restart the server and the app. A new **Trips** card appears on the dashboard;
tapping it opens your screen. You didn't touch routing, auth, the dashboard, the
database connection, or the Claude wiring — the module system provided all of
that.

> Tip: until you build the app screen (steps 5–6), the dashboard shows a
> friendly "coming soon" placeholder for the module — so you can build and test
> the server side first, then add the UI.
