/**
 * Portfolio. No client has been supplied yet, so the only entries are demonstrations built around the
 * invented shop seen in the example interfaces. They are labelled as such everywhere they appear.
 * To publish real work, add entries with `demonstration: false` (see README, "Adding a case study").
 */
export type Project = {
  slug: string;
  client: string;
  title: string;
  summary: string;
  disciplines: string[];
  services: string[];
  demonstration: boolean;
  cover: string;
  coverAlt: string;
  /** height in the picture that stays in view when it is cropped wide, for example "62%" */
  coverAt?: string;
  tone: "persimmon" | "green" | "chalk";
  brief: string;
  approach: { title: string; text: string }[];
  gallery: { src: string; alt: string; wide?: boolean; at?: string }[];
  /** only ever filled with figures the client has approved for publication */
  results?: { value: string; label: string; source: string }[];
  quote?: { text: string; name: string; role: string };
};

export const projects: Project[] = [
  {
    slug: "demo-brand-identity",
    client: "Your Business",
    title: "A brand that starts with a bowl",
    summary: "Logo, color, packaging and guidelines for a homeware shop.",
    disciplines: ["Brand identity", "Packaging", "Guidelines"],
    services: ["branding-creative-design", "digital-strategy-consulting"],
    demonstration: true,
    cover: "/photos/p-pack.webp",
    coverAlt: "Packaging box, shopping bag, mug and business card carrying the demonstration brand's bowl-and-sun mark",
    coverAt: "74%",
    tone: "persimmon",
    brief: "Imagine a shop with loyal regulars, a tired sign and no two pieces of packaging that match. The products are distinctive. Nothing around them is.",
    approach: [
      { title: "One idea", text: "A bowl with a sun resting in it. It says handmade and everyday, and it can be drawn from two circles." },
      { title: "Three colors", text: "Kiln orange, bottle green from the existing shopfront, and the chalk white of unglazed clay." },
      { title: "One system", text: "The same mark, type and spacing on the sign, the box, the card and the website." },
    ],
    gallery: [
      { src: "/scenes/performance.webp", alt: "A framed poster that carries the finished identity, lit by three brass lamps", wide: true, at: "27%" },
      { src: "/photos/p-moon.webp", alt: "Chalk white moon jar on a plinth against deep green" },
      { src: "/photos/p-vase.webp", alt: "Green glazed vase on a sand backdrop" },
    ],
  },
  {
    slug: "demo-website",
    client: "Your Business",
    title: "A shop window that never closes",
    summary: "A responsive website built around the pieces and the people who make them.",
    disciplines: ["Website design", "Development", "Photography"],
    services: ["website-design-development", "content-creative-production"],
    demonstration: true,
    cover: "/photos/p-hero.webp",
    coverAlt: "Ceramic vases and bowls arranged on plinths against an orange backdrop",
    tone: "green",
    brief: "The shop has no website, so anyone who hears about it has to visit during opening hours to find out what it sells.",
    approach: [
      { title: "Lead with the work", text: "Large photography and very little text above the first scroll." },
      { title: "Answer the obvious", text: "Opening hours, location, delivery and care instructions within one tap of any page." },
      { title: "Make enquiring easy", text: "A four-field form for commissions, connected to the CRM." },
    ],
    gallery: [
      { src: "/photos/p-table.webp", alt: "Table laid with handmade plates, bowls and cups, seen from above", wide: true },
      { src: "/photos/p-cups.webp", alt: "Glazed cups in five colors" },
      { src: "/scenes/website.webp", alt: "The website on a laptop and a phone" },
    ],
  },
  {
    slug: "demo-launch-campaign",
    client: "Your Business",
    title: "Opening the kiln",
    summary: "A launch campaign that follows one firing from raw clay to finished range.",
    disciplines: ["Content", "Social", "Paid media"],
    services: ["social-media-marketing", "performance-marketing", "content-creative-production"],
    demonstration: true,
    cover: "/photos/p-shelf.webp",
    coverAlt: "The new range on wooden shelves: vases, bowls and cups in five glazes",
    tone: "chalk",
    brief: "A new range needs an audience before it needs a price list. The most interesting thing the shop does happens where nobody can see it.",
    approach: [
      { title: "Tell it in order", text: "Throwing, glazing, firing and opening the kiln, released over four weeks." },
      { title: "One shoot, many cuts", text: "A single studio day supplies the website, reels, search ads and email." },
      { title: "Bring people back", text: "Those who watched to the end are invited to the opening first." },
    ],
    gallery: [
      { src: "/scenes/marketing.webp", alt: "A phone playing the campaign video, surrounded by ceramic hearts", wide: true, at: "62%" },
      { src: "/photos/p-raw.webp", alt: "The same set before grading, with the studio visible around it" },
      { src: "/photos/p-cups.webp", alt: "Glazed cups from the new range" },
    ],
  },
];

export const projectBySlug = (s: string) => projects.find((p) => p.slug === s);
