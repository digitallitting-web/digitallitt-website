import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { Contact } from "./ContactMethods";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export function ContactSection({ preselect, source = "home" }: { preselect?: string; source?: string }) {
  return (
    <Act id="contact" labelledby="contact-title" name="Contact" enter="lift" className="screen bg-char">
      <div className="wrap grid gap-x-14 gap-y-9 items-center lg:grid-cols-[1fr_1.7fr]">
        <div>
          <h2 id="contact-title" className="t-1 max-w-[13ch]"><Words>Your Next Growth Story Starts Here.</Words></h2>
          <p className="lede mt-4 max-w-[38ch]">Let&rsquo;s build a digital ecosystem that works as hard as you do.</p>
          <Contact place={source} />
        </div>
        <EnquiryForm preselect={preselect} source={source} />
      </div>
    </Act>
  );
}
