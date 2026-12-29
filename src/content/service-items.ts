/** What each deliverable contains (four per service, in the order of `delivers`), and what the example on the page shows. */
export const items: Record<string, { lists: [string[], string[], string[], string[]]; demo: { title: string; text: string } }> = {
  "digital-strategy-consulting": {
    lists: [["Margins and customer value", "Past campaigns and spend", "Sales process and capacity"], ["Customer interviews", "Search and social research", "Needs, doubts and triggers"], ["Offers and positioning", "Search and ad presence", "Gaps you can own"], ["Channels in order of priority", "Budget for each quarter", "Targets and checkpoints"]],
    demo: { title: "A plan you can read in five minutes", text: "Findings go on the wall first: who buys, who else they consider and what has already been tried. The route from today to the goal comes out of those notes." },
  },
  "branding-creative-design": {
    lists: [["Brand promise", "Tone of voice", "Key messages"], ["Logo set for every size", "Colors and typefaces", "Icons and photo style"], ["Cards and stationery", "Boxes, bags and labels", "Signs and vehicles"], ["Rules with examples", "Templates for your team", "Files for print and screen"]],
    demo: { title: "A logo drawn from simple shapes", text: "The example mark is built from two circles and one cut. A logo this simple stays recognizable on a shop sign, a stamp and a 16-pixel browser tab." },
  },
  "website-design-development": {
    lists: [["Sitemap and page plans", "Search-ready page text", "Calls to action"], ["Phone and desktop layouts", "Clickable prototype", "Accessible colors and type"], ["Fast, secure pages", "Editing system for your team", "Forms, booking and payments"], ["Testing on real devices", "Redirects from the old site", "Updates and backups"]],
    demo: { title: "One website that fits every screen", text: "The same page rearranges itself from a wide monitor to a phone. The offer, the proof and the next step stay visible at every size." },
  },
  "content-creative-production": {
    lists: [["Topics your customers ask about", "Monthly publishing plan", "Goals for every piece"], ["Products and places", "Teams at work", "Edits for web and print"], ["Reels and shorts", "Product films", "Captions and cut-downs"], ["Articles and guides", "Website and email copy", "Captions and scripts"]],
    demo: { title: "From raw frame to finished film", text: "The edit starts with the first two seconds, because that is where people decide to stay. Color, captions and formats for each platform follow." },
  },
  "search-engine-optimization": {
    lists: [["Crawling and indexing", "Speed and mobile use", "Structured data"], ["Terms buyers really use", "Search intent for each page", "Gaps against competitors"], ["Titles, headings and answers", "New pages and guides", "Internal links"], ["Mentions and links worth having", "Digital PR", "Author and brand trust"]],
    demo: { title: "Climbing one useful page at a time", text: "The example business moves up as its page answers the search better than the pages above it. It illustrates the objective. No agency can guarantee a position." },
  },
  "local-seo": {
    lists: [["Categories and services", "Photos, posts and offers", "Questions and answers"], ["A page for each area", "Directions and opening hours", "Local proof and photos"], ["Name, address and phone checks", "Directory listings", "Duplicate clean-up"], ["Simple request links", "Reply templates", "Monthly review summary"]],
    demo: { title: "The shop someone nearby finds first", text: "A complete profile gives people what they need in one look: opening hours, photos, reviews, directions and a button to call." },
  },
  "social-media-management": {
    lists: [["Platform choice", "Content themes", "Voice and reply rules"], ["Posts planned a month ahead", "One approval for you", "Room for news and events"], ["Design and captions", "Best times for your audience", "Stories, reels and posts"], ["Replies to comments", "Direct messages passed on", "Problems flagged early"]],
    demo: { title: "A profile that looks like one brand", text: "Every post follows the same colors, framing and voice, so a visitor understands the business from the grid alone." },
  },
  "social-media-marketing": {
    lists: [["One idea for each goal", "Formats for every platform", "Launch calendar"], ["Shortlist by audience fit", "Briefs and agreements", "Usage rights and disclosure"], ["Challenges and live sessions", "Customer stories", "Loyal follower offers"], ["What people save and share", "Comments and questions", "Learnings for the next round"]],
    demo: { title: "A reel that earns its next second", text: "Short scenes, one clear subject and a reason to respond. Comments and saves tell us more about interest than views do." },
  },
  "performance-marketing": {
    lists: [["Keywords with buying intent", "Shopping feeds", "Negative keyword lists"], ["Instagram and Facebook ads", "LinkedIn for B2B", "Audiences from your own data"], ["YouTube campaigns", "Display placements", "Reach and frequency limits"], ["New headlines and images", "One change per test", "Budget moved to winners"]],
    demo: { title: "Every ad judged on the same number", text: "The dashboard compares campaigns on cost per lead. Budget moves from the ads that only get clicks to the ads that bring enquiries." },
  },
  "remarketing-conversion-optimization": {
    lists: [["Visitor recordings and heatmaps", "Drop-off points", "Speed and clarity checks"], ["One question per test", "Enough visitors to trust it", "Written results"], ["Fewer fields", "Clear error messages", "Autofill and phone keyboards"], ["Audiences by interest", "Limits on how often ads show", "Buyers left out"]],
    demo: { title: "Two pages, one winner", text: "Half of the visitors see the current page and half see a shorter one. The version that brings more enquiries stays, and the next question gets tested." },
  },
  "lead-generation": {
    lists: [["Ideal customer profile", "Qualifying questions", "Rules agreed with sales"], ["Pages for each offer", "Guides, demos and quotes", "Chat and call options"], ["Forms, calls and messages", "Instant alerts", "Assigned to the right person"], ["Channel and campaign for each lead", "Call tracking", "Monthly quality review"]],
    demo: { title: "A short form that sorts itself", text: "A few fields are enough to tell a good lead from a poor one. The enquiry lands in the right inbox with its source attached." },
  },
  "crm-marketing-automation": {
    lists: [["Stages that match your sales", "Import and clean-up", "Fields people really fill in"], ["Instant replies", "Reminders by email or WhatsApp", "Tasks for your team"], ["Points for real interest", "Alerts for hot leads", "Quiet leads brought back"], ["Welcome messages", "Review requests", "Renewals and repeat orders"]],
    demo: { title: "Every lead has a next step", text: "The enquiry moves from new to won, and each stage triggers the message or task that belongs to it. WhatsApp messages only go to people who opted in." },
  },
  "analytics-reporting": {
    lists: [["Website and ad events", "Calls and forms", "Consent handled properly"], ["One page for the owner", "Detail for the team", "Updated automatically"], ["First and last touch", "Spend joined to sales", "Limits explained"], ["What changed and why", "What we stop doing", "Next month's priorities"]],
    demo: { title: "Where people drop out, and why", text: "The funnel shows how many people reach each step from first visit to sale. The biggest drop is usually the best place to work next." },
  },
};
