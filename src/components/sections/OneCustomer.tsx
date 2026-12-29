import Image from "next/image";
import Link from "next/link";
import type { SceneId } from "@/content/scenes";
import { menuBySlug } from "@/content/menu";

const steps: { when: string; what: string; text: string; slug: string }[] = [
  { when: "Monday, 8:42", what: "Searches nearby", text: "Your shop is on the map, with photos and opening hours.", slug: "local-seo" },
  { when: "Monday, 8:43", what: "Opens your website", text: "It loads at once and shows the right piece first.", slug: "website-design-development" },
  { when: "Wednesday", what: "Sees you again", text: "A short reel and one reminder ad bring you back to mind.", slug: "social-media-marketing" },
  { when: "Thursday, 19:10", what: "Sends an enquiry", text: "A short form. The right person hears about it at once.", slug: "lead-generation" },
  { when: "Thursday, 19:11", what: "Gets a reply", text: "On WhatsApp, because they agreed to it.", slug: "crm-marketing-automation" },
  { when: "End of the month", what: "Shows in your report", text: "You see the sale and the search that started it.", slug: "analytics-reporting" },
];

/** Why the services belong together, told through one example customer. */
export function OneCustomer() {
  return (
    <section aria-labelledby="customer-title" className="screen bg-char">
      <div className="wrap">
        <div className="grid items-end gap-x-12 gap-y-3 lg:grid-cols-[auto_minmax(0,40ch)] lg:justify-between">
          <h2 id="customer-title" className="t-1 max-w-[17ch]">Follow one customer through the whole system.</h2>
          <p className="lede lg:text-right">Each service hands over to the next. This is an example, not a client result.</p>
        </div>
        <ol className="relative mt-7 grid gap-y-3.5 sm:grid-cols-2 sm:gap-x-8 lg:mt-14 lg:grid-cols-6 lg:gap-x-5">
          <span aria-hidden className="trail-line left-[4%] right-[8%] top-[clamp(3rem,5.2vw,4.75rem)] hidden h-0.5 lg:block" />
          {steps.map((s) => {
            const m = menuBySlug(s.slug)!;
            return (
              <li key={s.slug} className="group relative grid grid-cols-[4rem_1fr] items-center gap-x-4 lg:block">
                <Image src={`/scenes/${m.scene as SceneId}.webp`} alt="" width={160} height={160} sizes="160px" className="relative size-16 rounded-full border-4 border-char object-cover object-bottom shadow-[0_0_0_2px_var(--color-violet)] transition-transform duration-500 group-hover:scale-105 lg:size-[clamp(6rem,10.4vw,9.5rem)]" />
                <div className="lg:mt-5">
                  <p className="flex justify-between gap-3 text-[.85rem] font-semibold text-violet-lit"><span>{s.when}</span><span aria-hidden className="text-soft/80 lg:hidden">{m.short}</span></p>
                  <h3 className="t-3 mt-0.5">{s.what}</h3>
                  <p className="mt-1 text-[.94rem] leading-snug text-mute">{s.text}</p>
                  <p className="text-[.92rem] font-bold max-lg:h-0 max-lg:overflow-hidden lg:mt-3"><Link href={`/services/${s.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-white">{m.short}</Link></p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
