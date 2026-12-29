import { Contact } from "@/components/sections/ContactMethods";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Trail } from "@/components/ui/PageIntro";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Contact", description: "Tell Digitallitt about your business and goals. Start an enquiry or book a consultation.", path: "/contact" });

export default function ContactPage() {
  return (
    <div className="wrap grid gap-x-20 gap-y-14 pb-28 pt-[calc(var(--header)+3rem)] lg:grid-cols-[1fr_1.15fr] lg:pt-[calc(var(--header)+4.5rem)]">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <Trail items={[["Home", "/"], ["Contact", "/contact"]]} />
        <h1 className="t-1 mt-6">Let&rsquo;s talk about your business.</h1>
        <p className="lede mt-6 max-w-[40ch]">A few lines are enough to start. Tell us what you do and what you would like more of.</p>
        <Contact heading="h2" place="contact" />
      </div>
      <EnquiryForm source="contact" />
    </div>
  );
}
