"use client";
import { useState } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { AskButton } from "@/components/assistant/AskButton";
import { FaqData } from "@/components/sections/FaqData";
import { homeFaqs } from "@/content/faqs";

/** Six questions and one large mark, which straightens up into an exclamation mark as soon as a question is answered. */
export function Questions() {
  const [open, setOpen] = useState(-1);
  return (
    <Act id="questions" labelledby="q-title" name="Questions" className="qs on-light">
      <div className="wrap qs-in">
        <div className="qs-side">
          <svg viewBox="0 0 200 320" className="qs-mark" data-open={open >= 0 || undefined} aria-hidden>
            <path className="qs-hook" d="M36 92C36 40 68 16 104 16s66 26 66 64c0 62-68 62-68 130" /><path className="qs-bar" d="M102 18v192" /><circle cx="102" cy="284" r="27" />
          </svg>
          <div><h2 id="q-title" className="t-1"><Words>Good questions, straight answers.</Words></h2><AskButton className="btn qs-btn rise" place="home-faq">Ask something else</AskButton></div>
        </div>
        <ul className="qs-list">
          {homeFaqs.map((f, i) => (
            <li key={f.q}>
              <details name="home-faq" open={i === open} onToggle={(e) => { const is = e.currentTarget.open; setOpen((o) => (is ? i : o === i ? -1 : o)); }}>
                <summary><h3>{f.q}</h3><i aria-hidden /></summary>
                <p>{f.a}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
      <FaqData faqs={homeFaqs} />
    </Act>
  );
}
