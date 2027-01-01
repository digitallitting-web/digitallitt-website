import { Contact } from "@/components/sections/ContactMethods";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { FaqTalk } from "@/components/sections/Faq";
import { AskButton } from "@/components/assistant/AskButton";
import { Roots } from "@/components/home/Roots";
import { Trail } from "@/components/ui/PageIntro";
import { generalFaqs } from "@/content/faqs";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Contact Our Hyderabad Marketing Team", description: "Talk to Digitallitt in Hyderabad about branding, websites, SEO, social media or ads. Send an enquiry, message us on WhatsApp or ask our assistant a question first.", path: "/contact" });

export default function ContactPage() {
  return (
    <>
      <div className="wrap grid items-center gap-x-14 gap-y-8 pb-14 pt-[calc(var(--header)+1.25rem)] lg:min-h-svh lg:grid-cols-[1fr_1.7fr] lg:pb-8">
        <div>
          <Trail items={[["Home", "/"], ["Contact", "/contact"]]} />
          <h1 className="t-hero mt-3 max-w-[9ch]">Write us a short letter.</h1>
          <p className="lede mt-4 max-w-[36ch]">We already started it for you. Fill in the gaps, and one of us will write back.</p>
          <Contact heading="h2" place="contact" />
        </div>
        <EnquiryForm source="contact" />
      </div>
      <FaqTalk faqs={generalFaqs} title="Questions before you write">
        <p className="lede mt-4 max-w-[34ch]">Straight answers about cost, time and ownership.</p>
        <AskButton className="btn btn-ghost mt-6" place="faq">Ask something else</AskButton>
      </FaqTalk>
      <Roots />
    </>
  );
}
