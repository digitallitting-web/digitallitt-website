import { Trail } from "@/components/ui/PageIntro";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Privacy notice", description: "What Digitallitt collects through this website, why, and the choices you have.", path: "/privacy" });

export default function Privacy() {
  return (
    <div className="wrap pb-16 pt-[calc(var(--header)+1.25rem)] lg:pt-[calc(var(--header)+2.25rem)]">
      <Trail items={[["Home", "/"], ["Privacy", "/privacy"]]} />
      <h1 className="t-1 mt-3">Privacy notice</h1>
      <div className="prose mt-6 max-w-[44rem]">
        <p>This notice explains what this website collects and what happens to it.</p>
        <h2>When you send an enquiry</h2>
        <p>We receive the details you type into the form: your name, business, email address and goals, plus your phone number, website, services and budget if you choose to add them. We use them to reply to you and, if you become a client, to run the work.</p>
        <p>If you tick the WhatsApp box we may also reply there. If you leave it empty we will not.</p>
        <h2 id="assistant" className="scroll-mt-28">When you use the assistant</h2>
        <p>The assistant is automated. Your messages are sent to our server and to Anthropic, the company that provides the AI model, so that it can write an answer. When the AI service is not in use, answers are looked up in the content of this website on your own device. We do not save the conversation on our server, and it disappears when you close or reload the page. Please do not type passwords, payment details or other sensitive information.</p>
        <h2>When you use WhatsApp</h2>
        <p>The WhatsApp quick chat writes a message for you. Nothing is sent until you press send in WhatsApp. From then on WhatsApp&rsquo;s own terms apply as well. Our number may answer with an automated assistant first. Reply HUMAN at any time to reach a person, or STOP to end automatic replies.</p>
        <h2>Analytics</h2>
        <p>Analytics are loaded only if you agree. They tell us which pages are visited, which buttons are used and whether a form was sent. They never include what you typed into the form or the assistant. You can change your choice from the link at the foot of the page at any time.</p>
        <h2>Stored on your device</h2>
        <p>Only your analytics choice, so that we do not ask again.</p>
        <h2>Your choices</h2>
        <p>You can ask for a copy of the details you sent, ask us to correct them, or ask us to delete them. {site.email ? <>Write to <a href={`mailto:${site.email}`}>{site.email}</a>.</> : "Use the enquiry form to contact us."}</p>
      </div>
    </div>
  );
}
