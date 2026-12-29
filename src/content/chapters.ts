export type Chapter = {
  id: string;
  /** short label for the chapter navigation */
  nav: string;
  service: string;
  title: string;
  body: string;
  /** slug of the service page this chapter leads to */
  slug?: string;
  /** what the section plays when it is reached: first moment, last moment (as parts of the chapter, 0..1) and how many seconds it takes */
  play: [from: number, to: number, seconds: number];
  /** where the copy sits; the camera frames the action in the space that is left */
  align: "hero" | "left" | "right" | "finale";
  /** what the scene shows, for people who cannot see it */
  alt: string;
  /** shown under the scene whenever it contains demonstration data */
  note?: string;
};

export const chapters: Chapter[] = [
  {
    id: "physical-business",
    nav: "The business",
    service: "The beginning of the journey",
    title: "Every Great Business Deserves to Be Discovered.",
    body: "You built the business. We build the digital ecosystem that helps it grow.",
    play: [0.47, 0.62, 5],
    align: "hero",
    alt: "A high street at dusk. On the left, a small shop with a sign reading Your Business, its owner standing outside. On the right, the illuminated Digitallitt building.",
  },
  {
    id: "digital-strategy",
    nav: "Strategy",
    service: "Digital Strategy & Consulting",
    title: "Your Vision. Our Strategy.",
    body: "We understand your business, audience, competition, and goals before building a customized growth strategy.",
    slug: "digital-strategy-consulting",
    play: [-0.26, 0.86, 12],
    align: "left",
    alt: "The owner walks from the shop to Digitallitt. The doors open and a strategy team maps the business, its audience, its competition and its goals on a wall-sized screen.",
  },
  {
    id: "branding",
    nav: "Branding",
    service: "Branding & Creative Design",
    title: "Make Your Business Impossible to Ignore.",
    body: "Build a memorable identity that communicates credibility, consistency, and value.",
    slug: "branding-creative-design",
    play: [0.04, 0.86, 8],
    align: "left",
    alt: "The old shop sign breaks apart and is redrawn as a new logo with its own colours, typeface, stationery, packaging and brand guidelines.",
  },
  {
    id: "local-visibility",
    nav: "Local SEO",
    service: "Local SEO & Google Business Profile Optimization",
    title: "Be Found Where Your Customers Are.",
    body: "Increase your visibility in local searches, Maps, and location-based customer discovery.",
    slug: "local-seo",
    play: [0.02, 0.9, 8.5],
    align: "left",
    alt: "A customer searches for handmade homeware nearby. A business profile with photos, opening hours and directions appears, and a pin drops on a local map.",
    note: "Illustrative interface with demonstration data.",
  },
  {
    id: "seo",
    nav: "SEO",
    service: "Search Engine Optimization",
    title: "Don't Just Exist. Get Discovered.",
    body: "Build sustainable organic visibility through technical SEO, content strategy, keyword optimization, and search authority.",
    slug: "search-engine-optimization",
    play: [0.04, 0.73, 8],
    align: "left",
    alt: "The business starts seventh in a list of search results. As technical, content and authority work is completed it climbs to the top.",
    note: "Illustrative growth objective. No agency can guarantee a search ranking.",
  },
  {
    id: "website",
    nav: "Website",
    service: "Website Design & Development",
    title: "Turn Your Digital Presence Into an Experience.",
    body: "We create fast, responsive, visually engaging websites designed to turn visitors into customers.",
    slug: "website-design-development",
    play: [0.06, 0.9, 8],
    align: "left",
    alt: "The top result is clicked and opens a website that assembles from wireframe to finished design, then appears on a laptop, a tablet and a phone.",
  },
  {
    id: "content",
    nav: "Content",
    service: "Content Marketing & Creative Production",
    title: "Create Content That Makes People Stop.",
    body: "Strategic storytelling, professional visuals, and compelling content that capture attention and build trust.",
    slug: "content-creative-production",
    play: [0.05, 0.75, 8.5],
    align: "left",
    alt: "A product photography studio. A raw frame is graded into a finished picture, cut into a short video and scheduled on a content calendar.",
  },
  {
    id: "social-ecosystem",
    nav: "Social presence",
    service: "Social Media Management",
    title: "One Brand. Everywhere Your Audience Is.",
    body: "Build a consistent, recognizable, and engaging presence across the platforms that matter to your business.",
    slug: "social-media-management",
    play: [0.04, 0.95, 7.5],
    align: "left",
    alt: "The social links in the website footer open into five phones, each showing the same brand on a different platform with content made for it.",
    note: "Platform-inspired interfaces, shown for illustration. No partnership or endorsement is implied.",
  },
  {
    id: "social-growth",
    nav: "Engagement",
    service: "Social Media Marketing",
    title: "Turn Attention Into Connection.",
    body: "Reach the right audience, build meaningful relationships, and transform passive viewers into an engaged community.",
    slug: "social-media-marketing",
    play: [0.08, 0.88, 7],
    align: "left",
    alt: "One video reaches more and more people. Views, comments, saves and followers rise while a community lights up around the phone.",
    note: "Demonstration figures, not client results.",
  },
  {
    id: "performance-marketing",
    nav: "Paid media",
    service: "Performance Marketing",
    title: "Reach the Right People. At the Right Moment.",
    body: "Data-driven advertising campaigns built to generate qualified traffic, leads, and measurable business results.",
    slug: "performance-marketing",
    play: [0.02, 0.9, 8.5],
    align: "left",
    alt: "A sponsored post becomes search, video and display ads that travel to matching audience groups, while a campaign dashboard reports impressions, clicks, cost per lead and return.",
    note: "Demonstration figures, not client results.",
  },
  {
    id: "remarketing-cro",
    nav: "Conversion",
    service: "Remarketing & Conversion Rate Optimization",
    title: "Make Every Click Count.",
    body: "Turn more of your existing traffic into meaningful business opportunities.",
    slug: "remarketing-conversion-optimization",
    play: [0.03, 0.9, 9],
    align: "left",
    alt: "Two versions of a landing page are tested. Visitors who leave are brought back by a reminder ad, and one returns to complete a shorter form.",
    note: "Demonstration figures, not client results.",
  },
  {
    id: "lead-generation",
    nav: "Leads",
    service: "Lead Generation",
    title: "From Interest to Opportunity.",
    body: "Connect your marketing channels to a structured system for capturing and managing qualified leads.",
    slug: "lead-generation",
    play: [0.03, 0.7, 7.5],
    align: "left",
    alt: "A customer fills in an enquiry form. On submission it folds into a glowing lead card that travels along a line of light towards the CRM.",
  },
  {
    id: "crm-automation",
    nav: "CRM",
    service: "CRM & Automation",
    title: "Never Let an Opportunity Slip Away.",
    body: "Connect marketing and sales with intelligent workflows that help nurture leads, improve response times, and increase conversion opportunities.",
    slug: "crm-marketing-automation",
    play: [0.05, 0.9, 10],
    align: "left",
    alt: "The lead card moves across a sales pipeline from new lead to converted, triggering an instant reply, a consent-based WhatsApp message, a sales notification and an appointment.",
    note: "Demonstration workflow. WhatsApp follow-ups are only sent to people who opt in.",
  },
  {
    id: "analytics",
    nav: "Analytics",
    service: "Analytics, Reporting & Growth Optimization",
    title: "Growth You Can Actually Measure.",
    body: "Understand what's working, identify new opportunities, and continuously improve your marketing performance.",
    slug: "analytics-reporting",
    play: [0.03, 0.78, 8],
    align: "left",
    alt: "Search, social, advertising, website and sales data flow into one dashboard that shows investment, leads, conversions and revenue together.",
    note: "Demonstration figures, not client results.",
  },
  {
    id: "transformation",
    nav: "Transformed",
    service: "The complete transformation",
    title: "Not Just Marketing. Complete Business Growth.",
    body: "From building your brand to converting your customers, Digitallitt connects every part of your digital journey.",
    play: [0.2, 1, 7.5],
    align: "finale",
    alt: "Back on the street, the same shop has a new illuminated sign, full windows and customers outside. A line of light in the paving connects it to Digitallitt, and every service circles above it.",
  },
];

export const LAST = chapters.length - 1;
