"use client";
import { useRef } from "react";
import { demo } from "@/config/site";
import { count, useCue } from "./clock";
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

const events: [string, string][] = [["Page view", "Search ad"], ["Scroll 75%", "Same visit"], ["Left without enquiring", "Added to audience"], ["Returned", "Reminder ad"], ["Form submitted", "Counted once"]];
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
