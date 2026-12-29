import { NextResponse } from "next/server";
import { z } from "zod";
import { ask, configured } from "@/lib/assistant/ask";
import { clientIp, foreign, limiter } from "@/lib/guard";

export const runtime = "nodejs";
export const maxDuration = 60;

const perMinute = limiter(8, 60_000), perDay = limiter(80, 24 * 3_600_000);

const body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(4000) })).min(1).max(24)
    .refine((m) => m[0]?.role === "user" && m[m.length - 1].role === "user" && m.every((x, i) => x.role === (i % 2 ? "assistant" : "user")), "Turns must alternate and end with a question.")
    .refine((m) => m.every((x) => x.role === "assistant" || x.content.length <= 1000), "That question is too long."),
});

const fail = (code: string, status: number) => NextResponse.json({ code }, { status });

/** Streams one JSON object per line: {"t": "text"} for each piece, then {"end": "done" | "declined" | "cut" | "busy" | "failed"}. */
export async function POST(req: Request) {
  if (foreign(req)) return fail("forbidden", 403);
  if (!configured()) return fail("not_configured", 503);
  const raw = await req.text();
  if (raw.length > 80_000) return fail("too_large", 413);
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return fail("invalid", 400);
  }
  const parsed = body.safeParse(json);
  if (!parsed.success) return fail("invalid", 422);
  const ip = clientIp(req);
  if (perMinute(ip) || perDay(ip)) return fail("rate_limited", 429);

  const stop = new AbortController(), line = new TextEncoder();
  req.signal.addEventListener("abort", () => stop.abort(), { once: true });
  const out = new ReadableStream<Uint8Array>({
    async start(c) {
      const send = (o: object) => { try { c.enqueue(line.encode(JSON.stringify(o) + "\n")); } catch { stop.abort(); } };
      const answer = ask("web", parsed.data.messages, stop.signal);
      let step = await answer.next();
      while (!step.done) { send({ t: step.value }); step = await answer.next(); }
      send({ end: step.value });
      try { c.close(); } catch { /* the visitor left */ }
    },
    cancel: () => stop.abort(),
  });
  return new Response(out, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
