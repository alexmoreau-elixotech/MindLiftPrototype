import express from "express";
import cors from "cors";
import type { AssistantRequest } from "@control-room/shared";
import { env } from "./env";
import { prisma } from "./db";
import { claude } from "./claude";
import { requireHousehold } from "./auth";
import { buildModuleRouter } from "./core/moduleRegistry";
import { modules } from "./modules";

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.corsOrigin === "*" ? true : env.corsOrigin.split(",") }));
  app.use(express.json({ limit: "1mb" }));

  // Public health check — used by DigitalOcean to know the server is alive.
  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "control-room", claude: claude.isConfigured });
  });

  // Everything under /api requires the household password.
  const api = express.Router();
  api.use(requireHousehold);

  // Shared Claude assistant — any module (or the dashboard) can ask a question.
  api.post("/assistant", async (req, res) => {
    const body = req.body as AssistantRequest;
    if (!body?.prompt) {
      res.status(400).json({ ok: false, error: "Missing prompt" });
      return;
    }
    try {
      const text = await claude.ask(
        `You are the assistant inside a couple's household "control room" app.
Be warm, concise, and practical. The area being discussed is: ${body.module}.`,
        body.prompt
      );
      res.json({ ok: true, data: { text } });
    } catch (err) {
      res.status(502).json({ ok: false, error: (err as Error).message });
    }
  });

  // All feature modules, mounted under /api/modules.
  api.use("/modules", buildModuleRouter(modules, { prisma, claude }));

  app.use("/api", api);

  return app;
}
