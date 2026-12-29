import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { site } from "@/config/site";
import { MotionSwitch } from "@/components/motion/MotionSwitch";
import { Words } from "@/components/motion/Words";
import { AskButton } from "@/components/assistant/AskButton";
import { HeroStage } from "./HeroStage";

/** The opening: a brass machine that carries one object for every service, with the visitor's business as its light. */
export function Hero() {
  return (
    <section id="start" aria-labelledby="hero-title" className="hero">
      <div className="hero-frame">
        <div className="hero-box">
          <Image src="/scenes/hero.webp" alt="A brass machine with a glowing globe at its top. Four turning levels carry thirteen small objects, one for each Digitallitt service: a compass, a laptop, a box, a camera, a magnifying glass, a map pin, a calendar, a heart, a megaphone, a bell, a funnel, a card index and rising columns." fill priority sizes="(max-width: 639px) 167vw, (max-width: 1023px) 130vw, 100vw" className="object-cover" />
          <HeroStage />
        </div>
        <MotionSwitch className="glass hero-pause grid size-11 place-items-center rounded-full" />
      </div>
      <div className="wrap relative pointer-events-none lg:flex lg:h-full lg:items-center">
        <div className="pointer-events-auto pb-10 pt-1 lg:max-w-[42%] lg:pb-0 lg:pt-[var(--header)]">
          <h1 id="hero-title" className="t-hero"><Words>Your Business.</Words> <span className="block"><Words from={2}>Our Digital Universe.</Words></span></h1>
          <p style={{ "--d": 620 } as CSSProperties} className="late lede mt-5 max-w-[42ch] !text-soft/85">{site.supporting}</p>
          <div style={{ "--d": 760 } as CSSProperties} className="late mt-7 flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-primary">Let&rsquo;s Talk</Link>
            <Link href="/services" className="btn btn-ghost">See our services</Link>
          </div>
          <AskButton className="link mt-6 inline-block text-[.95rem]" place="hero">Ask our assistant a question</AskButton>
        </div>
      </div>
    </section>
  );
}
