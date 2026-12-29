"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { whatsappLink } from "@/config/site";
import { menuBySlug } from "@/content/menu";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import type { Request } from "@/lib/assistant/open";
import { remote } from "@/lib/assistant/transport";
import { track } from "@/lib/analytics";
import { Rich } from "./Rich";
import { WhatsAppChat } from "./WhatsAppChat";

type Msg = { role: "user" | "assistant"; content: string; note?: string };
const canWhatsapp = Boolean(whatsappLink());
const starters = ["Which service should I start with?", "How do I get more local customers?", "What does it cost?", "How long does SEO take?"];
const notes = {
  failed: "The answer stopped early. Please ask again, or contact the team.",
  cut: "",
  declined: "I can't help with that one. The team can, through [the contact page](/contact).",
  rate_limited: "You have asked a lot in a short time. Please wait a minute and try again.",
};

export default function Panel({ request, open, onClose }: { request: Request & { n: number }; open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), log = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null);
  const [tab, setTab] = useState(request.tab);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false), [said, setSaid] = useState("");
  const live = useRef<AbortController | null>(null), history = useRef<Msg[]>([]), asked = useRef(0);
  const path = usePathname();
  const service = menuBySlug(path.split("/services/")[1] ?? "");

  const send = useCallback(async (raw: string) => {
    const text = raw.trim().slice(0, 1000);
    if (!text || live.current) return;
    const stop = (live.current = new AbortController());
    // only complete exchanges go back to the server, newest ones first
    const past = history.current.filter((m) => m.content).slice(-20);
    const next: Msg[] = [...history.current, { role: "user", content: text }];
    history.current = next; setMsgs(next); setBusy(true); setSaid("");
    let answer = "", note = "";
    const show = () => setMsgs([...next, { role: "assistant", content: answer, note }]);
    const stream = remote([...past, { role: "user" as const, content: text }].map(({ role, content }) => ({ role, content })), stop.signal);
    let step = await stream.next();
    while (!step.done) { answer += step.value; show(); step = await stream.next(); }
    let how = step.value as string;
    // no key, too busy or down: answer from the site's own content instead
    if (how === "unavailable" || (!answer && (how === "busy" || how === "failed"))) { const l = (await import("@/lib/assistant/local")).localAnswer(text); answer = l.text; how = l.found ? "site" : "no_answer"; }
    else if (how !== "done") note = notes[how as keyof typeof notes] ?? notes.failed;
    track("assistant_answer", { how });
    live.current = null;
    if (!answer && note) { answer = note; note = ""; }
    // a failed exchange is shown but not sent back later: turns must stay in pairs
    history.current = answer ? [...next, { role: "assistant", content: answer, note }] : history.current.slice(0, -1);
    setMsgs(history.current); setBusy(false); setSaid(`${answer} ${note}`.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"));
  }, []);

  useEffect(() => {
    const d = box.current!;
    if (!open) { if (d.open) d.close(); return; }
    // a full-screen sheet that holds the focus on phones, a side window that leaves the page usable on larger screens
    if (!d.open) { if (matchMedia("(max-width: 639px)").matches) { d.showModal(); document.documentElement.style.overflow = "hidden"; } else d.show(); }
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    if (!open || asked.current === request.n) return;
    asked.current = request.n;
    setTab(request.tab);
    if (request.question) void send(request.question);
    if (request.tab === "chat" && matchMedia("(pointer: fine)").matches) input.current?.focus();
  }, [open, request, send]);
  useEffect(() => () => live.current?.abort(), []);
  useEffect(() => { const el = log.current; if (el) el.scrollTop = el.scrollHeight; }, [msgs, busy, tab]);
  // on a phone the sheet covers the page, so following a link closes it
  const first = useRef(path);
  useEffect(() => { if (first.current !== path) { first.current = path; if (box.current?.matches(":modal")) onClose(); } }, [path, onClose]);

  const questions = msgs.filter((m) => m.role === "user").map((m) => m.content);
  const handoff = whatsappLink(`Hi Digitallitt, I was talking to the assistant on your website${questions.length ? ` and asked: "${questions.slice(-3).join('" / "').slice(0, 500)}"` : ""}. I'd like to continue here.`);
  const tabs = canWhatsapp ? (["chat", "whatsapp"] as const) : (["chat"] as const);
  return (
    <dialog ref={box} aria-label="Digitallitt assistant" onCancel={(e) => { e.preventDefault(); onClose(); }} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}
      className="chat-panel fixed inset-0 z-[70] m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-char p-0 text-soft shadow-[0_24px_90px_rgb(0_0_0/.6)] open:flex sm:inset-auto sm:bottom-5 sm:right-[max(1rem,calc(var(--gutter)-4.5rem))] sm:h-[min(40rem,calc(100dvh-2.5rem))] sm:w-[25.5rem] sm:rounded-3xl sm:border sm:border-soft/14">
      <div className="flex items-center gap-3 border-b border-soft/12 px-4 pb-3 pt-3.5">
        <div className="min-w-0 flex-1">
          <p className="font-display text-[1.25rem] leading-tight">Digitallitt assistant</p>
          <p className="text-[.84rem] text-mute">Automated. It can make mistakes.</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full hover:bg-char-3"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      </div>
      {tabs.length > 1 && (
        <div role="tablist" aria-label="How to talk" className="mx-4 mt-3 grid grid-cols-2 gap-1 rounded-full bg-obsidian p-1">
          {tabs.map((t) => (
            <button key={t} role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls={`panel-${t}`} tabIndex={tab === t ? 0 : -1} type="button" onClick={() => setTab(t)}
              onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const o = t === "chat" ? "whatsapp" : "chat"; setTab(o); document.getElementById(`tab-${o}`)?.focus(); } }}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-full text-[.92rem] font-bold transition-colors ${tab === t ? "bg-char-3 text-white" : "text-mute hover:text-white"}`}>
              {t === "whatsapp" && <WhatsAppIcon className="size-4" />}{t === "chat" ? "Ask here" : "WhatsApp"}
            </button>
          ))}
        </div>
      )}
      <div role={tabs.length > 1 ? "tabpanel" : undefined} id="panel-chat" aria-labelledby={tabs.length > 1 ? "tab-chat" : undefined} hidden={tab !== "chat"} className={tab === "chat" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
        <div ref={log} role="log" aria-label="Conversation" aria-live="off" tabIndex={0} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
          <Bubble who="assistant"><p>{service ? `Hello! Ask me anything about ${service.name}, or about our other services.` : "Hello! Ask me anything about our services, or tell me what you want to improve."}</p></Bubble>
          {!msgs.length && (
            <ul className="flex flex-wrap gap-2 pt-1">
              {(service ? [`What is included in ${service.name}?`, "How long does it take?", "What does it cost?"] : starters).map((q) => <li key={q}><button type="button" onClick={() => void send(q)} className="rounded-2xl border border-violet-lit/50 px-3.5 py-2 text-left text-[.92rem] font-semibold leading-snug hover:bg-violet/25">{q}</button></li>)}
            </ul>
          )}
          {msgs.map((m, i) => <Bubble key={i} who={m.role}>{m.role === "user" ? <p>{m.content}</p> : <Rich text={m.content} />}{m.note && <div className="mt-2 text-mute"><Rich text={m.note} /></div>}</Bubble>)}
          {busy && msgs[msgs.length - 1]?.role === "user" && <Bubble who="assistant"><span className="dots flex gap-1.5 py-1.5" role="img" aria-label="Writing an answer"><i /><i /><i /></span></Bubble>}
        </div>
        <p className="sr-only" role="status">{busy ? "Writing an answer" : said}</p>
        {handoff && questions.length > 0 && (
          <a href={handoff} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { place: "assistant" })} className="mx-4 mb-2 flex min-h-10 items-center justify-center gap-2 rounded-full border border-[#25d366]/60 text-[.92rem] font-bold hover:bg-[#25d366]/15"><WhatsAppIcon className="size-4 text-[#25d366]" />Continue on WhatsApp</a>
        )}
        <form className="flex items-end gap-2 px-4" onSubmit={(e) => { e.preventDefault(); const v = input.current!; if (v.value.trim() && !busy) { void send(v.value); v.value = ""; v.style.height = ""; } }}>
          <label className="min-w-0 flex-1"><span className="sr-only">Your question</span>
            <textarea ref={input} rows={1} maxLength={1000} placeholder="Type your question" className="field !max-h-32 !resize-none !rounded-2xl" onInput={(e) => { const t = e.currentTarget; t.style.height = "auto"; t.style.height = `${t.scrollHeight + 2}px`; }}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } }} />
          </label>
          <button type="submit" aria-label="Send" aria-disabled={busy} className="grid size-[2.875rem] shrink-0 place-items-center rounded-2xl bg-[#5b34e0] text-white hover:bg-[#6d47f0] aria-disabled:opacity-50"><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg></button>
        </form>
        <p className="px-4 pb-[max(.8rem,env(safe-area-inset-bottom))] pt-2 text-[.78rem] leading-snug text-mute">Please don&rsquo;t share passwords or payment details. <Link href="/privacy#assistant" className="underline underline-offset-2">How messages are handled</Link></p>
      </div>
      {canWhatsapp && <div role="tabpanel" id="panel-whatsapp" aria-labelledby="tab-whatsapp" hidden={tab !== "whatsapp"} className={tab === "whatsapp" ? "flex min-h-0 flex-1 flex-col" : "hidden"}><WhatsAppChat service={service?.short} /></div>}
    </dialog>
  );
}

export function Bubble({ who, children, green }: { who: "user" | "assistant"; children: React.ReactNode; green?: boolean }) {
  return (
    <div className={`max-w-[88%] break-words rounded-2xl px-3.5 py-2.5 text-[.97rem] leading-relaxed ${who === "user" ? `ml-auto w-fit rounded-br-md ${green ? "bg-[#0b5c46]" : "bg-[#4a28c4]"} text-white` : "mr-auto w-fit rounded-bl-md bg-char-3"}`}>
      <span className="sr-only">{who === "user" ? "You: " : "Assistant: "}</span>{children}
    </div>
  );
}
