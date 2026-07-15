import Anthropic from "@anthropic-ai/sdk";
import { env } from "./env";

/**
 * Thin wrapper around the Claude API. Every module talks to Claude through this
 * one service, so the model, key handling, and prompting conventions live in a
 * single place. The API key stays on the server and is never sent to the app.
 */
export class ClaudeService {
  private client: Anthropic | null;

  constructor() {
    // If no key is configured we keep the client null and fail loudly only when
    // someone actually tries to use it — the rest of the app still runs.
    this.client = env.anthropicApiKey
      ? new Anthropic({ apiKey: env.anthropicApiKey })
      : null;
  }

  get isConfigured(): boolean {
    return this.client !== null;
  }

  /**
   * Ask Claude a question with a task-specific system prompt and return the
   * text of its reply. Streams under the hood so long generations (a full
   * workout program, a week of meals) don't hit request timeouts.
   */
  async ask(system: string, userPrompt: string): Promise<string> {
    if (!this.client) {
      throw new Error(
        "Claude is not configured. Add ANTHROPIC_API_KEY to the server's .env file."
      );
    }

    const stream = this.client.messages.stream({
      model: env.claudeModel,
      max_tokens: 8000,
      // Adaptive thinking lets Claude decide how much to reason per request —
      // good for planning-heavy tasks like building a workout or meal plan.
      thinking: { type: "adaptive" },
      system,
      messages: [{ role: "user", content: userPrompt }],
    });

    const message = await stream.finalMessage();

    return message.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();
  }
}

export const claude = new ClaudeService();
