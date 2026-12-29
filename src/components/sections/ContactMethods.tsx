"use client";
import { site, whatsappLink } from "@/config/site";
import { track } from "@/lib/analytics";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

/** Booking, WhatsApp, email and phone. Each appears only once its real detail is configured. */
export function Contact({ place, heading: H = "h3" }: { place: string; heading?: "h2" | "h3" }) {
  const wa = whatsappLink();
  return (
    <>
      {(site.bookingUrl || wa) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {site.bookingUrl && <a className="btn btn-primary" href={site.bookingUrl} rel="noopener" onClick={() => track("booking_click", { place })}>Book a consultation</a>}
          {wa && <a className="btn btn-ghost" href={wa} rel="noopener" onClick={() => track("whatsapp_click", { place })}><WhatsAppIcon />Message us on WhatsApp</a>}
        </div>
      )}
      {(site.email || site.phone) && (
        <ul className="mt-5 text-[1.05rem] font-bold">
          {site.email && <li><a className="inline-block py-1 hover:text-white" href={`mailto:${site.email}`} onClick={() => track("email_click", { place })}>{site.email}</a></li>}
          {site.phone && <li><a className="inline-block py-1.5 hover:text-white" href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} onClick={() => track("phone_click", { place })}>{site.phone}</a></li>}
        </ul>
      )}
      <div className="mt-8 hidden max-w-[42ch] border-t border-soft/12 pt-6 lg:block">
        <H className="t-3">What happens next</H>
        <ol className="mt-3 space-y-2 text-mute">
          <li>We read your enquiry and look at your current website and listings.</li>
          <li>We reply with questions, or suggest a time to talk.</li>
          <li>If we are a good fit, we agree a plan, a budget and a start date together.</li>
        </ol>
      </div>
    </>
  );
}
