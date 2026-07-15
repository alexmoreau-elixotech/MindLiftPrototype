import { z } from "zod";
import type { ServerModule } from "../../core/types";

/**
 * Tasks module — a shared to-do / chores list for the household.
 */
const tasks: ServerModule = {
  id: "tasks",
  title: "Household Tasks",
  description: "Shared to-dos and chores for the two of you.",

  register(router, { prisma }) {
    router.get("/", async (_req, res) => {
      const items = await prisma.task.findMany({
        orderBy: [{ done: "asc" }, { createdAt: "desc" }],
      });
      res.json({ ok: true, data: items });
    });

    const createSchema = z.object({
      title: z.string().min(1),
      assignedTo: z.string().nullable().default(null),
      dueDate: z.string().nullable().default(null),
      createdBy: z.string().default("household"),
    });
    router.post("/", async (req, res) => {
      const parsed = createSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: parsed.error.message });
        return;
      }
      const task = await prisma.task.create({ data: parsed.data });
      res.json({ ok: true, data: task });
    });

    // Toggle or edit a task.
    const updateSchema = z.object({
      done: z.boolean().optional(),
      title: z.string().optional(),
      assignedTo: z.string().nullable().optional(),
      dueDate: z.string().nullable().optional(),
    });
    router.patch("/:id", async (req, res) => {
      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: parsed.error.message });
        return;
      }
      const task = await prisma.task.update({
        where: { id: req.params.id },
        data: parsed.data,
      });
      res.json({ ok: true, data: task });
    });

    router.delete("/:id", async (req, res) => {
      await prisma.task.delete({ where: { id: req.params.id } });
      res.json({ ok: true, data: { id: req.params.id } });
    });
  },
};

export default tasks;
