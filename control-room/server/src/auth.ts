import type { NextFunction, Request, Response } from "express";
import { env } from "./env";

/**
 * Deliberately simple gate: the app sends a shared household password in the
 * `x-household-password` header. Good enough for two trusted people; the point
 * is to keep the internet out, not to build a full identity system.
 *
 * When you outgrow this (more users, per-person accounts), replace this one
 * middleware — nothing else in the app needs to change.
 */
export function requireHousehold(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const provided = req.header("x-household-password");
  if (provided && provided === env.householdPassword) {
    next();
    return;
  }
  res.status(401).json({ ok: false, error: "Unauthorized" });
}
