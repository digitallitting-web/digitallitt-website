import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import "./piles.css";

/** `coins`, `top` and `foot` describe the pile in the picture: how many coins, and where it ends and begins, in percent of the height. */
const piles = [
  { title: "Our work", text: "Planning, making and reporting. A monthly fee, or one price for a project.", to: "You pay us", coins: 11, top: 24, foot: 48 },
  { title: "Ads", text: "What Google and Meta charge to show them, from an account in your name.", to: "You pay them directly", coins: 14, top: 19, foot: 48 },
  { title: "Making things", text: "A photo day, a film, printing. Only when you need it, and agreed first.", to: "You pay per job", coins: 8, top: 29, foot: 48 },
  { title: "Tools", text: "Domain, hosting, CRM and WhatsApp charges, kept in your name.", to: "You pay the provider", coins: 5, top: 34, foot: 48 },
];
const alt = "Four piles of brass coins on a violet table. In front of them lie a pencil, a phone, a camera and a key. Computer-generated image.";

/** What a marketing budget is made of. One photograph cut into four strips, so that on a phone every strip can stand next to its text. */
export function Piles() {
  return (
    <Act id="costs" labelledby="costs-title" name="What you pay for" className="piles on-light">
      <div className="piles-top">
        <h2 id="costs-title" className="t-1"><Words>Where each rupee goes</Words></h2>
        <p className="rise">Always four separate piles. How tall each one is depends on your plan, and you know it in writing before we start. <Link href="/insights/what-digital-marketing-costs" className="link">What to ask about a quote</Link></p>
      </div>
      <ol>
        {piles.map((p, i) => (
          <li key={p.title} style={{ "--i": i, "--coins": p.coins, "--top": `${p.top}%`, "--foot": `${p.foot}%` } as CSSProperties}>
            <div className="pile-pic"><div>
              <Image src="/photos/table.webp" alt="" fill sizes="(min-width: 1200px) 100vw, (min-width: 700px) 90vw, 160vw" />
              <Image src="/photos/rupee.webp" alt="" fill sizes="(min-width: 1200px) 100vw, (min-width: 700px) 90vw, 160vw" className="pile-coins" />
              <Image src="/photos/rupee.webp" alt={i ? "" : alt} fill sizes="(min-width: 1200px) 100vw, (min-width: 700px) 90vw, 160vw" className="pile-whole" />
            </div></div>
            <div className="pile-say"><h3 className="t-3">{p.title}</h3><p>{p.text}</p><p className="pile-to">{p.to}</p></div>
          </li>
        ))}
      </ol>
    </Act>
  );
}
