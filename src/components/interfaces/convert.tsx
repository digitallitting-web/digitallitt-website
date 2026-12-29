"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { count, useCue } from "@/components/journey/clock";
import { Browser, chart, Icon, Mark, Photo, type IconName } from "./parts";

type Cue = { from?: number; to?: number };

/** two versions of one landing page; B wins because it asks for less and says more */
export function LandingVariant({ v, from = 10.05, to = 10.5 }: { v: "A" | "B" } & Cue) {
  const ref = useRef<HTMLDivElement>(null);
  const b = v === "B";
  useCue(ref, from, to, (tl, $) => {
    tl.add(count($(".rate")[0], 0, b ? 4.9 : 2.1, (x) => `${x.toFixed(1)}%`, 0.7), 0.15).from($(".meter i"), { scaleX: 0, duration: 0.7, ease: "power1.inOut" }, 0.15);
    if (b) tl.from($(".win"), { scale: 0, duration: 0.15, ease: "back.out(2)" }, 0.82);
    else tl.to($(".page"), { opacity: 0.45, duration: 0.15 }, 0.82);
  });
  return (
    <div ref={ref} className="flex size-full flex-col gap-3">
      <div className="page min-h-0 flex-1">
        <Browser url={`${demo.domain}/${b ? "commissions" : "contact"}`}>
          <div className="flex size-full flex-col bg-chalk p-5 text-bottle">
            {b ? (
              <>
                <Photo name="p-vase" className="h-[36%] w-full rounded-lg object-[50%_55%]" />
                <p className="mt-3 font-display text-[26px] font-bold leading-[1.04] tracking-tight">Commission a piece made for your table</p>
                <p className="mt-1.5 text-[14.5px]">Reply within one working day. Sketch included.</p>
                <div className="mt-3 space-y-2">{["Your name", "Email"].map((f) => <span key={f} className="block rounded-lg border border-bottle/30 bg-white px-3 py-2 text-[14px] text-bottle/65">{f}</span>)}</div>
                <span className="mt-3 rounded-full bg-kiln py-3 text-center text-[15.5px] font-bold text-obsidian">Get my free sketch</span>
              </>
            ) : (
              <>
                <p className="font-display text-[24px] font-bold tracking-tight">Contact us</p>
                <p className="mt-1 text-[14px]">Please complete all fields.</p>
                <div className="mt-3 grid flex-1 content-start gap-1.5">{["Title", "First name", "Surname", "Email", "Phone", "Address", "How did you hear about us?", "Message"].map((f) => <span key={f} className="block rounded border border-bottle/25 bg-white px-3 py-1.5 text-[13px] text-bottle/65">{f}</span>)}</div>
                <span className="mt-3 w-fit rounded bg-[#8e9a95] px-4 py-2 text-[14px] font-bold text-white">Submit</span>
              </>
            )}
          </div>
        </Browser>
      </div>
      <div className="shrink-0 rounded-xl bg-char-2 p-3.5 text-soft">
        <p className="flex items-center gap-2 text-[15px] font-bold">Version {v}<span className="rate ml-auto font-display text-[24px] font-semibold leading-none tracking-tight">{b ? "4.9%" : "2.1%"}</span>{b && <span className="win grid size-6 place-items-center rounded-full bg-good text-obsidian"><Icon name="check" className="size-4" strokeWidth={3} /></span>}</p>
        <span className="meter mt-2.5 block h-2 rounded-full bg-white/8"><i className="block h-2 origin-left rounded-full" style={{ width: b ? "86%" : "37%", background: b ? chart.search : "#6f6c80" }} /></span>
      </div>
    </div>
  );
}

export function ReminderAd({ from = 10.5, to = 10.66 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => void tl.from($(".note"), { y: -60, opacity: 0, duration: 0.5 }, 0.1).from($(".adv"), { opacity: 0, y: 40, duration: 0.4 }, 0.4));
  return (
    <div ref={ref} className="@container flex size-full flex-col rounded-[34px] bg-[#e9e7f0] p-4 pt-10 text-[14px] text-[#17161d]">
      <p className="note text-center text-[14px] font-semibold text-[#5d5a69]">Three days later</p>
      <div className="adv mt-3 overflow-hidden rounded-2xl bg-white">
        <div className="flex items-center gap-2.5 p-3"><span className="grid size-9 place-items-center rounded-full bg-kiln text-chalk"><Mark className="size-5" /></span><span className="leading-tight"><b className="block">{demo.name}</b><span className="text-[12.5px] opacity-75">Sponsored</span></span></div>
        <Photo name="p-vase" className="h-[clamp(9rem,58cqw,16rem)] w-full" />
        <div className="p-3.5"><p className="font-display text-[20px] font-bold leading-tight tracking-tight">Still thinking about that vase?</p><p className="mt-1 text-[14px]">Tell us your space and we will sketch it for free.</p><span className="mt-3 block rounded-lg bg-violet py-3 text-center text-[15px] font-bold text-white">Come back and finish</span></div>
      </div>
      <p className="mt-auto pb-2 text-center text-[12.5px] text-[#5d5a69]">Shown up to 3 times. Consent on file.</p>
    </div>
  );
}

