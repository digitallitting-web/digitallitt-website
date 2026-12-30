import type { SceneId } from "./scenes";

/** Every service in four sentences, the way we would say it across a table. */
export const offer: { lead: string; items: [SceneId, string][] }[] = [
  { lead: "We build your brand with", items: [["strategy", "strategy"], ["branding", "branding"], ["website", "websites"], ["content", "content"]] },
  { lead: "We get you found through", items: [["seo", "SEO"], ["local", "local SEO"], ["management", "social media management"], ["marketing", "social media marketing"]] },
  { lead: "We bring in customers with", items: [["performance", "performance marketing"], ["conversion", "conversion optimization"], ["leads", "lead generation"]] },
  { lead: "We keep it growing with", items: [["crm", "CRM and automation"], ["analytics", "analytics"]] },
];
/** the colour the section takes while a service is pointed at: ground and text */
export const tints: Record<SceneId, [string, string]> = {
  strategy: ["#1c1346", "#ffffff"], branding: ["#ee5a2c", "#1d0b05"], website: ["#5b34e0", "#ffffff"], content: ["#f6cfa8", "#2a1204"], seo: ["#f7dc6b", "#251c02"], local: ["#bdebd6", "#0c2a20"], management: ["#2b5ce0", "#ffffff"],
  marketing: ["#ffb6c6", "#2b0a17"], performance: ["#3b1fa3", "#ffffff"], conversion: ["#cfc2ff", "#1a1040"], leads: ["#14372d", "#ffffff"], crm: ["#6d2350", "#ffffff"], analytics: ["#0d4a38", "#ffffff"],
};

const words = Object.fromEntries(offer.flatMap((o) => o.items)) as Record<SceneId, string>;
/** a service in the middle of a sentence */
export const inSentence = (id: SceneId) => (id === "crm" ? "a CRM" : id === "website" ? "a website" : words[id]);

/** What we aim for in each trade, and the services we would start with. Aims, not promises. */
export type Industry = { id: string; name: string; aim: string; start: SceneId[] };
export const industries: Industry[] = [
  { id: "cafe", name: "Restaurants and cafés", aim: "Full tables on the quiet evenings too.", start: ["local", "content", "marketing"] },
  { id: "clinic", name: "Clinics and healthcare", aim: "Appointments instead of missed calls.", start: ["local", "website", "crm"] },
  { id: "shop", name: "Shops and e-commerce", aim: "A shop window that is open all night.", start: ["website", "performance", "conversion"] },
  { id: "build", name: "Real estate and builders", aim: "Site visits from people ready to buy.", start: ["performance", "leads", "crm"] },
  { id: "school", name: "Schools and coaching", aim: "Admissions that begin with trust.", start: ["seo", "content", "leads"] },
  { id: "hotel", name: "Hotels and travel", aim: "Guests who book with you directly.", start: ["website", "seo", "performance"] },
  { id: "salon", name: "Salons and fitness", aim: "A diary that stays full.", start: ["local", "management", "crm"] },
  { id: "studio", name: "Startups and services", aim: "Look as good as your work already is.", start: ["strategy", "branding", "seo"] },
];

/** what people might write to us, shown in the empty line of the contact section */
export const openers = ["I want more bookings on weekdays", "My website gets visits but no enquiries", "We are opening a second branch in May", "Nobody finds us on Google Maps", "I need a brand, a website and a plan"];
