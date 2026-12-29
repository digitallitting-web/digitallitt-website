export type ServiceGroup = "Build Your Brand" | "Increase Your Visibility" | "Generate Business" | "Automate Your Growth";

export type Service = {
  slug: string;
  name: string;
  /** compact name for menus and the ecosystem */
  short: string;
  group: ServiceGroup;
  chapter: string;
  /** one line for menus */
  line: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  /** the problem in the customer's words */
  signs: string[];
  delivers: { title: string; text: string }[];
  process: { title: string; text: string }[];
  measures: string[];
  faqs: { q: string; a: string }[];
  related: string[];
};

export const groups: { name: ServiceGroup; text: string }[] = [
  { name: "Build Your Brand", text: "Decide what you stand for, then look and sound like it everywhere." },
  { name: "Increase Your Visibility", text: "Show up in search, on maps and in the feeds your customers already use." },
  { name: "Generate Business", text: "Turn attention into enquiries you can trace back to their source." },
  { name: "Automate Your Growth", text: "Follow up on time, every time, and see what actually worked." },
];

export const services: Service[] = [
  {
    slug: "digital-strategy-consulting", name: "Digital Strategy & Consulting", short: "Strategy", group: "Build Your Brand", chapter: "digital-strategy",
    line: "A growth plan built around your numbers",
    title: "Know where growth will come from before you pay for it.",
    metaTitle: "Digital Strategy & Consulting", metaDescription: "Digital strategy from Digitallitt: business, audience and competitor research turned into a prioritised growth plan with budgets, channels and targets.",
    intro: "Most marketing waste starts before the first campaign. We look at your margins, your customers, your competitors and what you have already tried, then write a plan that says what to do first, what to leave until later and what to stop.",
    signs: ["You are spending on several channels and cannot say which one pays.", "Every supplier recommends the thing they sell.", "Growth has flattened and the reason is not obvious."],
    delivers: [
      { title: "Business and margin review", text: "Which products, locations and customers are worth growing, based on what they earn you." },
      { title: "Audience research", text: "Who buys, why they choose you, and what nearly stopped them." },
      { title: "Competitor map", text: "Where rivals are visible, what they promise and the gaps they leave." },
      { title: "Channel plan and budget", text: "What each channel is for, what it should cost and when to judge it." },
    ],
    process: [
      { title: "Listen", text: "Interviews with you, your sales team and a few real customers." },
      { title: "Audit", text: "Website, search, ads, social and sales data reviewed together." },
      { title: "Decide", text: "A working session where we agree priorities and trade-offs with you." },
      { title: "Plan", text: "A twelve-month roadmap with owners, budgets and checkpoints." },
    ],
    measures: ["Cost to win a customer", "Revenue by channel", "Payback period", "Share of plan delivered"],
    faqs: [
      { q: "Can we use the strategy without hiring you to run it?", a: "Yes. The plan is written so that your own team or another supplier can carry it out." },
      { q: "What do you need from us?", a: "Access to your analytics and ad accounts, basic sales figures and about four hours of your time across the project." },
    ],
    related: ["branding-creative-design", "analytics-reporting", "performance-marketing"],
  },
  {
    slug: "branding-creative-design", name: "Branding & Creative Design", short: "Branding", group: "Build Your Brand", chapter: "branding",
    line: "Logo, colour, type and packaging that belong together",
    title: "An identity people recognise before they read the name.",
    metaTitle: "Branding & Creative Design", metaDescription: "Brand identity from Digitallitt: logo, colour, typography, packaging, stationery and brand guidelines that keep every touchpoint consistent.",
    intro: "A brand is what makes a stranger trust you in the first few seconds. We design the whole system, from the mark on the sign to the box a customer opens at home, and document it so it stays consistent when other people use it.",
    signs: ["Your sign, website and packaging look like three different companies.", "Customers love the product but forget the name.", "You have outgrown a logo made in a hurry."],
    delivers: [
      { title: "Positioning and voice", text: "What you want to be known for, in words your team can use." },
      { title: "Logo and visual system", text: "Mark, colour, typography and layout that work from a favicon to a shopfront." },
      { title: "Print and packaging", text: "Stationery, labels, boxes, bags and signage, prepared for production." },
      { title: "Brand guidelines", text: "Clear rules with examples, plus files in every format you will need." },
    ],
    process: [
      { title: "Position", text: "Agree who the brand is for and what it should feel like." },
      { title: "Explore", text: "Distinct design routes shown on real items, not floating on white." },
      { title: "Refine", text: "One route developed, tested at every size and in one colour." },
      { title: "Roll out", text: "Guidelines, templates and supplier-ready artwork." },
    ],
    measures: ["Branded search volume", "Direct website visits", "Consistency across touchpoints", "Recall in customer interviews"],
    faqs: [
      { q: "Can you refresh our logo rather than replace it?", a: "Often that is the better choice. If your current mark has recognition, we keep what people remember and fix what does not work." },
      { q: "Who owns the files?", a: "You do, including editable source files, once the project is paid for." },
    ],
    related: ["website-design-development", "content-creative-production", "digital-strategy-consulting"],
  },
  {
    slug: "website-design-development", name: "Website Design & Development", short: "Website", group: "Build Your Brand", chapter: "website",
    line: "Fast, responsive sites designed to convert",
    title: "A website that earns its place in the sales team.",
    metaTitle: "Website Design & Development", metaDescription: "Website design and development by Digitallitt: fast, accessible, search-ready sites with clear journeys from first visit to enquiry or sale.",
    intro: "Your website is where every other channel sends people. We design it around the questions buyers ask, build it to load quickly on an ordinary phone and connect it to the tools that handle enquiries.",
    signs: ["Visitors arrive and leave without getting in touch.", "Pages are slow, especially on mobile.", "Changing a sentence means calling a developer."],
    delivers: [
      { title: "Structure and copy", text: "A sitemap and page content planned around what people search for and need to know." },
      { title: "Interface design", text: "Designed for phone and desktop separately, with a reusable component library." },
      { title: "Development", text: "Modern, accessible code with a content system your team can edit." },
      { title: "Launch and care", text: "Redirects, analytics, testing and ongoing maintenance." },
    ],
    process: [
      { title: "Map", text: "Agree goals, pages and the path to an enquiry." },
      { title: "Wireframe", text: "Get the order and the words right before the look." },
      { title: "Design", text: "Key pages in full detail, then the system behind them." },
      { title: "Build and test", text: "Real devices, real content, real connection speeds." },
    ],
    measures: ["Enquiry or checkout rate", "Core Web Vitals", "Organic landing pages", "Time to publish a change"],
    faqs: [
      { q: "Will we lose our search rankings when we relaunch?", a: "We map every old address to its new one and check search data before and after launch, which avoids most of the usual losses." },
      { q: "Which platform do you use?", a: "It depends on who will edit the site and what it must connect to. We explain the options and their running costs before you commit." },
    ],
    related: ["search-engine-optimization", "remarketing-conversion-optimization", "branding-creative-design"],
  },
  {
    slug: "content-creative-production", name: "Content Marketing & Creative Production", short: "Content", group: "Build Your Brand", chapter: "content",
    line: "Photography, video and writing with a purpose",
    title: "Pictures, films and words worth stopping for.",
    metaTitle: "Content Marketing & Creative Production", metaDescription: "Content marketing and production by Digitallitt: photography, short-form video, articles and campaign creative planned around what your audience needs.",
    intro: "Good content answers a question or starts a feeling. We plan it around your sales goals, shoot it properly and cut it into the formats each channel needs, so one day in the studio feeds weeks of publishing.",
    signs: ["You post when you remember to.", "Your product looks better in person than in pictures.", "Articles are written for search engines and read by nobody."],
    delivers: [
      { title: "Content strategy", text: "Themes, formats and a calendar linked to what you sell and when." },
      { title: "Photography", text: "Product, people and place, lit and styled to match the brand." },
      { title: "Video", text: "Brand films, product demonstrations and vertical edits for social." },
      { title: "Writing", text: "Articles, guides, emails and captions in a consistent voice." },
    ],
    process: [
      { title: "Plan", text: "Choose topics from customer questions and search demand." },
      { title: "Produce", text: "Shoot and write in batches to keep quality up and cost down." },
      { title: "Edit", text: "Grade, cut and size for every place it will appear." },
      { title: "Publish and learn", text: "Keep what works, retire what does not." },
    ],
    measures: ["Watch time and saves", "Organic traffic to articles", "Assets used per shoot day", "Enquiries assisted by content"],
    faqs: [
      { q: "Can you work with footage and photos we already have?", a: "Yes. We start by sorting what you have, then only shoot what is missing." },
      { q: "Do we need to appear on camera?", a: "No, though people respond well to owners and makers. If you are willing, we make it easy." },
    ],
    related: ["social-media-management", "branding-creative-design", "search-engine-optimization"],
  },
  {
    slug: "local-seo", name: "Local SEO & Google Business Profile Optimization", short: "Local SEO", group: "Increase Your Visibility", chapter: "local-visibility",
    line: "Be the answer when people search nearby",
    title: "When someone nearby is ready to buy, be on the map.",
    metaTitle: "Local SEO & Google Business Profile", metaDescription: "Local SEO by Digitallitt: Google Business Profile optimisation, reviews, local pages and citations that help nearby customers find you in Search and Maps.",
    intro: "Nearby searches come from people who are close to a decision. We make sure your profile is complete, accurate and active, and that your website supports it with pages for each place you serve.",
    signs: ["Competitors appear on the map and you do not.", "Opening hours or phone numbers are wrong somewhere online.", "Happy customers rarely leave a review."],
    delivers: [
      { title: "Business Profile optimisation", text: "Categories, services, photos, posts and questions, kept current." },
      { title: "Local landing pages", text: "Useful pages for each location or service area." },
      { title: "Citations", text: "Consistent name, address and phone details across directories." },
      { title: "Review programme", text: "A simple, policy-compliant way to ask for and answer reviews." },
    ],
    process: [
      { title: "Check", text: "Audit your profile, listings and map visibility by area." },
      { title: "Correct", text: "Fix wrong details and duplicates first." },
      { title: "Complete", text: "Add the information and pictures people look for." },
      { title: "Keep active", text: "Posts, reviews and updates every month." },
    ],
    measures: ["Calls and direction requests", "Map visibility by area", "Review count and response time", "Visits from local searches"],
    faqs: [
      { q: "We do not have a shopfront. Can this still work?", a: "Yes. Service-area businesses can have a profile without showing an address, as long as they meet Google's guidelines." },
      { q: "Can you remove a bad review?", a: "Only if it breaks the platform's rules. Otherwise a calm, useful reply does more for you than a deletion." },
    ],
    related: ["search-engine-optimization", "website-design-development", "social-media-management"],
  },
  {
    slug: "search-engine-optimization", name: "Search Engine Optimization", short: "SEO", group: "Increase Your Visibility", chapter: "seo",
    line: "Organic visibility that keeps working",
    title: "Earn the traffic you would otherwise have to rent.",
    metaTitle: "Search Engine Optimization (SEO)", metaDescription: "SEO by Digitallitt: technical fixes, keyword strategy, content and authority building for sustainable organic visibility. No guaranteed-ranking claims.",
    intro: "Search rewards sites that are easy to crawl, clear about what they offer and trusted by others. We work on all three, in the order that will help you soonest, and show you what changed and why.",
    signs: ["Your site ranks for your name and little else.", "Traffic fell after a redesign or an update.", "Paid ads are your only source of enquiries."],
    delivers: [
      { title: "Technical SEO", text: "Crawling, indexing, speed, structured data and internal links." },
      { title: "Keyword strategy", text: "Search terms grouped by intent and matched to pages." },
      { title: "Content optimisation", text: "New and improved pages that answer the search better." },
      { title: "Authority", text: "Relevant mentions and links earned through useful work." },
    ],
    process: [
      { title: "Diagnose", text: "Find what is holding the site back." },
      { title: "Prioritise", text: "Rank fixes by likely effect and effort." },
      { title: "Improve", text: "Ship changes every month, not one large report." },
      { title: "Review", text: "Compare against the baseline and adjust." },
    ],
    measures: ["Non-brand organic traffic", "Enquiries from organic search", "Keywords in striking distance", "Indexed, healthy pages"],
    faqs: [
      { q: "Can you guarantee a number one ranking?", a: "No, and neither can anyone else. Search engines decide rankings. We commit to the work, the reasoning and honest reporting." },
      { q: "How long does it take?", a: "Technical fixes can show within weeks. Competitive terms usually take several months of steady work." },
    ],
    related: ["local-seo", "content-creative-production", "website-design-development"],
  },
  {
    slug: "social-media-management", name: "Social Media Management", short: "Social management", group: "Increase Your Visibility", chapter: "social-ecosystem",
    line: "A consistent presence on the right platforms",
    title: "Recognisably you, on every platform that matters.",
    metaTitle: "Social Media Management", metaDescription: "Social media management by Digitallitt: platform strategy, content calendars, publishing and community management with one consistent brand voice.",
    intro: "You do not need to be everywhere. You need to be reliable where your customers already are. We choose the platforms, plan the calendar, publish the work and answer the comments.",
    signs: ["Your last post was some time ago.", "Each platform looks like a different business.", "Messages go unanswered for days."],
    delivers: [
      { title: "Platform plan", text: "Which networks to use, what each is for and which to leave alone." },
      { title: "Monthly calendar", text: "Posts, reels and stories approved in one go." },
      { title: "Publishing", text: "Formatted natively for each platform rather than cross-posted." },
      { title: "Community", text: "Replies, moderation and handover of sales questions." },
    ],
    process: [
      { title: "Choose", text: "Pick platforms by audience, not fashion." },
      { title: "Set up", text: "Profiles, templates and tone of voice." },
      { title: "Publish", text: "A steady rhythm you can sustain." },
      { title: "Reply", text: "Conversations handled within agreed hours." },
    ],
    measures: ["Reach among target audience", "Saves and shares", "Response time", "Profile actions"],
    faqs: [
      { q: "Do we approve posts before they go out?", a: "Yes. You see the calendar in advance and can change anything." },
      { q: "What if someone complains publicly?", a: "We agree an escalation plan at the start, so the right person answers quickly." },
    ],
    related: ["social-media-marketing", "content-creative-production", "performance-marketing"],
  },
  {
    slug: "social-media-marketing", name: "Social Media Marketing", short: "Social marketing", group: "Increase Your Visibility", chapter: "social-growth",
    line: "Campaigns that grow a real community",
    title: "From people who scroll past to people who come back.",
    metaTitle: "Social Media Marketing", metaDescription: "Social media marketing by Digitallitt: campaigns, creator partnerships and community growth that turn viewers into engaged customers.",
    intro: "Management keeps the lights on. Marketing makes something happen. We run campaigns with a clear aim, from launching a range to filling an event, and build the audience around them.",
    signs: ["You post regularly and nothing moves.", "Followers grow but sales do not.", "You have a launch coming and no audience warmed up."],
    delivers: [
      { title: "Campaign concepts", text: "Ideas with a hook, a format and a reason to share." },
      { title: "Creator partnerships", text: "People your audience already trusts, properly briefed and disclosed." },
      { title: "Community programmes", text: "Series, groups and events that give people a reason to return." },
      { title: "Audience insight", text: "What your followers respond to and what to make next." },
    ],
    process: [
      { title: "Aim", text: "One objective and one number per campaign." },
      { title: "Create", text: "A lead idea adapted for each format." },
      { title: "Amplify", text: "Creators, community and paid support where it helps." },
      { title: "Learn", text: "Carry the best ideas into the next campaign." },
    ],
    measures: ["Engaged reach", "Follower quality", "Traffic and enquiries from social", "Campaign cost per result"],
    faqs: [
      { q: "How is this different from social media management?", a: "Management is the everyday presence. Marketing is time-limited campaigns with a specific goal. Many clients use both." },
      { q: "Do you buy followers?", a: "Never. Bought followers do not buy from you and they damage your reach." },
    ],
    related: ["social-media-management", "performance-marketing", "content-creative-production"],
  },
  {
    slug: "performance-marketing", name: "Performance Marketing", short: "Paid media", group: "Generate Business", chapter: "performance-marketing",
    line: "Meta, Google, YouTube and display, managed to a target",
    title: "Advertising with a cost per customer, not a hope.",
    metaTitle: "Performance Marketing", metaDescription: "Performance marketing by Digitallitt: Google, Meta, YouTube and display campaigns managed to clear cost-per-lead and return targets.",
    intro: "Paid media can bring results quickly, and waste money just as fast. We set up tracking first, agree what a lead is worth to you, then move budget towards what brings in customers.",
    signs: ["You boosted some posts and hoped.", "Reports talk about clicks but not customers.", "Cost per lead keeps climbing."],
    delivers: [
      { title: "Search and shopping ads", text: "Appear when people are looking for what you sell." },
      { title: "Paid social", text: "Meta and other networks, with creative made for the feed." },
      { title: "Video and display", text: "YouTube and display placements that build demand." },
      { title: "Creative testing", text: "New hooks and formats tried every month." },
    ],
    process: [
      { title: "Track", text: "Conversion tracking tested before money is spent." },
      { title: "Launch", text: "A small number of focused campaigns." },
      { title: "Optimise", text: "Weekly changes to bids, audiences and creative." },
      { title: "Scale", text: "Raise budgets only where the numbers hold." },
    ],
    measures: ["Cost per qualified lead", "Return on ad spend", "Conversion rate", "Share of spend on winning ads"],
    faqs: [
      { q: "What budget do we need?", a: "Enough to gather a meaningful number of conversions each month. We work that out from your market and margins before you commit." },
      { q: "Who owns the ad accounts?", a: "You do. We work inside your accounts, so the data and history stay with you." },
    ],
    related: ["remarketing-conversion-optimization", "lead-generation", "analytics-reporting"],
  },
  {
    slug: "remarketing-conversion-optimization", name: "Remarketing & Conversion Rate Optimization", short: "Conversion", group: "Generate Business", chapter: "remarketing-cro",
    line: "More customers from the visitors you have",
    title: "You already paid for the click. Make it count.",
    metaTitle: "Remarketing & Conversion Rate Optimization", metaDescription: "Remarketing and CRO by Digitallitt: landing page testing, simpler forms and considerate remarketing that turn more existing traffic into enquiries.",
    intro: "Most visitors are not ready on the first visit. We remove the friction that stops the ones who are, and give the others a good reason to come back.",
    signs: ["Traffic is up and enquiries are flat.", "People start your form and give up.", "The same ad follows people around for weeks."],
    delivers: [
      { title: "Conversion audit", text: "Analytics, recordings and interviews to find where people drop out." },
      { title: "A/B testing", text: "Controlled tests on pages, offers and calls to action." },
      { title: "Form simplification", text: "Fewer fields, clearer errors, better follow-up." },
      { title: "Remarketing", text: "Consent-aware campaigns with sensible frequency limits." },
    ],
    process: [
      { title: "Observe", text: "Watch what visitors do before guessing why." },
      { title: "Hypothesise", text: "State what should change and by how much." },
      { title: "Test", text: "Run it long enough to trust the answer." },
      { title: "Roll out", text: "Keep winners, record what we learned." },
    ],
    measures: ["Conversion rate by source", "Form completion", "Revenue per visitor", "Return visits that convert"],
    faqs: [
      { q: "Do we have enough traffic for A/B testing?", a: "Not always. On quieter sites we use customer interviews and before-and-after measurement instead." },
      { q: "Is remarketing allowed under privacy rules?", a: "Yes, with consent and a clear way to opt out. We set that up with you." },
    ],
    related: ["performance-marketing", "website-design-development", "lead-generation"],
  },
  {
    slug: "lead-generation", name: "Lead Generation", short: "Lead generation", group: "Generate Business", chapter: "lead-generation",
    line: "Qualified enquiries, captured and routed",
    title: "Every enquiry captured, sorted and sent to the right person.",
    metaTitle: "Lead Generation", metaDescription: "Lead generation by Digitallitt: channels, landing pages, forms and qualification joined into one system that delivers leads your sales team wants.",
    intro: "A lead is only useful if someone acts on it. We join your ads, website, social and phone enquiries into one system, agree what a good lead looks like and send it to the person who can close it.",
    signs: ["Enquiries arrive in five different inboxes.", "Sales says the leads are poor and marketing disagrees.", "Nobody knows where last month's best customer came from."],
    delivers: [
      { title: "Lead definition", text: "Agreed criteria for what counts and who handles it." },
      { title: "Landing pages and offers", text: "A clear exchange: something useful for a contact detail." },
      { title: "Capture and routing", text: "Forms, chat and calls connected to your CRM." },
      { title: "Source tracking", text: "Every lead stamped with where it came from." },
    ],
    process: [
      { title: "Define", text: "Agree lead quality with sales." },
      { title: "Build", text: "Offer, page, form and thank-you journey." },
      { title: "Drive", text: "Traffic from the channels that fit." },
      { title: "Refine", text: "Feed sales outcomes back into targeting." },
    ],
    measures: ["Qualified leads per month", "Cost per qualified lead", "Lead-to-customer rate", "Time to first response"],
    faqs: [
      { q: "Do you sell lead lists?", a: "No. We generate enquiries from people who chose to contact you." },
      { q: "Can you work with our existing CRM?", a: "Usually, yes. If it cannot receive leads automatically, we will tell you what that would take." },
    ],
    related: ["crm-marketing-automation", "performance-marketing", "remarketing-conversion-optimization"],
  },
  {
    slug: "crm-marketing-automation", name: "CRM & Marketing Automation", short: "CRM & automation", group: "Automate Your Growth", chapter: "crm-automation",
    line: "Follow-up that happens on time, every time",
    title: "The follow\u2060-\u2060up you always meant to send.",
    metaTitle: "CRM & Marketing Automation", metaDescription: "CRM and marketing automation by Digitallitt: pipelines, lead scoring, email and consent-based WhatsApp follow-ups, and sales notifications.",
    intro: "Opportunities are lost in the gaps between people. We set up a pipeline your team will use, automate the routine messages and make sure a person steps in when it matters.",
    signs: ["Leads go cold while someone is on holiday.", "Your pipeline lives in a spreadsheet or in someone's head.", "New customers hear nothing after they pay."],
    delivers: [
      { title: "Pipeline setup", text: "Stages that match how you really sell." },
      { title: "Automated follow-up", text: "Email and opt-in WhatsApp messages triggered by behaviour." },
      { title: "Lead scoring and alerts", text: "The right salesperson told at the right moment." },
      { title: "Onboarding journeys", text: "A good first month for every new customer." },
    ],
    process: [
      { title: "Map", text: "Draw today's process, including the messy parts." },
      { title: "Simplify", text: "Remove steps before automating them." },
      { title: "Automate", text: "Build, test and switch on one workflow at a time." },
      { title: "Train", text: "Your team runs it, with us on call." },
    ],
    measures: ["Response time", "Stage-to-stage conversion", "Follow-ups completed", "Repeat purchases"],
    faqs: [
      { q: "Will customers feel they are talking to a robot?", a: "Not if it is done well. We automate reminders and confirmations and leave real conversations to people." },
      { q: "Do customers have to agree to WhatsApp messages?", a: "Yes. We only message people who have opted in, and every sequence has an easy way to stop." },
    ],
    related: ["lead-generation", "analytics-reporting", "remarketing-conversion-optimization"],
  },
  {
    slug: "analytics-reporting", name: "Analytics, Reporting & Growth Optimization", short: "Analytics", group: "Automate Your Growth", chapter: "analytics",
    line: "One view of spend, leads and revenue",
    title: "One honest picture of what is working.",
    metaTitle: "Analytics, Reporting & Growth Optimization", metaDescription: "Marketing analytics by Digitallitt: tracking, dashboards and attribution that connect marketing spend to leads, sales and revenue.",
    intro: "If every platform claims the same sale, nobody is right. We set up clean tracking, join it to your sales data and report in plain language, with a recommendation attached to every number.",
    signs: ["Platform reports add up to more sales than you made.", "The monthly report is long and changes nothing.", "You suspect tracking broke and cannot tell when."],
    delivers: [
      { title: "Tracking setup", text: "Consent-aware measurement, tested and documented." },
      { title: "Dashboards", text: "Marketing, leads and revenue in one place." },
      { title: "Attribution", text: "A sensible view of what each channel contributes." },
      { title: "Monthly review", text: "What happened, why, and what we will change." },
    ],
    process: [
      { title: "Audit", text: "Check what is tracked and what is wrong." },
      { title: "Connect", text: "Join website, ad, CRM and sales data." },
      { title: "Report", text: "Build the view you will actually open." },
      { title: "Act", text: "Turn findings into next month's work." },
    ],
    measures: ["Marketing return on investment", "Data accuracy against sales records", "Decisions made per review", "Forecast accuracy"],
    faqs: [
      { q: "Can we keep our current reporting tools?", a: "Yes, if they do the job. We only recommend a change when it saves money or answers a question you cannot answer today." },
      { q: "How do you handle privacy?", a: "We measure with consent, collect only what is needed and document it for your privacy notice." },
    ],
    related: ["digital-strategy-consulting", "performance-marketing", "crm-marketing-automation"],
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
export const byGroup = (g: ServiceGroup) => services.filter((s) => s.group === g);

/** nodes of the interactive ecosystem, in the order the journey introduces them */
export const ecosystem: { name: string; text: string; slugs: string[]; feeds: string }[] = [
  { name: "Strategy & Branding", text: "Sets the direction and the look that everything else follows.", slugs: ["digital-strategy-consulting", "branding-creative-design"], feeds: "Gives every channel one message." },
  { name: "SEO & Local SEO", text: "Puts you in front of people who are already searching.", slugs: ["search-engine-optimization", "local-seo"], feeds: "Sends ready-to-buy visitors to the website." },
  { name: "Website Development", text: "The place where every channel lands and every enquiry starts.", slugs: ["website-design-development"], feeds: "Turns visits into enquiries." },
  { name: "Content & Creative Production", text: "The photography, film and writing the other channels run on.", slugs: ["content-creative-production"], feeds: "Supplies search, social and ads." },
  { name: "Social Media Marketing", text: "Keeps you familiar between purchases and builds a community.", slugs: ["social-media-management", "social-media-marketing"], feeds: "Warms up audiences for ads." },
  { name: "Performance Marketing", text: "Buys attention where it pays back.", slugs: ["performance-marketing"], feeds: "Brings measured traffic to landing pages." },
  { name: "Lead Generation & CRO", text: "Captures more of the interest you have already earned.", slugs: ["lead-generation", "remarketing-conversion-optimization"], feeds: "Hands qualified leads to the CRM." },
  { name: "CRM & Automation", text: "Follows up, reminds and moves each lead forward.", slugs: ["crm-marketing-automation"], feeds: "Reports which leads became customers." },
  { name: "Analytics & Reporting", text: "Shows what worked and tells strategy what to do next.", slugs: ["analytics-reporting"], feeds: "Closes the loop back to strategy." },
];
