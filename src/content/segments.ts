import type { SceneId } from "./scenes";

/** The homepage segments: one full screen for every service, in the order a business needs them. */
export type Segment = { id: SceneId; slug: string; /** the service, in the words people search for */ service: string; title: string; text: string; note?: string };

const figures = "Demonstration figures, not client results.";
export const segments: Record<SceneId, Segment> = {
  strategy: { id: "strategy", slug: "digital-strategy-consulting", service: "Digital Strategy & Consulting", title: "Your Vision. Our Strategy.", text: "We understand your business, audience, competition, and goals before building a customized growth strategy." },
  branding: { id: "branding", slug: "branding-creative-design", service: "Branding & Creative Design", title: "Make Your Business Impossible to Ignore.", text: "Build a memorable identity that communicates credibility, consistency, and value." },
  local: { id: "local", slug: "local-seo", service: "Local SEO & Google Business Profile", title: "Be Found Where Your Customers Are.", text: "Increase your visibility in local searches, Maps, and location-based customer discovery.", note: "Illustration with an invented shop." },
  seo: { id: "seo", slug: "search-engine-optimization", service: "Search Engine Optimization", title: "Don’t Just Exist. Get Discovered.", text: "Build sustainable organic visibility through technical SEO, content strategy, keyword optimization, and search authority.", note: "An illustrative goal. No agency can guarantee a ranking." },
  website: { id: "website", slug: "website-design-development", service: "Website Design & Development", title: "Turn Your Digital Presence Into an Experience.", text: "We create fast, responsive, visually engaging websites designed to turn visitors into customers." },
  content: { id: "content", slug: "content-creative-production", service: "Content Marketing & Creative Production", title: "Create Content That Makes People Stop.", text: "Strategic storytelling, professional visuals, and compelling content that capture attention and build trust." },
  management: { id: "management", slug: "social-media-management", service: "Social Media Management", title: "One Brand. Everywhere Your Audience Is.", text: "Build a consistent, recognizable, and engaging presence across the platforms that matter to your business.", note: "Shown for illustration. No partnership with any platform is implied." },
  marketing: { id: "marketing", slug: "social-media-marketing", service: "Social Media Marketing", title: "Turn Attention Into Connection.", text: "Reach the right audience, build meaningful relationships, and transform passive viewers into an engaged community.", note: figures },
  performance: { id: "performance", slug: "performance-marketing", service: "Performance Marketing", title: "Reach the Right People. At the Right Moment.", text: "Data-driven advertising campaigns built to generate qualified traffic, leads, and measurable business results.", note: figures },
  conversion: { id: "conversion", slug: "remarketing-conversion-optimization", service: "Remarketing & Conversion Rate Optimization", title: "Make Every Click Count.", text: "Turn more of your existing traffic into meaningful business opportunities.", note: figures },
  leads: { id: "leads", slug: "lead-generation", service: "Lead Generation", title: "From Interest to Opportunity.", text: "Connect your marketing channels to a structured system for capturing and managing qualified leads." },
  crm: { id: "crm", slug: "crm-marketing-automation", service: "CRM & Marketing Automation", title: "Never Let an Opportunity Slip Away.", text: "Connect marketing and sales with intelligent workflows that help nurture leads, improve response times, and increase conversion opportunities.", note: "WhatsApp messages only go to people who opted in." },
  analytics: { id: "analytics", slug: "analytics-reporting", service: "Analytics, Reporting & Growth Optimization", title: "Growth You Can Actually Measure.", text: "Understand what’s working, identify new opportunities, and continuously improve your marketing performance.", note: figures },
};
export const segmentOrder: SceneId[] = ["strategy", "branding", "local", "seo", "website", "content", "management", "marketing", "performance", "conversion", "leads", "crm", "analytics"];

/** what a visitor may want, and the services we would switch on for it, in that order */
export const goals: { want: string; path: SceneId[] }[] = [
  { want: "Look like a brand people trust", path: ["strategy", "branding", "website", "content"] },
  { want: "Get found nearby", path: ["local", "seo", "website"] },
  { want: "Fill the calendar with enquiries", path: ["performance", "conversion", "leads", "crm"] },
  { want: "Turn followers into customers", path: ["content", "management", "marketing", "leads"] },
  { want: "Stop wasting ad money", path: ["analytics", "performance", "conversion"] },
  { want: "Reply to every lead on time", path: ["leads", "crm", "analytics"] },
];

/** one thread per reason to work with us */
export const threadColors = ["#5a2fe0", "#ee5a2c", "#14372d", "#2c62e8", "#d08a0c", "#a02e74"];
