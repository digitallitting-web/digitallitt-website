import type { SceneId } from "./scenes";

/** What we do, told as one day at a shop. Every service belongs to one of the four moments. */
export type Moment = { id: "build" | "find" | "win" | "grow"; tab: string; time: string; say: string; text: string; items: SceneId[]; alt: string };
export const day: Moment[] = [
  { id: "build", tab: "Build", time: "Morning", say: "We build your brand.", text: "A plan, a look people remember and a website that is ready before the doors open.", items: ["strategy", "branding", "website", "content"], alt: "Model of a small shop in the morning: the front is half painted, a ladder leans on the wall and the sign is being hung" },
  { id: "find", tab: "Get found", time: "Noon", say: "We get you found.", text: "On Google, on the map, in AI answers and in the feeds your customers scroll.", items: ["seo", "local", "management", "marketing"], alt: "The same shop at noon, painted and open, with a large map pin above it" },
  { id: "win", tab: "Win customers", time: "Evening", say: "We bring in customers.", text: "Ads that reach the right people, and pages that turn a visit into an enquiry.", items: ["performance", "conversion", "leads"], alt: "The shop in evening light with scooters, an auto-rickshaw and a pile of parcels outside" },
  { id: "grow", tab: "Grow", time: "Night", say: "We keep you growing.", text: "Follow-ups that send themselves and numbers that show what to do next.", items: ["crm", "analytics"], alt: "The shop at night with its lights on, and a second branch open next door" },
];

const words: Record<SceneId, string> = { strategy: "strategy", branding: "branding", website: "websites", content: "content", seo: "SEO", local: "local SEO", management: "social media management", marketing: "social media marketing", performance: "performance marketing", conversion: "conversion optimization", leads: "lead generation", crm: "CRM and automation", analytics: "analytics" };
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

/** Why us: six clauses, short enough to read through a magnifying glass. Only things we really do. */
export const clauses: { tab: string; say: string; text: string }[] = [
  { tab: "Ownership", say: "You own everything.", text: "Website, ad accounts and data are in your name, and stay with you." },
  { tab: "Price", say: "The price comes first.", text: "A written scope before any work starts. Ad spend is listed separately." },
  { tab: "People", say: "You talk to the people doing the work.", text: "Nobody in between passes messages along." },
  { tab: "Reports", say: "Reports in plain words.", text: "What worked, what did not and what we do next." },
  { tab: "Honesty", say: "We never promise first place.", text: "Search engines decide that. We show you the work." },
  { tab: "One team", say: "One team for all of it.", text: "From your first logo to your thousandth customer." },
];

/** Where we work. Parts of the city a visitor may look for; the list is easy to change. */
export const areas = ["Kukatpally and KPHB", "HITEC City and Madhapur", "Gachibowli and Kondapur", "Miyapur", "Jubilee Hills and Banjara Hills", "Ameerpet", "Secunderabad", "Dilsukhnagar and LB Nagar", "Uppal"];
