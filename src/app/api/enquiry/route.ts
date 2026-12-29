import { NextResponse } from "next/server";
import { enquirySchema, fieldErrors } from "@/lib/enquiry";
import { deliver } from "@/lib/deliver";

export const runtime = "nodejs";

/** Best-effort limiter for a single server. Put a shared limiter in front if you run several instances. */
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60_000;
const LIMIT = 5;

function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW) hits.delete(k);
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host) {
    let same = false;
    try {
      same = new URL(origin).host === host;
    } catch {
      /* malformed origin counts as foreign */
    }
    if (!same) return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (limited(ip)) return NextResponse.json({ ok: false, code: "rate_limited" }, { status: 429 });

  const raw = await req.text();
  if (raw.length > 20_000) return NextResponse.json({ ok: false, code: "too_large" }, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, code: "invalid" }, { status: 400 });
  }
  const parsed = enquirySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ ok: false, code: "invalid", errors: fieldErrors(parsed.error) }, { status: 422 });
  if (parsed.data.company_fax) return NextResponse.json({ ok: true }); // a bot filled the hidden field

  const res = await deliver(parsed.data);
  if (res.ok) return NextResponse.json({ ok: true });
  return NextResponse.json({ ok: false, code: res.reason }, { status: res.reason === "not_configured" ? 503 : 502 });
}
