/** A small, calm dark theme shared across the whole app. */
export const theme = {
  colors: {
    bg: "#0f172a",
    surface: "#1e293b",
    surfaceAlt: "#334155",
    border: "#334155",
    text: "#f1f5f9",
    textMuted: "#94a3b8",
    primary: "#6366f1",
    primaryText: "#ffffff",
    danger: "#ef4444",
    success: "#22c55e",
  },
  spacing: (n: number) => n * 8,
  radius: 14,
} as const;

/** A distinct accent color per module, used on the dashboard cards. */
export const moduleColors: Record<string, string> = {
  workouts: "#f97316",
  meals: "#22c55e",
  finances: "#38bdf8",
  tasks: "#a855f7",
};

/** A simple emoji icon per module (works identically on web and native). */
export const moduleIcons: Record<string, string> = {
  workouts: "🏋️",
  meals: "🍽️",
  finances: "💰",
  tasks: "✅",
};
