/**
 * Shared types and contracts used by BOTH the server and the mobile/web app.
 *
 * Keeping these here means the front-end and back-end can never drift apart:
 * when you add a field to a module's data shape, you add it once and both
 * sides pick it up.
 */

/** The set of modules currently installed. Add a string here when you build a new module. */
export type ModuleId = "workouts" | "meals" | "finances" | "tasks";

/** A member of the household (you and your wife, to start). */
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

/** Standard shape every API endpoint returns, so the client can handle errors uniformly. */
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

// ---------------------------------------------------------------------------
// Module: Workouts
// ---------------------------------------------------------------------------
export interface WorkoutProgram {
  id: string;
  title: string;
  /** Free-form goal the program was built for, e.g. "build strength, 3x/week". */
  goal: string;
  /** The plan, as generated or hand-written. Markdown. */
  plan: string;
  createdBy: string;
  createdAt: string;
}

export interface WorkoutLog {
  id: string;
  programId: string | null;
  date: string;
  notes: string;
  createdBy: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Module: Meals
// ---------------------------------------------------------------------------
export interface MealPlan {
  id: string;
  title: string;
  /** Preferences/constraints the plan was built for, e.g. "vegetarian, high protein". */
  preferences: string;
  /** The weekly plan. Markdown. */
  plan: string;
  /** Grocery list derived from the plan. Markdown. */
  groceryList: string;
  createdBy: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Module: Finances
// ---------------------------------------------------------------------------
export interface Expense {
  id: string;
  description: string;
  amountCents: number;
  category: string;
  date: string;
  createdBy: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Module: Tasks
// ---------------------------------------------------------------------------
export interface Task {
  id: string;
  title: string;
  done: boolean;
  assignedTo: string | null;
  dueDate: string | null;
  createdBy: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Claude assistant
// ---------------------------------------------------------------------------

/** A request to the shared Claude assistant endpoint. */
export interface AssistantRequest {
  /** Which module is asking, so the server can pick a fitting system prompt. */
  module: ModuleId | "general";
  /** What the household member typed. */
  prompt: string;
}

export interface AssistantResponse {
  text: string;
}