const events: [string, string][] = [["Page view", "Search ad"], ["Scroll 75%", "Same visit"], ["Left without enquiring", "Added to audience"], ["Returned", "Reminder ad"], ["Form submitted", "Counted once"]];
export function TrackingLog({ from = 10.4, to = 10.86 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => void tl.from($(".ev"), { opacity: 0, x: -16, duration: 0.12, stagger: 0.18 }, 0.02));
  return (
    <div ref={ref} className="size-full rounded-[14px] bg-char-2 p-5 text-soft">
      <p className="font-display text-[19px] font-semibold">One visitor, tracked with consent</p>
      <ol className="mt-3 space-y-2.5 text-[15px]">
        {events.map(([a, b], i) => (
          <li key={a} className="ev flex items-center gap-3"><span className={`size-2.5 rounded-full ${i === 4 ? "bg-good" : i === 2 ? "bg-[#c98a10]" : "bg-violet-lit"}`} /><b>{a}</b><span className="ml-auto text-[14px] text-mute">{b}</span></li>
        ))}
      </ol>
    </div>
  );
}

export const lead = { name: "Sample Customer", email: "customer@example.com", phone: "555 0142", want: "Dinner set for eight" };
const fields: [string, string][] = [["Name", lead.name], ["Email", lead.email], ["Phone", lead.phone], ["What would you like made?", lead.want]];
export function EnquiryDemo({ from = 11.02, to = 11.5 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const inputs = $(".val");
    fields.forEach(([, v], i) => {
      const o = { p: 0 };
      const paint = () => inputs[i] && (inputs[i].textContent = v.slice(0, Math.round(v.length * o.p)));
      tl.fromTo(o, { p: 0 }, { p: 1, duration: 0.16, ease: "none", onUpdate: paint, onStart: paint }, 0.04 + i * 0.18).fromTo($(".f")[i], { borderColor: "#d8d5e2" }, { borderColor: "#7b4dff", duration: 0.04 }, 0.03 + i * 0.18);
    });
    tl.from($(".ok"), { scale: 0, duration: 0.08, ease: "back.out(2)" }, 0.76).to($(".send"), { scale: 0.95, backgroundColor: "#5a2ee0", duration: 0.05 }, 0.86).to($(".send"), { scale: 1, duration: 0.05 }, 0.92);
  });
  return (
    <div ref={ref} className="flex size-full flex-col rounded-[18px] bg-white p-7 text-[#1b1a22]">
      <p className="font-display text-[29px] font-bold leading-tight tracking-tight">Commission a piece</p>
      <p className="mt-1 text-[15px] text-[#5d5a69]">We reply within one working day.</p>
      <div className="mt-4 space-y-3">
        {fields.map(([l, v]) => (
          <div key={l}><p className="text-[14px] font-bold">{l}</p><p className="f mt-1 flex h-11 items-center rounded-lg border-2 border-[#d8d5e2] px-3.5 text-[16px]"><span className="val">{v}</span></p></div>
        ))}
        <p className="flex items-center gap-2.5 text-[14px]"><span className="grid size-5 place-items-center rounded bg-[#ece7ff]"><span className="ok grid size-5 place-items-center rounded bg-violet text-white"><Icon name="check" className="size-3.5" strokeWidth={3} /></span></span>You may message me on WhatsApp about this</p>
      </div>
      <span className="send mt-auto rounded-full bg-violet py-3.5 text-center text-[17px] font-bold text-white">Send enquiry</span>
    </div>
  );
}

