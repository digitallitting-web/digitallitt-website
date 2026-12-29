import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { Enquiry } from "./enquiry";
import { serviceBySlug } from "@/content/services";

type Result = { ok: true; via: string } | { ok: false; reason: "not_configured" | "failed" };

const clean = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 200);

function asText(e: Enquiry) {
  return [
    `Name: ${e.name}`, `Business: ${e.business}`, `Email: ${e.email}`, `Phone: ${e.phone || "-"}`, `Website: ${e.website || "-"}`,
    `Services: ${e.services.map((s) => serviceBySlug(s)?.name ?? s).join(", ") || "-"}`, `Budget: ${e.budget}`,
    `WhatsApp follow-up: ${e.whatsappOptIn ? "opted in" : "no"}`, `Came from: ${e.source || "-"}`, "", e.goals,
  ].join("\n");
}

/**
 * Sends an enquiry to every configured destination. It counts as delivered if at least one accepts it.
 *  - ENQUIRY_WEBHOOK_URL: any CRM, Zapier, Make or n8n webhook (optional ENQUIRY_WEBHOOK_SECRET is sent as a bearer token)
 *  - RESEND_API_KEY + ENQUIRY_TO_EMAIL + ENQUIRY_FROM_EMAIL: email through Resend
 *  - in development with neither set, enquiries are written to .data/enquiries.jsonl
 */
export async function deliver(e: Enquiry): Promise<Result> {
  const { ENQUIRY_WEBHOOK_URL: hook, ENQUIRY_WEBHOOK_SECRET: secret, RESEND_API_KEY: key, ENQUIRY_TO_EMAIL: to, ENQUIRY_FROM_EMAIL: from } = process.env;
  const jobs: Promise<string>[] = [];
  const post = async (via: string, url: string, headers: Record<string, string>, body: unknown) => {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`${via} responded ${r.status}`);
    return via;
  };
  if (hook) {
    const { company_fax: _trap, ...data } = e;
    void _trap;
    jobs.push(post("webhook", hook, secret ? { Authorization: `Bearer ${secret}` } : {}, { type: "enquiry", receivedAt: new Date().toISOString(), ...data }));
  }
  if (key && to && from) {
    jobs.push(post("email", "https://api.resend.com/emails", { Authorization: `Bearer ${key}` }, { from, to: to.split(",").map((x) => x.trim()), reply_to: e.email, subject: clean(`Website enquiry: ${e.business}`), text: asText(e) }));
  }
  if (!jobs.length) {
    if (process.env.NODE_ENV === "production") return { ok: false, reason: "not_configured" };
    const dir = path.join(process.cwd(), ".data");
    await mkdir(dir, { recursive: true });
    await appendFile(path.join(dir, "enquiries.jsonl"), JSON.stringify({ receivedAt: new Date().toISOString(), ...e }) + "\n");
    return { ok: true, via: "local file" };
  }
  const done = await Promise.allSettled(jobs);
  done.forEach((d) => d.status === "rejected" && console.error("[enquiry]", (d.reason as Error).message));
  const ok = done.find((d) => d.status === "fulfilled");
  return ok ? { ok: true, via: ok.value } : { ok: false, reason: "failed" };
}
