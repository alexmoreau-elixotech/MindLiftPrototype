import { PrismaClient } from "@prisma/client";

/**
 * One shared PrismaClient for the whole server. Modules receive this through
 * their ModuleContext, so no module ever creates its own connection.
 */
export const prisma = new PrismaClient();
