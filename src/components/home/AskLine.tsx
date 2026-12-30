"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Act } from "@/components/motion/Act";
import { useMotion } from "@/components/motion/motion";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { whatsappLink } from "@/config/site";
import { openers } from "@/content/home";
import { track } from "@/lib/analytics";

/** One line to write on. It opens WhatsApp with your words already in the message; nothing is sent before you press send there. */
export function AskLine() {
  const [text, setText] = useState(""), [hint, setHint] = useState(openers[0]), [focus, setFocus] = useState(false), on = useMotion(), box = useRef<HTMLTextAreaElement>(null);
  // the empty line shows what others might write, typed letter by letter
  useEffect(() => {
    if (!on || focus || text) return;
    let i = 0, n = openers[0].length, wait = 26, back = false;
    const t = setInterval(() => {
      if (!box.current?.closest("[data-act]")?.hasAttribute("data-on")) return;
      if (wait > 0) { wait--; return; }
      n += back ? -2 : 1;
      if (!back && n >= openers[i].length) { n = openers[i].length; back = true; wait = 34; } else if (back && n <= 0) { n = 0; back = false; i = (i + 1) % openers.length; wait = 5; }
      setHint(openers[i].slice(0, n));
    }, 55);
    return () => clearInterval(t);
  }, [on, focus, text]);
  const href = whatsappLink(text.trim() ? `Hi Digitallitt! ${text.trim()}` : undefined);
  return (
    <Act id="contact" labelledby="ask-title" name="Contact" className="ask">
      <div className="wrap">
        <h2 id="ask-title" className="ask-label"><label htmlFor="ask-text">Tell us in one line. What do you need?</label></h2>
        <form className="ask-form" onSubmit={(e) => { e.preventDefault(); if (!href) return; track("whatsapp_click", { place: "home-line" }); window.open(href, "_blank", "noopener"); }}>
          <span className="ask-field"><textarea id="ask-text" ref={box} rows={1} maxLength={300} value={text} placeholder={focus ? "" : hint} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
            onChange={(e) => setText(e.target.value.replace(/\n/g, " "))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } }} /><i aria-hidden>{text || hint || " "}</i></span>
          <div className="ask-go"><button type="submit" className="btn ask-send"><WhatsAppIcon />Send on WhatsApp</button><Link href="/contact" className="link">Write to us instead</Link></div>
        </form>
      </div>
    </Act>
  );
}
