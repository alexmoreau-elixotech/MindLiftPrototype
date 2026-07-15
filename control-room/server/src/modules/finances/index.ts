import { z } from "zod";
import type { ServerModule } from "../../core/types";

/**
 * Finances module — track shared expenses, and let Claude summarize spending
 * in plain language.
 */
const finances: ServerModule = {
  id: "finances",
  title: "Finances",
  description: "Shared expenses and budget. Claude can summarize where the money went.",

  register(router, { prisma, claude }) {
    router.get("/", async (_req, res) => {
      const expenses = await prisma.expense.findMany({
        orderBy: { date: "desc" },
      });
      const totalCents = expenses.reduce((sum, e) => sum + e.amountCents, 0);
      res.json({ ok: true, data: { expenses, totalCents } });
    });

    const createSchema = z.object({
      description: z.string().min(1),
      amountCents: z.number().int(),
      category: z.string().default("general"),
      date: z.string().min(1),
      createdBy: z.string().default("household"),
    });
    router.post("/", async (req, res) => {
      const parsed = createSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: parsed.error.message });
        return;
      }
      const expense = await prisma.expense.create({ data: parsed.data });
      res.json({ ok: true, data: expense });
    });

    router.delete("/:id", async (req, res) => {
      await prisma.expense.delete({ where: { id: req.params.id } });
      res.json({ ok: true, data: { id: req.params.id } });
    });

    // Ask Claude to summarize recent spending.
    router.post("/summarize", async (_req, res) => {
      try {
        const expenses = await prisma.expense.findMany({
          orderBy: { date: "desc" },
          take: 200,
        });
        if (expenses.length === 0) {
          res.json({ ok: true, data: { text: "No expenses recorded yet." } });
          return;
        }
        const table = expenses
          .map(
            (e) =>
              `${e.date} | ${e.category} | ${(e.amountCents / 100).toFixed(2)} | ${e.description}`
          )
          .join("\n");
        const text = await claude.ask(
          `You are a friendly household finance assistant. Given a table of expenses
(date | category | amount | description), write a short, clear summary: total spend,
the biggest categories, and one or two useful observations. Keep it to a few sentences.
No preamble.`,
          `Here are our recent expenses:\n${table}`
        );
        res.json({ ok: true, data: { text } });
      } catch (err) {
        res.status(502).json({ ok: false, error: (err as Error).message });
      }
    });
  },
};

export default finances;
