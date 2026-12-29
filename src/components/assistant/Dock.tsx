"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { whatsappLink } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { onOpen, type Request } from "@/lib/assistant/open";
import { track } from "@/lib/analytics";

const Panel = dynamic(() => import("./Panel"), { ssr: false });
const wa = Boolean(whatsappLink());

/** The two round-the-clock ways to get an answer. The conversation itself is downloaded only when someone opens it. */
export function AssistantDock() {
  const [request, setRequest] = useState<(Request & { n: number }) | null>(null);
  const [open, setOpen] = useState(false);
  const [aside, setAside] = useState(false);
  const from = useRef<HTMLElement | null>(null), count = useRef(0);
  useEffect(() => onOpen((r) => {
    from.current = document.activeElement as HTMLElement | null;
    setRequest({ ...r, n: ++count.current });
    setOpen(true);
    track("assistant_open", { place: r.place, tab: r.tab });
  }), []);
  // on a phone the buttons step aside while someone reads down the page, and come back on the way up or at the end
  useEffect(() => {
    let last = scrollY;
    const move = () => {
      const y = scrollY, end = y + innerHeight > document.documentElement.scrollHeight - 80;
      if (Math.abs(y - last) < 12 && !end) return;
      setAside(innerWidth < 640 && y > last && y > 240 && !end);
      last = y;
    };
    addEventListener("scroll", move, { passive: true });
    return () => removeEventListener("scroll", move);
  }, []);
  const show = (tab: Request["tab"]) => { from.current = document.activeElement as HTMLElement | null; setRequest({ tab, place: "dock", n: ++count.current }); setOpen(true); track("assistant_open", { place: "dock", tab }); };
  const close = () => { setOpen(false); from.current?.focus({ preventScroll: true }); };
  return (
    <aside aria-label="Quick help" className="print:hidden">
      <div className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,calc(var(--gutter)-4.5rem))] z-40 flex flex-col items-end gap-2.5 sm:max-lg:flex-row sm:max-lg:items-center xl:flex-row xl:items-center lg:max-xl:right-[.6rem] transition-[opacity,visibility,translate] duration-300 focus-within:translate-x-0 ${open ? "invisible opacity-0" : aside ? "translate-x-24" : ""}`}>
        {wa && (
          <button type="button" onClick={() => show("whatsapp")} className="grid size-12 place-items-center rounded-full bg-[#25d366] sm:max-lg:size-[3.25rem] xl:size-[3.25rem] text-[#06281a] shadow-[0_8px_30px_rgb(0_0_0/.45)] transition-transform hover:scale-105" aria-label="Chat on WhatsApp">
            <WhatsAppIcon className="size-[1.6rem]" />
          </button>
        )}
        <button type="button" onClick={() => show("chat")} className="flex h-12 min-w-12 items-center justify-center gap-2.5 rounded-full bg-[#5b34e0] font-bold sm:max-lg:h-[3.25rem] sm:max-lg:pl-4 sm:max-lg:pr-5 xl:h-[3.25rem] xl:pl-4 xl:pr-5 text-white shadow-[0_8px_30px_rgb(0_0_0/.45)] transition-colors hover:bg-[#6d47f0]">
          <svg viewBox="0 0 24 24" className="size-[1.35rem]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d="M4 5.5h16v11h-8.5L7 20v-3.5H4z" /><path d="M8 9.5h8M8 12.7h5" /></svg>
          <span className="max-sm:sr-only lg:max-xl:sr-only">Ask us</span>
        </button>
      </div>
      {request && <Panel request={request} open={open} onClose={close} />}
    </aside>
  );
}
