import type { CSSProperties, ReactNode } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { JsonLd } from "@/components/JsonLd";
import { Arrow } from "@/components/ui/Arrow";

type QA = { q: string; a: string };

const FaqData = ({ faqs }: { faqs: QA[] }) => <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />;

/** Questions and answers with FAQ structured data. The answers are in the page even while closed, so search engines read them. */
export function FaqList({ faqs, h: H = "h3", name }: { faqs: QA[]; h?: "h3" | "h2"; name: string }) {
  return (
    <>
      <div className="border-t border-soft/15">
        {faqs.map((f, i) => (
          <details key={f.q} name={name} open={i === 0} className="faq group border-b border-soft/15">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-6 py-3"><H className="t-3">{f.q}</H><Arrow dir="down" className="size-4.5 shrink-0 text-violet-lit transition-transform duration-300 group-open:rotate-180" /></summary>
            <p className="max-w-[66ch] pb-5 text-mute">{f.a}</p>
          </details>
        ))}
      </div>
      <FaqData faqs={faqs} />
    </>
  );
}

/** The same questions as a conversation: tap a question and the answer comes back. */
export function FaqTalk({ faqs, title, children }: { faqs: QA[]; title: string; children?: ReactNode }) {
  return (
    <Act id="faq" labelledby="faq-title" name="Questions" enter="fade" className="screen">
      <div className="wrap grid items-center gap-x-16 gap-y-7 lg:grid-cols-[1fr_1.7fr]">
        <div>
          <h2 id="faq-title" className="t-1 max-w-[12ch]"><Words>{title}</Words></h2>
          <div className="rise">{children}</div>
        </div>
        <div className="talk">
          {faqs.map((f, i) => (
            <details key={f.q} name="faq" open={i === 0} style={{ "--i": i } as CSSProperties}>
              <summary><h3 className="t-3 !font-sans !text-[1.02rem] !font-bold !tracking-normal">{f.q}</h3></summary>
              <p className="reply">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
      <FaqData faqs={faqs} />
    </Act>
  );
}

export function FaqSection({ faqs, title, children, className = "", id = "faq" }: { faqs: QA[]; title: string; children?: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`screen ${className}`}>
      <div className="wrap grid gap-x-16 gap-y-7 lg:grid-cols-[1fr_1.7fr]">
        <div>
          <h2 id={`${id}-title`} className="t-1 max-w-[12ch]">{title}</h2>
          {children}
        </div>
        <FaqList faqs={faqs} name={id} />
      </div>
    </section>
  );
}
