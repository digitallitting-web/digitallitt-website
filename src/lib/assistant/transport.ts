"use client";
import type { Turn } from "./ask";

export type End = "done" | "declined" | "cut" | "busy" | "failed" | "rate_limited" | "unavailable";
/** remembered for the visit, so a site without a key asks its server only once */
let off = false;

/** Asks the server and yields the answer as it is written. Returns how it ended; "unavailable" means nothing was asked. */
export async function* remote(messages: Turn[], signal: AbortSignal): AsyncGenerator<string, End> {
  if (off) return "unavailable";
  let r: Response;
  try {
    r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }), signal });
  } catch {
    return signal.aborted ? "cut" : "unavailable";
  }
  if (r.status === 429) return "rate_limited";
  if (!r.ok || !r.body) { off ||= r.status === 503 || r.status === 404; return "unavailable"; }
  const reader = r.body.getReader(), text = new TextDecoder();
  let rest = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return "failed";
      rest += text.decode(value, { stream: true });
      const lines = rest.split("\n");
      rest = lines.pop()!;
      for (const l of lines) {
        if (!l) continue;
        const o = JSON.parse(l) as { t?: string; end?: End };
        if (o.t) yield o.t;
        if (o.end) return o.end;
      }
    }
  } catch {
    return signal.aborted ? "cut" : "failed";
  }
}
