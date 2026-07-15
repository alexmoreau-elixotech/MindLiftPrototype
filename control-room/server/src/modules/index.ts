import type { ServerModule } from "../core/types";
import workouts from "./workouts";
import meals from "./meals";
import finances from "./finances";
import tasks from "./tasks";

/**
 * The list of installed modules. THIS is where you turn a new feature on.
 *
 * To add a module:
 *   1. Create a folder under src/modules/ that default-exports a ServerModule.
 *   2. Add the shared data types in packages/shared and a Prisma model if needed.
 *   3. Import it and add it to this array.
 *
 * The registry mounts each one automatically and the app renders a card for it.
 */
export const modules: ServerModule[] = [workouts, meals, finances, tasks];
