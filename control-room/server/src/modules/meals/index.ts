import { z } from "zod";
import type { ServerModule } from "../../core/types";

/**
 * Meals module — store weekly meal plans with grocery lists, and let Claude
 * generate a plan (plus the shopping list) from your preferences.
 */
const meals: ServerModule = {
  id: "meals",
  title: "Meal Plans",
  description: "Weekly meal plans and grocery lists. Claude can plan the week from your preferences.",

  register(router, { prisma, claude }) {
    router.get("/", async (_req, res) => {
      const plans = await prisma.mealPlan.findMany({
        orderBy: { createdAt: "desc" },
      });
      res.json({ ok: true, data: plans });
    });

    const createSchema = z.object({
      title: z.string().min(1),
      preferences: z.string().default(""),
      plan: z.string().min(1),
      groceryList: z.string().default(""),
      createdBy: z.string().default("household"),
    });
    router.post("/", async (req, res) => {
      const parsed = createSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: parsed.error.message });
        return;
      }
      const plan = await prisma.mealPlan.create({ data: parsed.data });
      res.json({ ok: true, data: plan });
    });

    const generateSchema = z.object({
      preferences: z.string().min(1),
      createdBy: z.string().default("household"),
    });
    router.post("/generate", async (req, res) => {
      const parsed = generateSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ ok: false, error: parsed.error.message });
        return;
      }
      try {
        const raw = await claude.ask(
          `You are a helpful meal planner for a household. Given their preferences and constraints,
produce a 7-day meal plan (breakfast, lunch, dinner) followed by a consolidated grocery list.
Return Markdown with exactly two sections using these headings:

## Meal Plan
## Grocery List

Keep meals realistic and varied. Do not include any preamble.`,
          `Plan a week of meals for these preferences: ${parsed.data.preferences}`
        );

        // Split the reply into the plan and grocery-list halves.
        const [planPart, groceryPart] = splitSections(raw);

        const plan = await prisma.mealPlan.create({
          data: {
            title: parsed.data.preferences.slice(0, 60),
            preferences: parsed.data.preferences,
            plan: planPart,
            groceryList: groceryPart,
            createdBy: parsed.data.createdBy,
          },
        });
        res.json({ ok: true, data: plan });
      } catch (err) {
        res.status(502).json({ ok: false, error: (err as Error).message });
      }
    });

    router.delete("/:id", async (req, res) => {
      await prisma.mealPlan.delete({ where: { id: req.params.id } });
      res.json({ ok: true, data: { id: req.params.id } });
    });
  },
};

/** Split Claude's reply on the "## Grocery List" heading. Falls back gracefully. */
function splitSections(markdown: string): [string, string] {
  const marker = /^##\s*Grocery List\s*$/im;
  const match = markdown.match(marker);
  if (!match || match.index === undefined) {
    return [markdown, ""];
  }
  const plan = markdown.slice(0, match.index).trim();
  const grocery = markdown.slice(match.index).trim();
  return [plan, grocery];
}

export default meals;
