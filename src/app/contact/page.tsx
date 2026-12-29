import { Contact } from "@/components/sections/ContactMethods";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Trail } from "@/components/ui/PageIntro";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Contact a Digital Marketing Agency", description: "Talk to Digitallitt about branding, websites, SEO, social media or ads. Send an enquiry, message us on WhatsApp or ask our assistant a question first.", path: "/contact" });

export default function ContactPage() {
  return (
    <div className="wrap grid gap-x-16 gap-y-9 pb-16 pt-[calc(var(--header)+1.25rem)] lg:grid-cols-[1fr_1.35fr] lg:pt-[calc(var(--header)+2.25rem)]">
      <div>
        <Trail items={[["Home", "/"], ["Contact", "/contact"]]} />
        <h1 className="t-1 mt-3">Let&rsquo;s talk about your business.</h1>
        <p className="lede mt-4 max-w-[40ch]">A few lines are enough to start. Tell us what you do and what you would like more of.</p>
        <Contact heading="h2" place="contact" />
      </div>
      <EnquiryForm source="contact" />
    </div>
  );
}
