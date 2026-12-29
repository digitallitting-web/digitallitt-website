"use client";
import { useEffect, useRef, useState } from "react";
import { preview, site, whatsappLink } from "@/config/site";
import { menu } from "@/content/menu";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { track } from "@/lib/analytics";
import { Bubble } from "./Panel";

const when = ["As soon as possible", "In the next few months", "Just exploring"];

/** Three quick questions that write the first WhatsApp message, so the conversation starts with the right details. */
export function WhatsAppChat({ service }: { service?: string }) {
  const [topic, setTopic] = useState(""), [time, setTime] = useState(""), [name, setName] = useState<string | null>(null);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const step = !topic ? 0 : !time ? 1 : name === null ? 2 : 3;
  useEffect(() => { if (step) { end.current?.scrollIntoView({ block: "nearest" }); end.current?.querySelector<HTMLElement>("[data-first]")?.focus({ preventScroll: true }); } }, [step]);
  const finish = (who: string) => {
    setName(who);
    setText([`Hi Digitallitt${who ? `, this is ${who}` : ""}.`, topic === "Not sure yet" ? "I'd like advice on where to start with my marketing." : `I'd like help with: ${topic}.`, `Timing: ${time.toLowerCase()}.`].join(" "));
  };
  const topics = [...new Set([service, ...menu.map((s) => s.short), "Not sure yet"].filter(Boolean) as string[])];
  const chips = (list: string[], pick: (v: string) => void) => (
    <ul className="flex flex-wrap gap-2">{list.map((t, i) => <li key={t}><button type="button" data-first={i === 0 ? "" : undefined} onClick={() => pick(t)} className="min-h-10 rounded-full border border-[#25d366]/55 px-3.5 text-[.92rem] font-semibold hover:bg-[#25d366]/15">{t}</button></li>)}</ul>
  );
  return (
    <>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" tabIndex={0} role="group" aria-label="WhatsApp quick chat">
        <Bubble who="assistant"><p>Two quick questions, then we continue on WhatsApp. What can we help with?</p></Bubble>
        {topic && <><Bubble who="user" green><p>{topic}</p></Bubble><Bubble who="assistant"><p>Good. When would you like to start?</p></Bubble></>}
        {time && <><Bubble who="user" green><p>{time}</p></Bubble><Bubble who="assistant"><p>And your name or business? You can skip this.</p></Bubble></>}
        {name !== null && <><Bubble who="user" green><p>{name || "Skip"}</p></Bubble><Bubble who="assistant"><p>Here is your message. Change anything you like, then open WhatsApp.</p></Bubble></>}
        <div ref={end} className="scroll-mb-4">
          {step === 0 && chips(topics, setTopic)}
          {step === 1 && chips(when, setTime)}
          {step === 2 && (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); finish(String(new FormData(e.currentTarget).get("who") ?? "").trim().slice(0, 80)); }}>
              <label className="min-w-0 flex-1"><span className="sr-only">Your name or business</span><input name="who" data-first="" autoComplete="organization" maxLength={80} className="field" placeholder="Name or business" /></label>
              <button className="btn btn-ghost !px-4">Next</button>
            </form>
          )}
          {step === 3 && (
            <div>
              <label><span className="sr-only">Your WhatsApp message</span><textarea data-first="" rows={4} maxLength={900} value={text} onChange={(e) => setText(e.target.value)} className="field !resize-none" /></label>
              <a href={whatsappLink(text)} target="_blank" rel="noopener" onClick={() => track("whatsapp_click", { place: "quick_chat", topic })} className="btn mt-3 w-full bg-[#25d366] text-[#06281a] hover:bg-[#3ee07b]"><WhatsAppIcon />Open WhatsApp</a>
              <button type="button" className="mt-2 w-full py-2 text-[.92rem] font-semibold text-mute hover:text-white" onClick={() => { setTopic(""); setTime(""); setName(null); }}>Start again</button>
            </div>
          )}
        </div>
      </div>
      <p className="px-4 pb-[max(.8rem,env(safe-area-inset-bottom))] pt-2 text-[.78rem] leading-snug text-mute">{!site.whatsapp && preview ? "Preview: WhatsApp will ask you to choose a contact until the agency's number is added." : "Nothing is sent until you press send in WhatsApp."}</p>
    </>
  );
}
