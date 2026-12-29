import { Trail } from "@/components/ui/PageIntro";
import { site } from "@/config/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Privacy notice", description: "What Digitallitt collects through this website, why, and the choices you have.", path: "/privacy" });

export default function Privacy() {
  return (
    <div className="wrap pb-28 pt-[calc(var(--header)+3rem)] lg:pt-[calc(var(--header)+4.5rem)]">
      <Trail items={[["Home", "/"], ["Privacy", "/privacy"]]} />
      <h1 className="t-1 mt-6">Privacy notice</h1>
      <div className="prose mt-10 max-w-[44rem]">
        <p>This notice explains what this website collects and what happens to it.</p>
        <h2>When you send an enquiry</h2>
        <p>We receive the details you type into the form: your name, business, email address and goals, plus your phone number, website, services and budget if you choose to add them. We use them to reply to you and, if you become a client, to run the work.</p>
        <p>If you tick the WhatsApp box we may also reply there. If you leave it empty we will not.</p>
        <h2>Analytics</h2>
        <p>Analytics are loaded only if you agree. They tell us which pages are visited, how far people travel through the homepage and whether a form was sent. They never include what you typed into the form. You can change your choice from the link at the foot of the page at any time.</p>
        <h2>Stored on your device</h2>
        <ul>
          <li>Your analytics choice, so that we do not ask again.</li>
          <li>Your choice of the 3D or light homepage, if you made one.</li>
        </ul>
        <h2>Your choices</h2>
        <p>You can ask for a copy of the details you sent, ask us to correct them, or ask us to delete them. {site.email ? <>Write to <a href={`mailto:${site.email}`}>{site.email}</a>.</> : "Use the enquiry form to contact us."}</p>
      </div>
    </div>
  );
}
