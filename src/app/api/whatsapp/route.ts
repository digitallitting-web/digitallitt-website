import { createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { site } from "@/config/site";
import { ask, configured, type Turn } from "@/lib/assistant/ask";
import { localAnswer } from "@/lib/assistant/local";
import { limiter } from "@/lib/guard";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Optional: answers messages people send to the business on WhatsApp, through Meta's WhatsApp Cloud API.
 * It only ever replies to someone who has written first, never starts a conversation, and stops when asked for a person.
 */
const env = () => {
  const { WHATSAPP_ACCESS_TOKEN: token, WHATSAPP_PHONE_NUMBER_ID: number, WHATSAPP_APP_SECRET: secret, WHATSAPP_VERIFY_TOKEN: verify } = process.env;
  return token && number && secret && verify ? { token, number, secret, verify, api: (process.env.WHATSAPP_API_URL || "https://graph.facebook.com/v23.0").replace(/\/$/, "") } : null;
};
const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

/** Kept in memory for a day at most. Use a shared store if you run several instances. */
const DAY = 24 * 3_600_000;
type Chat = { turns: Turn[]; at: number; human?: boolean };
const chats = new Map<string, Chat>(), seen = new Map<string, number>();
const tooMany = limiter(20, 10 * 60_000);

/** Meta calls this once, when the webhook is registered. */
export function GET(req: Request) {
  const e = env(), q = new URL(req.url).searchParams;
  if (e && q.get("hub.mode") === "subscribe" && same(q.get("hub.verify_token") ?? "", e.verify)) return new Response(q.get("hub.challenge") ?? "", { headers: { "Content-Type": "text/plain" } });
  return new Response(null, { status: e ? 403 : 404 });
}

type Incoming = { id: string; from: string; type: string; text?: { body?: string } };
type Payload = { entry?: { changes?: { value?: { metadata?: { phone_number_id?: string }; messages?: Incoming[] } }[] }[] };

export async function POST(req: Request) {
  const e = env();
  if (!e) return new Response(null, { status: 404 });
  const raw = await req.text();
  if (!same(req.headers.get("x-hub-signature-256") ?? "", `sha256=${createHmac("sha256", e.secret).update(raw).digest("hex")}`)) return new Response(null, { status: 401 });
  let body: Payload;
  try { body = JSON.parse(raw) as Payload; } catch { return new Response(null, { status: 400 }); }
  const now = Date.now();
  for (const [k, v] of seen) if (now - v > DAY) seen.delete(k);
  for (const [k, v] of chats) if (now - v.at > DAY) chats.delete(k);
  const messages = (body.entry ?? []).flatMap((x) => x.changes ?? []).flatMap((c) => (c.value?.metadata?.phone_number_id === e.number ? c.value.messages ?? [] : []));
  for (const m of messages) {
    // Meta repeats a delivery it is unsure about
    if (!m?.id || !m.from || seen.has(m.id)) continue;
    seen.set(m.id, now);
    after(() => reply(e, m));
  }
  return new Response(null, { status: 200 });
}

const queue = new Map<string, Promise<void>>();
/** one at a time for each person, so answers keep the order of the questions */
function reply(e: NonNullable<ReturnType<typeof env>>, m: Incoming) {
  const job = (queue.get(m.from) ?? Promise.resolve()).then(() => answer(e, m)).catch((x) => console.error("[whatsapp]", x instanceof Error ? x.message : "failed"));
  queue.set(m.from, job);
  return job.finally(() => { if (queue.get(m.from) === job) queue.delete(m.from); });
}

async function answer(e: NonNullable<ReturnType<typeof env>>, m: Incoming) {
  const chat: Chat = chats.get(m.from) ?? { turns: [], at: 0 };
  const question = m.text?.body?.trim().slice(0, 1000) ?? "", first = !chat.turns.length;
  chat.at = Date.now();
  chats.set(m.from, chat);
  const word = question.toLowerCase().replace(/[^a-z]/g, "");
  if (["human", "person", "agent", "stop"].includes(word)) {
    chat.human = true;
    return send(e, m.from, word === "stop" ? "Understood, the automatic replies are off. Write BOT if you want them back." : "Thank you. The automatic replies are off, and a member of the team will answer here. Write BOT to switch them back on.");
  }
  if (word === "bot") { chat.human = false; return send(e, m.from, "I'm back. What would you like to know?"); }
  if (chat.human) return;
  if (tooMany(m.from)) return;
  if (!question) return send(e, m.from, "I can only read text messages. Please write your question, or reply HUMAN for a member of the team.");

  let text = "";
  if (configured()) {
    const it = ask("whatsapp", [...chat.turns.slice(-16), { role: "user", content: question }]);
    let step = await it.next();
    while (!step.done) { text += step.value; step = await it.next(); }
    if (step.value === "declined") text = "I can't help with that one. Reply HUMAN and a member of the team will answer.";
  }
  text ||= localAnswer(question).text;
  text = text.replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, (_, label: string, path: string) => `${label} (${site.url}${path})`).replace(/, use the WhatsApp tab above/, ", you are in the right place: reply HUMAN");
  chat.turns = [...chat.turns, { role: "user" as const, content: question }, { role: "assistant" as const, content: text }].slice(-16);
  await send(e, m.from, (first ? `This is ${site.name}'s automated assistant. Reply HUMAN at any time for a person.\n\n` : "") + text);
}

async function send(e: NonNullable<ReturnType<typeof env>>, to: string, body: string) {
  const r = await fetch(`${e.api}/${e.number}/messages`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${e.token}` }, signal: AbortSignal.timeout(10_000),
    body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "text", text: { preview_url: false, body: body.slice(0, 4000) } }),
  });
  if (!r.ok) throw new Error(`the WhatsApp API responded ${r.status}`);
}
