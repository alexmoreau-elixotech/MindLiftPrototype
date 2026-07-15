import { z } from "zod";
import type { ServerModule } from "../../core/types";

/**
 * Workouts module — store workout programs and daily logs, and let Claude
 * generate a program from a plain-language goal.
 */
const workouts: ServerModule = {
  id: "workouts",
  title: "Workouts",
  description: "Workout programs and logs. Claude can build a program from your goals.",

  register(router, { prisma, claude }) {
    // List all programs, newest first.
    router.get("/", async (_req, res) => {
      const programs = await prisma.workoutProgram.findMany({
        orderBy: { createdAt: "desc" },
      });
      res.json({ ok: true, data: programs });
    });

    // Create a program by hand.
    const createSchema = z.object({
      title: z.string().min(1),
      goal: z.string().default(""),
      plan: z.string().min(1),
      createdBy: z.string().default("household"),
    });
    router.post("/", async (req, res) => {
      const parsed = createSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: parsed.error.message });
        return;
      }
      const program = await prisma.workoutProgram.create({ data: parsed.data });
      res.json({ ok: true, data: program });
    });

    // Ask Claude to build a program from a goal, then save and return it.
    const generateSchema = z.object({
      goal: z.string().min(1),
      createdBy: z.string().default("household"),
    });
    router.post("/generate", async (req, res) => {
      const parsed = generateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: parsed.error.message });
        return;
      }
      try {
        const plan = await claude.ask(
          `You are a knowledgeable personal trainer building a workout program for a member of a household.
Produce a clear, safe, well-structured program in Markdown. Include a weekly schedule,
sets/reps, and brief form or progression notes. Keep it practical for a home or basic gym setup
unless the user says otherwise. Do not include any preamble — start directly with the program.`,
          `Build a workout program for this goal: ${parsed.data.goal}`
        );
        const program = await prisma.workoutProgram.create({
          data: {
            title: parsed.data.goal.slice(0, 60),
            goal: parsed.data.goal,
            plan,
            createdBy: parsed.data.createdBy,
          },
        });
        res.json({ ok: true, data: program });
      } catch (err) {
        res.status(502).json({ ok: false, error: (err as Error).message });
      }
    });

    router.delete("/:id", async (req, res) => {
      await prisma.workoutProgram.delete({ where: { id: req.params.id } });
      res.json({ ok: true, data: { id: req.params.id } });
    });

    // --- Logs ---
    router.get("/logs", async (_req, res) => {
      const logs = await prisma.workoutLog.findMany({
        orderBy: { createdAt: "desc" },
      });
      res.json({ ok: true, data: logs });
    });

    const logSchema = z.object({
      programId: z.string().nullable().default(null),
      date: z.string().min(1),
      notes: z.string().default(""),
      createdBy: z.string().default("household"),
    });
    router.post("/logs", async (req, res) => {
      const parsed = logSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: parsed.error.message });
        return;
      }
      const log = await prisma.workoutLog.create({ data: parsed.data });
      res.json({ ok: true, data: log });
    });
  },
};

export default workouts;
