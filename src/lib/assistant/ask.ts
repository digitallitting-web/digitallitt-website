import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { instructions } from "./knowledge";

export type Turn = { role: "user" | "assistant"; content: string };
export type Outcome = "done" | "declined" | "cut" | "busy" | "failed";

/** The key and the model name come from the environment. Without both, the site answers from its own content instead. */
export const configured = () => Boolean(process.env.ANTHROPIC_API_KEY && process.env.ASSISTANT_MODEL);

let client: Anthropic | undefined;

/** Streams an answer piece by piece and returns how it ended. */
export async function* ask(channel: keyof typeof instructions, turns: Turn[], signal?: AbortSignal): AsyncGenerator<string, Outcome> {
  client ??= new Anthropic({ maxRetries: 1, timeout: 60_000 });
  try {
    const stream = client.beta.messages.stream(
      {
        model: process.env.ASSISTANT_MODEL!,
        max_tokens: 4000,
        output_config: { effort: "low" },
        system: [{ type: "text", text: instructions[channel], cache_control: { type: "ephemeral" } }],
        messages: turns,
        // if the model declines a harmless question by mistake, the API retries it on its default substitute
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      },
      { signal },
    );
    for await (const e of stream) if (e.type === "content_block_delta" && e.delta.type === "text_delta") yield e.delta.text;
    const { stop_reason } = await stream.finalMessage();
    return stop_reason === "refusal" ? "declined" : stop_reason === "max_tokens" ? "cut" : "done";
  } catch (e) {
    if (signal?.aborted || e instanceof Anthropic.APIUserAbortError) return "cut";
    // the log gets the kind of failure, never what the visitor wrote
    if (e instanceof Anthropic.APIError) console.error(`[assistant] API error ${e.status ?? "network"} ${e.requestID ?? ""}`);
    else console.error("[assistant] unexpected error", e instanceof Error ? e.name : "");
    return e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && e.status === 529) ? "busy" : "failed";
  }
}
