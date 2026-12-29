import { Contact } from "./ContactMethods";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export function ContactSection({ preselect, source = "home" }: { preselect?: string; source?: string }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="screen bg-char">
      <div className="wrap grid gap-x-16 gap-y-9 lg:grid-cols-[1fr_1.35fr]">
        <div>
          <h2 id="contact-title" className="t-1 max-w-[13ch]">Your Next Growth Story Starts Here.</h2>
          <p className="lede mt-4 max-w-[38ch]">Let&rsquo;s build a digital ecosystem that works as hard as you do.</p>
          <Contact place={source} />
        </div>
        <EnquiryForm preselect={preselect} source={source} />
      </div>
    </section>
  );
}
