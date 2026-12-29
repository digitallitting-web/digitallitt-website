import { Contact } from "./ContactMethods";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export function ContactSection({ preselect, source = "home" }: { preselect?: string; source?: string }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-obsidian py-24 lg:py-32">
      <div className="wrap grid gap-x-20 gap-y-14 lg:grid-cols-[1fr_1.15fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="contact-title" className="t-1">Your Next Growth Story Starts Here.</h2>
          <p className="lede mt-6 max-w-[38ch]">Let&rsquo;s build a digital ecosystem that works as hard as you do.</p>
          <Contact place={source} />
        </div>
        <EnquiryForm preselect={preselect} source={source} />
      </div>
    </section>
  );
}
