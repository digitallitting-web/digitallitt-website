import type { SceneId } from "./scenes";

export type ServiceGroup = "Build Your Brand" | "Increase Your Visibility" | "Generate Business" | "Automate Your Growth";

/** The short facts about each service, used by menus, forms and labels. Kept apart from the page texts so the browser downloads little. */
export type MenuItem = { slug: string; name: string; /** compact name for labels */ short: string; group: ServiceGroup; /** one line for menus */ line: string; scene: SceneId };

export const menu: MenuItem[] = [
  { slug: "digital-strategy-consulting", name: "Digital Strategy & Consulting", short: "Strategy", group: "Build Your Brand", scene: "strategy", line: "A growth plan built around your numbers" },
  { slug: "branding-creative-design", name: "Branding & Creative Design", short: "Branding", group: "Build Your Brand", scene: "branding", line: "Logo, color, type and packaging that belong together" },
  { slug: "website-design-development", name: "Website Design & Development", short: "Website", group: "Build Your Brand", scene: "website", line: "Fast, responsive sites designed to convert" },
  { slug: "content-creative-production", name: "Content Marketing & Creative Production", short: "Content", group: "Build Your Brand", scene: "content", line: "Photography, video and writing with a purpose" },
  { slug: "search-engine-optimization", name: "Search Engine Optimization", short: "SEO", group: "Increase Your Visibility", scene: "seo", line: "Organic visibility that keeps working" },
  { slug: "local-seo", name: "Local SEO & Google Business Profile Optimization", short: "Local SEO", group: "Increase Your Visibility", scene: "local", line: "Be the answer when people search nearby" },
  { slug: "social-media-management", name: "Social Media Management", short: "Social management", group: "Increase Your Visibility", scene: "management", line: "A consistent presence on the right platforms" },
  { slug: "social-media-marketing", name: "Social Media Marketing", short: "Social marketing", group: "Increase Your Visibility", scene: "marketing", line: "Campaigns that grow a real community" },
  { slug: "performance-marketing", name: "Performance Marketing", short: "Performance marketing", group: "Generate Business", scene: "performance", line: "Meta, Google, YouTube and display, managed to a target" },
  { slug: "remarketing-conversion-optimization", name: "Remarketing & Conversion Rate Optimization", short: "Conversion", group: "Generate Business", scene: "conversion", line: "More customers from the visitors you have" },
  { slug: "lead-generation", name: "Lead Generation", short: "Lead generation", group: "Generate Business", scene: "leads", line: "Qualified enquiries, captured and routed" },
  { slug: "crm-marketing-automation", name: "CRM & Marketing Automation", short: "CRM & automation", group: "Automate Your Growth", scene: "crm", line: "Follow-up that happens on time, every time" },
  { slug: "analytics-reporting", name: "Analytics, Reporting & Growth Optimization", short: "Analytics", group: "Automate Your Growth", scene: "analytics", line: "One view of spend, leads and revenue" },
];

export const menuGroups: ServiceGroup[] = ["Build Your Brand", "Increase Your Visibility", "Generate Business", "Automate Your Growth"];
export const menuBySlug = (slug: string) => menu.find((m) => m.slug === slug);
