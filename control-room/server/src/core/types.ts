import type { Router } from "express";
import type { ModuleId } from "@control-room/shared";
import type { PrismaClient } from "@prisma/client";
import type { ClaudeService } from "../claude";

/**
 * Everything a module is handed when it registers. Add a new capability here
 * (e.g. a notification service) and every module can use it.
 */
export interface ModuleContext {
  prisma: PrismaClient;
  claude: ClaudeService;
}

/**
 * The contract every feature module implements. A module is a self-contained
 * folder under src/modules/ that mounts its own routes onto a router.
 *
 * To add a new area of household life (say "Trips" or "Home Maintenance"),
 * create a folder, implement this interface, and register it in
 * src/modules/index.ts. Nothing else in the server needs to change.
 */
export interface ServerModule {
  /** Stable id, also used as the URL prefix: /api/modules/<id>. */
  id: ModuleId;
  /** Human-readable name shown in the app. */
  title: string;
  /** A one-line description of what the module does. */
  description: string;
  /** Register this module's HTTP routes onto the given router. */
  register(router: Router, ctx: ModuleContext): void;
}
