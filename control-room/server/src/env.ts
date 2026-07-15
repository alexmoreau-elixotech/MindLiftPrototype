import dotenv from "dotenv";

dotenv.config();

/**
 * Central place for reading configuration. Everything the server needs comes
 * from environment variables so the same code runs locally and on DigitalOcean.
 */
export const env = {
  port: parseInt(process.env.PORT ?? "4000", 10),

  // Where the SQLite database file lives (or a Postgres URL if you upgrade).
  databaseUrl: process.env.DATABASE_URL ?? "file:./data/control-room.db",

  // Anthropic / Claude.
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? "",
  // Default to the latest, most capable model. Switch to "claude-sonnet-5" or
  // "claude-haiku-4-5" in your .env to trade some quality for lower cost.
  claudeModel: process.env.CLAUDE_MODEL ?? "claude-opus-4-8",

  // A single shared secret the household types in to use the app. Simple by
  // design — it's just the two of you. Swap for real auth later if you want.
  householdPassword: process.env.HOUSEHOLD_PASSWORD ?? "changeme",

  // Comma-separated list of allowed web origins for CORS. "*" allows any.
  corsOrigin: process.env.CORS_ORIGIN ?? "*",
};

export function assertConfig(): void {
  if (!env.anthropicApiKey) {
    console.warn(
      "[config] ANTHROPIC_API_KEY is not set — the Claude assistant will return an error until you add it to .env"
    );
  }
  if (env.householdPassword === "changeme") {
    console.warn(
      "[config] HOUSEHOLD_PASSWORD is still the default — set a real one in .env before deploying"
    );
  }
}
