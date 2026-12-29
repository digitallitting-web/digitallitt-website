import { NextResponse } from "next/server";
import { enquirySchema, fieldErrors } from "@/lib/enquiry";
import { deliver } from "@/lib/deliver";
import { clientIp, foreign, limiter } from "@/lib/guard";

export const runtime = "nodejs";

const limited = limiter(5, 10 * 60_000);

export async function POST(req: Request) {
  if (foreign(req)) return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  if (limited(clientIp(req))) return NextResponse.json({ ok: false, code: "rate_limited" }, { status: 429 });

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
