import { generalFaqs, homeFaqs } from "@/content/faqs";
import { areas, clauses, industries } from "@/content/home";
import { groups, services } from "@/content/services";
import { team } from "@/content/team";

/**
 * Answers from the website's own content, without any AI service. Used until an API key is configured and whenever
 * the service cannot be reached. It matches words, so it only ever repeats what the pages say.
 */
type Entry = { keys: string; text: string; boost?: number };

const synonyms: Record<string, string> = {
  "digital-strategy-consulting": "plan planning strategy consultant consulting advice audit roadmap budget where start",
  "branding-creative-design": "logo brand identity rebrand packaging design colours fonts guidelines",
  "website-design-development": "website site web page landing build redesign slow developer shop ecommerce store online",
  "content-creative-production": "photo photography video reel blog article writing content shoot copy",
  "search-engine-optimization": "seo google rank ranking organic search keyword traffic ai overview chatgpt",
  "local-seo": "local map maps near nearby google business profile review reviews listing area shopfront clinic restaurant",
  "social-media-management": "instagram facebook linkedin post posting calendar manage social accounts tiktok",
  "social-media-marketing": "campaign influencer creator launch followers community engagement viral social",
  "performance-marketing": "ads ad advertising google meta youtube ppc paid campaign cost per lead roas",
  "remarketing-conversion-optimization": "conversion convert cro retarget remarketing landing test abandon enquiries visitors visits nobody buys leave",
  "lead-generation": "lead leads enquiry enquiries customers sales prospects more business b2b",
  "crm-marketing-automation": "crm automation automate follow up whatsapp email hubspot pipeline reminder reply chatbot bot",
  "analytics-reporting": "analytics report reporting dashboard track tracking measure roi data numbers ga4",
};
const page = (s: (typeof services)[number]) => `[${s.name}](/services/${s.slug})`;

const entries: Entry[] = [
  ...services.flatMap((s) => [
    { keys: `${s.name} ${s.short} ${synonyms[s.slug]}`, text: `${s.promise} It includes ${s.delivers.slice(0, 4).map((d) => d.title.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())).join(", ")}.\n\nSee everything on the page: ${page(s)}.`, boost: 1.15 },
    { keys: s.what.q, text: `${s.what.a}\n\nMore: ${page(s)}.` },
    ...s.faqs.map((f) => ({ keys: f.q, text: `${f.a}\n\nMore: ${page(s)}.` })),
  ]),
  ...[...generalFaqs, ...homeFaqs].map((f) => ({ keys: f.q, text: f.a, boost: 1.1 })),
  { keys: "price prices pricing cost costs how much charge fee fees quote package packages expensive cheap", text: `${generalFaqs[2].a}\n\nTell us what you need on [the contact page](/contact) and we reply with questions or a time to talk.`, boost: 1.25 },
  { keys: "contact talk person human call phone email speak team someone meeting book consultation reach", text: "You can send the details through [the contact page](/contact), and a person will reply. If you prefer WhatsApp, use the WhatsApp tab above.", boost: 1.25 },
  { keys: "who founder founders owner started team experience experienced people behind agency company digitallitt vinay joshi years", text: `Digitallitt is run by an experienced team:\n${team.map((p) => `- ${[p.name, p.role].filter(Boolean).join(", ")}: ${p.years} years of experience`).join("\n")}\n\nMore on [the About page](/about).`, boost: 1.3 },
  { keys: "industry industries sector trade kind business work serve restaurant clinic hotel salon school real estate startup", text: `We work for many trades, among them: ${industries.map((i) => i.name.toLowerCase()).join(", ")}. Yours is not in the list? [Tell us about it](/contact).`, boost: 1.15 },
  { keys: "where located location office address hyderabad city area near me kukatpally madhapur hitec gachibowli secunderabad telangana india visit", text: `Digitallitt is from Hyderabad. We can work with your business anywhere in the city, for example in ${areas.slice(0, 2).join(", ")} or ${areas[2]}, and by phone and video everywhere else. To meet in person, ask for a time on [the contact page](/contact).`, boost: 1.2 },
  { keys: "why choose you different better reason trust digitallitt agency", text: `What you can hold us to:\n${clauses.map((c) => `- ${c.say} ${c.text}`).join("\n")}`, boost: 1.15 },
  { keys: "all services list offer what do you do help provide", text: `We work in four stages:\n${groups.map((g) => `- ${g.name}: ${services.filter((s) => s.group === g.name).map((s) => s.short).join(", ")}`).join("\n")}\n\nSee them all on [the services page](/services).`, boost: 1.2 },
  { keys: "clients portfolio case study studies examples results past work testimonials", text: "The projects on [Our Work](/work) are demonstration projects for invented businesses. They show how we work and are labelled as examples, not client results.", boost: 1.2 },
  { keys: "are you a robot bot ai real human chatgpt", text: "I'm an automated assistant. I answer from the content of this website. For anything else, a person will reply through [the contact page](/contact)." },
];

const stop = new Set("a an and are as at be but by can do does for from get have how i if in is it me my of on or our should that the their them they this to us was we what when which who why will with would you your need want like please about much there any some hi hello hey run new show make already just really tell give".split(" "));
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ers|er|ies|es|s|ed)$/, "") : w.length > 3 ? w.replace(/s$/, "") : w);
const words = (t: string) => [...new Set(t.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w && !stop.has(w)).map(stem))];

const index = entries.map((e) => ({ ...e, words: new Set(words(e.keys)) }));
const rarity = new Map<string, number>();
for (const e of index) for (const w of e.words) rarity.set(w, (rarity.get(w) ?? 0) + 1);

export function localAnswer(question: string): { text: string; found: boolean } {
  const plain = question.trim().toLowerCase();
  if (/^(hi|hello|hey|hola|namaste|good (morning|afternoon|evening))\b.{0,12}$/.test(plain)) return { found: true, text: "Hello! Ask me about any of our services, how we work or how to get started. What would you like to improve first?" };
  if (/^(thanks|thank you|ok|okay|great|perfect)\b.{0,20}$/.test(plain)) return { found: true, text: "You're welcome. If you would like to go further, [tell us about your business](/contact)." };
  const q = words(question);
  let best = { score: 0, text: "" };
  for (const e of index) {
    const shared = q.filter((w) => e.words.has(w));
    const score = (shared.reduce((n, w) => n + 1 / Math.sqrt(rarity.get(w)!), 0) * (e.boost ?? 1)) / Math.sqrt(9 + e.words.size);
    if (score > best.score) best = { score, text: e.text };
  }
  if (best.score > 0.045) return { found: true, text: best.text };
  return { found: false, text: "I don't have an answer to that here. You can ask the team through [the contact page](/contact), or try a question about websites, SEO, social media, ads or follow-up." };
}
