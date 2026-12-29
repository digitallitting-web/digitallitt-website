import Link from "next/link";
import { site, whatsappLink } from "@/config/site";
import { byGroup, groups } from "@/content/services";
import { AskButton } from "@/components/assistant/AskButton";
import { MotionSwitch } from "@/components/motion/MotionSwitch";
import { ConsentButton } from "./Consent";
import { Wordmark } from "./Wordmark";

export function Footer() {
  const wa = whatsappLink();
  const social = Object.entries(site.social).filter(([, v]) => v) as [string, string][];
  return (
    <footer className="relative z-10 border-t border-soft/10 bg-obsidian">
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-8 py-12 lg:grid-cols-6">
        <div className="col-span-2">
          <Wordmark className="h-8 w-auto" />
          <p className="mt-4 max-w-[32ch] text-mute">{site.positioning}.</p>
          <ul className="mt-4 space-y-0.5 font-semibold">
            {site.email && <li><a className="inline-block py-1 hover:text-white" href={`mailto:${site.email}`}>{site.email}</a></li>}
            {site.phone && <li><a className="inline-block py-1 hover:text-white" href={`tel:${site.phone.replace(/[^\d+]/g, "")}`}>{site.phone}</a></li>}
            {wa && <li><a className="inline-block py-1 hover:text-white" href={wa} rel="noopener">WhatsApp</a></li>}
            {site.address && <li className="text-mute">{site.address}</li>}
            <li><Link className="inline-block py-1 hover:text-white" href="/contact">Start an enquiry</Link></li>
            <li><AskButton className="py-1 font-semibold hover:text-white" place="footer">Ask the assistant</AskButton></li>
          </ul>
        </div>
        {groups.map((g) => (
          <nav key={g.name} aria-label={g.name}>
            <p className="font-display text-[1.1rem]">{g.name}</p>
            <ul className="mt-2 text-[.925rem]">
              {byGroup(g.name).map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="inline-block py-1.5 leading-snug text-mute hover:text-white">{s.short}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-soft/10 py-4 pb-24 text-[0.9rem] sm:pb-4 sm:pr-[12rem] text-mute">
        <p>&copy; {new Date().getFullYear()} {site.name}</p>
        <ul className="flex flex-wrap items-center gap-x-6">
          {[["About", "/about"], ["Our Work", "/work"], ["Insights", "/insights"], ["Privacy", "/privacy"]].map(([l, h]) => (
            <li key={h}><Link href={h} className="inline-block py-2 hover:text-white">{l}</Link></li>
          ))}
          <li><MotionSwitch label className="inline-flex min-h-9 items-center gap-2 font-semibold hover:text-white" /></li>
          {site.gaId && <li><ConsentButton /></li>}
          {social.map(([n, u]) => (
            <li key={n}><a href={u} rel="noopener" className="inline-block py-2 hover:text-white">{n}</a></li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