export function LeadCard({ stage }: { stage?: string }) {
  return (
    <div className="flex size-full flex-col justify-between rounded-[20px] bg-gradient-to-br from-violet to-[#3a5cff] p-6 text-white">
      <div className="flex items-start justify-between"><span className="grid size-12 place-items-center rounded-full bg-white/20"><Icon name="user" className="size-6" /></span><span className="rounded-full bg-white px-3 py-1 text-[14px] font-bold text-[#3b1fb0]">{stage ?? "New lead"}</span></div>
      <div><p className="font-display text-[27px] font-bold leading-tight tracking-tight">{lead.name}</p><p className="mt-1 text-[16px]">{lead.want}</p></div>
      <p className="flex justify-between text-[14.5px]"><span>Source: reminder ad</span><span>Opted in to WhatsApp</span></p>
    </div>
  );
}

export const stages = ["New Lead", "Contacted", "Qualified", "Follow-up", "Appointment", "Converted"];
const filler: [string, string][][] = [[["Cafe tableware", "Website"], ["Gift order", "Instagram"]], [["Wedding set", "Referral"]], [["Hotel lobby vases", "Search"], ["Corporate gifts", "LinkedIn"]], [["Lamp base", "Search"]], [["Studio visit", "Maps"]], [["Tea set", "Search"]]];
/** the pipeline; the violet card is the lead we have been following */
export function CrmBoard({ from = 12.05, to = 12.85 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    const card = $(".mover")[0];
    const cols = $(".col");
    const score = $(".score")[0];
    tl.from(card, { y: -90, scale: 1.5, opacity: 0, duration: 0.12 }, 0);
    for (let i = 1; i < 6; i++) {
      const at = 0.04 + i * 0.155;
      tl.to(card, { left: () => `${(i / 6) * 100}%`, duration: 0.09, ease: "power2.inOut" }, at).to(card, { rotate: 2.5, y: -10, duration: 0.045, yoyo: true, repeat: 1 }, at);
      tl.to(cols[i].querySelector(".head"), { color: "#eceaf3", duration: 0.04 }, at + 0.05);
    }
    tl.add(count(score, 12, 94, undefined, 0.7), 0.1).to($(".mover .in"), { background: "linear-gradient(135deg,#1c9c6c,#2fbf88)", duration: 0.06 }, 0.92);
  });
  return (
    <div ref={ref} className="@container size-full">
      <div className="flex size-full flex-col rounded-[16px] bg-[#13121b] p-5 text-soft">
        <div className="flex items-center justify-between"><p className="font-display text-[21px] font-semibold">Sales pipeline</p><p className="text-[15px] text-mute">Lead score <b className="score font-display text-[20px] text-soft">94</b></p></div>
        <div className="relative mt-4 min-h-0 flex-1">
          <div className="grid h-full grid-cols-6 gap-2.5">
            {stages.map((s, i) => (
              <div key={s} className="col flex min-w-0 flex-col rounded-xl bg-white/[.045] p-2">
                <p className="head truncate px-1 text-[14.5px] font-bold text-mute" style={i === 0 ? { color: "#eceaf3" } : undefined}>{s}</p>
                <span className="h-[96px] shrink-0" />
                <div className="space-y-2">{filler[i].map(([a, b]) => <div key={a} className="rounded-lg bg-char-3 p-2.5 text-[13.5px] leading-tight"><b className="block truncate">{a}</b><span className="text-mute">{b}</span></div>)}</div>
              </div>
            ))}
          </div>
          <div className="mover absolute top-[34px] z-10 w-[calc(100%/6)] px-[5px]" style={{ left: `${(5 / 6) * 100}%` }}>
            <div className="in rounded-lg p-2.5 text-[13.5px] leading-tight text-white shadow-[0_10px_34px_rgb(123_77_255/.6)]" style={{ background: "linear-gradient(135deg,#7b4dff,#3f6cff)" }}><b className="block">{lead.name}</b><span className="mt-0.5 block opacity-95">{lead.want}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

const steps: { icon: IconName; title: string; text: string; human?: boolean }[] = [
  { icon: "bolt", title: "Instant acknowledgement", text: "Sent in seconds" },
  { icon: "mail", title: "Email with care guide", text: "Opened" },
  { icon: "chat", title: "WhatsApp follow-up", text: "Opted in" },
  { icon: "bell", title: "Sales team notified", text: "Score above 60" },
  { icon: "phone", title: "Personal call", text: "A person takes over", human: true },
  { icon: "cal", title: "Appointment booked", text: "Thursday, 11 am" },
  { icon: "heart", title: "Onboarding sequence", text: "Starts after payment" },
];
export function Workflow({ from = 12.12, to = 12.88 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => {
    tl.fromTo($(".flow"), { scaleX: 0 }, { scaleX: 1, duration: 0.94, ease: "none" }, 0).from($(".node"), { opacity: 0.28, duration: 0.06, stagger: 0.138 }, 0.03).from($(".dot"), { scale: 0.4, duration: 0.06, stagger: 0.138 }, 0.03);
  });
  return (
    <div ref={ref} className="@container size-full">
      <div className="relative flex size-full items-start pt-1 text-soft @max-3xl:flex-col @max-3xl:gap-3">
        <span className="absolute left-0 right-0 top-[25px] h-0.5 bg-white/12 @max-3xl:hidden" /><span className="flow absolute left-0 right-0 top-[25px] h-0.5 origin-left bg-gradient-to-r from-violet to-blue shadow-[0_0_12px_rgb(123_77_255/.9)] @max-3xl:hidden" />
        {steps.map((s) => (
          <div key={s.title} className="node relative flex-1 pr-3 @max-3xl:flex @max-3xl:items-center @max-3xl:gap-3">
            <span className={`dot grid size-11 shrink-0 place-items-center rounded-full ${s.human ? "bg-kiln" : "bg-violet"} text-white`}><Icon name={s.icon} className="size-5" /></span>
            <span><b className="mt-2.5 block text-[15px] leading-tight @max-3xl:mt-0">{s.title}</b><span className="mt-0.5 block text-[13.5px] text-mute">{s.text}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function WhatsAppPreview({ from = 12.3, to = 12.6 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => void tl.from($(".msg"), { opacity: 0, y: 22, scale: 0.94, duration: 0.18, stagger: 0.24 }, 0.05));
  return (
    <div ref={ref} className="flex size-full flex-col rounded-[34px] bg-[#e9e4db] pt-9 text-[15px] leading-snug text-[#17161d]">
      <div className="flex items-center gap-2.5 bg-bottle px-4 py-3 text-chalk"><span className="grid size-9 place-items-center rounded-full bg-kiln"><Mark className="size-5" /></span><span className="leading-tight"><b className="block">{demo.name}</b><span className="text-[13px] opacity-85">Business account</span></span></div>
      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <p className="msg mr-7 rounded-2xl rounded-tl-sm bg-white p-3">Hello! Thanks for asking about a dinner set for eight. Here are two glazes that suit it.</p>
        <Photo name="p-table" sm className="msg mr-16 h-32 w-[72%] rounded-2xl" />
        <p className="msg ml-10 rounded-2xl rounded-tr-sm bg-[#d2f0cf] p-3">The green one, please. Can I come and see it?</p>
        <p className="msg mr-7 rounded-2xl rounded-tl-sm bg-white p-3">Of course. Thursday at 11 is free. Reply STOP at any time to end messages.</p>
      </div>
    </div>
  );
}

export function EmailPreview() {
  return (
    <div className="size-full rounded-[14px] bg-white p-4 text-[#1b1a22]">
      <p className="flex items-center gap-2 text-[14px] text-[#5d5a69]"><Icon name="mail" className="size-4 text-violet" /><b className="text-[#1b1a22]">{demo.name}</b><span className="ml-auto">Now</span></p>
      <p className="mt-2 text-[17px] font-bold leading-tight">We have your enquiry</p>
      <p className="mt-1 text-[14.5px] leading-snug text-[#4d4a58]">A maker will reply by tomorrow afternoon. In the meantime, here is how a commission works.</p>
    </div>
  );
}

export function ConvertedToast({ from = 12.84, to = 12.92 }: Cue) {
  const ref = useRef<HTMLDivElement>(null);
  useCue(ref, from, to, (tl, $) => void tl.from($(".tick"), { scale: 0, rotate: -40, duration: 0.6, ease: "back.out(2.4)" }, 0.2));
  return (
    <div ref={ref} className="flex size-full items-center gap-4 rounded-2xl bg-[#12382a] px-5 text-soft ring-1 ring-good/60">
      <span className="tick grid size-13 shrink-0 place-items-center rounded-full bg-good text-obsidian"><Icon name="check" className="size-7" strokeWidth={2.8} /></span>
      <span className="leading-tight"><b className="block font-display text-[22px] font-semibold tracking-tight">New customer</b><span className="text-[15.5px] text-soft/85">{lead.want}, deposit paid</span></span>
    </div>
  );
}
