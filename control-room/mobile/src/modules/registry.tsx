import React from "react";
import type { ModuleId } from "@control-room/shared";
import { WorkoutsScreen } from "./WorkoutsScreen";
import { MealsScreen } from "./MealsScreen";
import { FinancesScreen } from "./FinancesScreen";
import { TasksScreen } from "./TasksScreen";

/**
 * The app-side module registry. Each entry pairs a module id with the screen
 * that renders it. The dashboard is driven by the list the SERVER reports
 * (/api/modules), and each card opens the screen registered here.
 *
 * To add a module on the app side: build a screen component and add one line
 * to this map. If a server module has no entry here yet, the dashboard shows a
 * friendly "coming soon" placeholder instead of crashing.
 */
export const moduleScreens: Partial<Record<ModuleId, React.ComponentType>> = {
  workouts: WorkoutsScreen,
  meals: MealsScreen,
  finances: FinancesScreen,
  tasks: TasksScreen,
};
