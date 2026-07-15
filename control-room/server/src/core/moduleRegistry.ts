import { Router } from "express";
import type { ModuleContext, ServerModule } from "./types";

/**
 * Mounts a list of modules onto a single Express router. Each module gets its
 * own sub-router at /api/modules/<id>, and the registry also exposes a manifest
 * at /api/modules so the app can discover what's installed and render a card
 * for each one automatically.
 */
export function buildModuleRouter(
  modules: ServerModule[],
  ctx: ModuleContext
): Router {
  const router = Router();

  // Discovery endpoint: the app calls this to learn which modules exist.
  router.get("/", (_req, res) => {
    res.json({
      ok: true,
      data: modules.map((m) => ({
        id: m.id,
        title: m.title,
        description: m.description,
      })),
    });
  });

  for (const module of modules) {
    const sub = Router();
    module.register(sub, ctx);
    router.use(`/${module.id}`, sub);
    console.log(`[modules] mounted "${module.id}" at /api/modules/${module.id}`);
  }

  return router;
}
