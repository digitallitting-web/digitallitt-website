/** Everything a service page needs beyond the summary in services.ts. Keyed by slug. */
export type ServiceDetail = {
  /** headline and sentence from the brand brief */
  headline: string;
  promise: string;
  metaTitle: string;
  metaDescription: string;
  /** a plain definition, written to be quoted by search engines and assistants */
  what: { q: string; a: string };
  fit: string;
  starts: string;
  keep: string;
  moreFaqs: { q: string; a: string }[];
};

export const details: Record<string, ServiceDetail> = {
  "digital-strategy-consulting": {
    headline: "Your Vision. Our Strategy.",
    promise: "We understand your business, audience, competition, and goals before building a customized growth strategy.",
    metaTitle: "Digital Marketing Consultant in Hyderabad",
    metaDescription: "A digital marketing strategy built on your margins, customers and competitors: a prioritized growth plan with channels, budgets and checkpoints from Digitallitt.",
    what: { q: "What is a digital marketing strategy?", a: "A digital marketing strategy is a written plan that decides which customers to go after, which channels to use, what to spend and how success will be judged. It puts the work in order, so that money goes first to the things most likely to bring customers." },
    fit: "Owners spending on marketing without a clear plan", starts: "A conversation about your numbers and goals", keep: "The full plan, written for any team to run",
    moreFaqs: [
      { q: "How is a strategy different from a marketing plan?", a: "The strategy decides who you are for and where you will compete. The plan lists the tasks, dates and budgets that follow from it. You receive both." },
      { q: "Do you work with new businesses?", a: "Yes. For a new business we rely more on customer interviews, competitor research and small tests, because there is less history to learn from." },
    ],
  },
  "branding-creative-design": {
    headline: "Make Your Business Impossible to Ignore.",
    promise: "Build a memorable identity that communicates credibility, consistency, and value.",
    metaTitle: "Branding & Logo Design in Hyderabad",
    metaDescription: "Brand identity design by Digitallitt: logo, colors, typography, packaging, stationery and brand guidelines that make every touchpoint look like you.",
    what: { q: "What does a brand identity include?", a: "A brand identity is the set of things people recognize you by: your logo, colors, typefaces, photography style, tone of voice and the way they are used on signs, packaging, websites and social posts. Guidelines keep it consistent when other people use it." },
    fit: "Businesses whose look no longer matches their quality", starts: "Agreeing what you want to be known for", keep: "Editable source files and brand guidelines",
    moreFaqs: [
      { q: "How many logo options will we see?", a: "We show a small number of distinct routes on real items such as your sign, packaging and website, then develop the one you choose." },
      { q: "Do you design packaging and signage too?", a: "Yes. We prepare artwork for boxes, labels, bags, vehicles and shopfronts, and we can talk to your printer or sign maker directly." },
    ],
  },
  "website-design-development": {
    headline: "Turn Your Digital Presence Into an Experience.",
    promise: "We create fast, responsive, visually engaging websites designed to turn visitors into customers.",
    metaTitle: "Website Design Company in Hyderabad",
    metaDescription: "Fast, mobile-friendly website design and development by Digitallitt. Clear journeys, search-ready pages and forms connected to the tools you already use.",
    what: { q: "What makes a business website effective?", a: "An effective business website loads quickly on a phone, says what you do within a few seconds, answers the questions buyers ask and makes the next step obvious. It is easy for search engines to read and easy for your own team to update." },
    fit: "Businesses whose site gets visits but few enquiries", starts: "Mapping what your customers need to find", keep: "The website, its content and its accounts",
    moreFaqs: [
      { q: "Will the website work well on mobile phones?", a: "Yes. We design the phone layout on its own rather than shrinking the desktop one, and we test on real devices with ordinary connections." },
      { q: "Can we update the website ourselves?", a: "Yes. You get a content system for text, images and pages, with a short training session and written notes." },
      { q: "How long does a new website take?", a: "A small business site usually takes a few weeks once the texts and photos are agreed, and a shop or a booking site takes longer. You get a schedule with the written scope, and you can follow progress on a private link." },
    ],
  },
  "content-creative-production": {
    headline: "Create Content That Makes People Stop.",
    promise: "Strategic storytelling, professional visuals, and compelling content that capture attention and build trust.",
    metaTitle: "Content & Video Production in Hyderabad",
    metaDescription: "Content marketing by Digitallitt: product photography, short video, articles and campaign creative planned around your customers' questions and your sales goals.",
    what: { q: "What is content marketing?", a: "Content marketing means publishing useful or interesting material, such as articles, photographs, videos and guides, so that people find you, trust you and remember you when they are ready to buy. It supports search, social media and advertising at the same time." },
    fit: "Brands that look better in person than online", starts: "Your customers' most common questions", keep: "Finished files in every size you need",
    moreFaqs: [
      { q: "How much content do we need each month?", a: "Less than most people expect. A few strong pieces, reused properly across channels, usually do more than daily posts made in a hurry." },
      { q: "Can you make content in Telugu?", a: "Yes, in Telugu, English or a mix of both, the way your customers talk. We agree the tone with you first and check every line before it goes out." },
      { q: "Do you write the articles as well?", a: "Yes. We interview you or your team, draft in your voice and check facts with you before anything is published." },
    ],
  },
  "local-seo": {
    headline: "Be Found Where Your Customers Are.",
    promise: "Increase your visibility in local searches, Maps, and location-based customer discovery.",
    metaTitle: "Local SEO Services in Hyderabad",
    metaDescription: "Local SEO services from Digitallitt: Google Business Profile optimization, reviews, citations and local pages that help nearby customers find you on Maps.",
    what: { q: "What is local SEO?", a: "Local SEO improves how a business appears when people nearby search for what it sells, on Google Search and on Maps. It covers your Google Business Profile, reviews, consistent contact details across directories and website pages about the places you serve." },
    fit: "Shops, clinics, restaurants and service areas", starts: "A check of your profile and listings", keep: "Full ownership of your Business Profile",
    moreFaqs: [
      { q: "How do we get more Google reviews?", a: "Ask every customer at the right moment with a short link, and reply to each review. We set up a simple routine that follows Google's policies, so no incentives and no filtering." },
      { q: "Can one business rank in several cities?", a: "It can, with a real location or a genuine service area in each and a useful page for each place. Copying one page and changing the city name does not work." },
      { q: "Do you do local SEO for single areas of Hyderabad?", a: "Yes. People add the area to their search, such as Kukatpally, Madhapur or Secunderabad. We check how you appear from different parts of the city, and write area pages only where you really serve customers." },
    ],
  },
  "search-engine-optimization": {
    headline: "Don't Just Exist. Get Discovered.",
    promise: "Build sustainable organic visibility through technical SEO, content strategy, keyword optimization, and search authority.",
    metaTitle: "SEO Services in Hyderabad",
    metaDescription: "SEO services by Digitallitt: technical fixes, keyword strategy, content optimization and authority building for steady organic growth. No ranking guarantees.",
    what: { q: "What does an SEO service do?", a: "An SEO service helps search engines find, understand and trust your website so that it appears for the things your customers search for. The work covers technical health, page content, internal links and mentions from other sites." },
    fit: "Businesses that depend on ads for every enquiry", starts: "A technical and content audit", keep: "All pages, content and search data",
    moreFaqs: [
      { q: "Which words should people find us by?", a: "The ones buyers type, which are rarely the ones a business uses about itself. Somebody with a toothache in Kondapur types \"tooth pain doctor open now\", not \"advanced dental solutions\". We collect such phrases from search data, your enquiries and your front desk, then give the ones that lead to sales a page each." },
      { q: "Is SEO still worth it now that people ask AI assistants?", a: "Yes. Assistants and search summaries draw on pages that are clear, well structured and trusted, which is the same work. We also write definitions and answers that are easy to quote." },
      { q: "What are AEO and GEO?", a: "They are newer names for getting quoted in answers: answer engine optimization for Google's summaries and voice assistants, generative engine optimization for tools such as ChatGPT. Both need pages that answer one question clearly, facts that agree everywhere and mentions from sources people trust. We treat them as part of SEO." },
      { q: "Should we do SEO or paid search first?", a: "If you need enquiries this month, start with paid search. If you can invest over several months, start SEO alongside it so that you depend less on ads later." },
    ],
  },
  "social-media-management": {
    headline: "One Brand. Everywhere Your Audience Is.",
    promise: "Build a consistent, recognizable, and engaging presence across the platforms that matter to your business.",
    metaTitle: "Social Media Management in Hyderabad",
    metaDescription: "Social media management by Digitallitt: platform strategy, monthly content calendars, publishing and community replies, all in one consistent brand voice.",
    what: { q: "What does social media management include?", a: "Social media management covers choosing the right platforms, planning a monthly calendar, creating and publishing posts, replying to comments and messages, and reporting on what your audience responded to." },
    fit: "Teams too busy to post and reply reliably", starts: "Choosing the platforms worth your time", keep: "Your accounts, templates and calendar",
    moreFaqs: [
      { q: "Which social media platforms should we be on?", a: "The ones your customers already use to discover businesses like yours. For most companies that is two platforms done well." },
      { q: "How far ahead do you plan?", a: "One month at a time, with room for news. You approve the calendar in one go and can change it whenever you like." },
    ],
  },
  "social-media-marketing": {
    headline: "Turn Attention Into Connection.",
    promise: "Reach the right audience, build meaningful relationships, and transform passive viewers into an engaged community.",
    metaTitle: "Social Media Marketing in Hyderabad",
    metaDescription: "Social media marketing in Hyderabad by Digitallitt: campaigns, reels, creator partnerships and community building that turn viewers into engaged customers.",
    what: { q: "What is social media marketing?", a: "Social media marketing uses planned campaigns on platforms such as Instagram, Facebook, LinkedIn, YouTube and TikTok to reach a chosen audience and move it towards a goal, such as a launch, an event or more enquiries." },
    fit: "Brands with a launch, an event or a range to sell", starts: "One goal and one number to judge it by", keep: "The audience, creative and learnings",
    moreFaqs: [
      { q: "Do you work with influencers and creators?", a: "Yes, when their audience matches yours. We agree a clear brief, usage rights and proper advertising disclosure in writing." },
      { q: "Do campaigns need an advertising budget?", a: "Not always, though a modest budget behind the best organic post usually gives a faster and clearer result." },
    ],
  },
  "performance-marketing": {
    headline: "Reach the Right People. At the Right Moment.",
    promise: "Data-driven advertising campaigns built to generate qualified traffic, leads, and measurable business results.",
    metaTitle: "Google & Meta Ads Agency in Hyderabad",
    metaDescription: "Performance marketing by Digitallitt: Google Ads, Meta Ads, YouTube and display campaigns managed to a clear cost per lead, with tracking set up first.",
    what: { q: "What is performance marketing?", a: "Performance marketing is paid advertising managed to a measurable result, such as a lead, a booking or a sale. Campaigns run on Google, Meta, YouTube and display networks, and budgets move towards the ads and audiences that bring customers at an acceptable cost." },
    fit: "Businesses that know what a customer is worth", starts: "Conversion tracking, tested before spending", keep: "Ad accounts, audiences and history",
    moreFaqs: [
      { q: "Google Ads or Meta Ads: which should we choose?", a: "Google reaches people who are already searching. Meta reaches people who do not know they want you yet. The answer depends on whether customers look for what you sell by name." },
      { q: "Is the ad budget part of your fee?", a: "No. Google and Meta charge you directly, from an ad account in your name, so you can see every rupee they take. Our fee for planning and running the campaigns is quoted separately." },
      { q: "How soon will we see results from ads?", a: "Traffic starts as soon as campaigns are approved. Judging cost per lead takes longer, because each campaign needs enough conversions to give a reliable answer." },
      { q: "Can our ads run in Telugu or Hindi?", a: "Yes. Google and Meta both accept ads in Telugu, Hindi and English. We often test two languages against each other, because the one people speak at home is not always the one they search in." },
    ],
  },
  "remarketing-conversion-optimization": {
    headline: "Make Every Click Count.",
    promise: "Turn more of your existing traffic into meaningful business opportunities.",
    metaTitle: "Remarketing & Conversion Rate Optimization",
    metaDescription: "Conversion rate optimization and remarketing by Digitallitt: landing page tests, simpler forms and well-paced reminder ads that turn more visitors into leads.",
    what: { q: "What is conversion rate optimization?", a: "Conversion rate optimization (CRO) is the practice of getting more of your existing visitors to take the next step, such as sending an enquiry or placing an order. It uses research and controlled tests to remove whatever is stopping them. Remarketing then reminds interested visitors who left." },
    fit: "Sites with steady traffic and too few enquiries", starts: "Finding where visitors give up", keep: "Every test result and winning page",
    moreFaqs: [
      { q: "What is a good conversion rate?", a: "It varies too much by industry, price and traffic source for one number to help. The useful comparison is your own rate last quarter, split by where visitors came from." },
      { q: "How often will people see our remarketing ads?", a: "We set a limit on how often and for how long, and we stop showing ads to anyone who has already enquired or bought." },
    ],
  },
  "lead-generation": {
    headline: "From Interest to Opportunity.",
    promise: "Connect your marketing channels to a structured system for capturing and managing qualified leads.",
    metaTitle: "Lead Generation Company in Hyderabad",
    metaDescription: "Lead generation by Digitallitt: landing pages, forms, chat and calls joined into one system that captures, qualifies and routes enquiries to your sales team.",
    what: { q: "What is digital lead generation?", a: "Digital lead generation turns online interest into named enquiries that a business can follow up. It combines traffic from search, ads and social media with landing pages, forms, chat and calls, and passes each qualified lead to the right person." },
    fit: "Service businesses and teams with a sales process", starts: "Agreeing what counts as a good lead", keep: "Every lead, stored in your own CRM",
    moreFaqs: [
      { q: "How do you make sure leads are good quality?", a: "We agree the criteria with your sales team, ask for them in the form, and feed real sales outcomes back into the targeting." },
      { q: "Can leads go straight to WhatsApp or email?", a: "Yes. New enquiries can alert the right person by email, WhatsApp or your CRM within moments, with the source attached." },
    ],
  },
  "crm-marketing-automation": {
    headline: "Never Let an Opportunity Slip Away.",
    promise: "Connect marketing and sales with intelligent workflows that help nurture leads, improve response times, and increase conversion opportunities.",
    metaTitle: "CRM & WhatsApp Automation Services",
    metaDescription: "CRM and marketing automation by Digitallitt: sales pipelines, lead scoring, email and opt-in WhatsApp follow-ups, and alerts that reach the right person.",
    what: { q: "What is marketing automation?", a: "Marketing automation sends the right message or task at the right moment without someone having to remember it, for example an instant reply to an enquiry, a reminder before an appointment or an alert to a salesperson. It works from the customer records in your CRM." },
    fit: "Teams losing leads between inboxes", starts: "Mapping how you sell today", keep: "The CRM, its data and every workflow",
    moreFaqs: [
      { q: "Which CRM do you recommend?", a: "The simplest one that covers your sales process and that your team will open every day. We compare the options and running costs with you before you commit." },
      { q: "Can you automate WhatsApp messages?", a: "Yes, through the WhatsApp Business Platform, for customers who have opted in. Typical uses are confirmations, reminders and quick answers." },
    ],
  },
  "analytics-reporting": {
    headline: "Growth You Can Actually Measure.",
    promise: "Understand what's working, identify new opportunities, and continuously improve your marketing performance.",
    metaTitle: "Marketing Analytics & Reporting Services",
    metaDescription: "Marketing analytics by Digitallitt: conversion tracking, dashboards and attribution that connect spend to leads and revenue, explained in plain language.",
    what: { q: "What is marketing analytics?", a: "Marketing analytics measures what your marketing does and connects it to business results. It joins data from your website, ads, social media and CRM, so you can see which activity brings enquiries and sales and decide where to spend next." },
    fit: "Owners who get long reports and few answers", starts: "Checking that today's tracking is right", keep: "Dashboards, data and documentation",
    moreFaqs: [
      { q: "How often will we get a report?", a: "You can open your dashboard at any time. Once a month we review it with you and agree what to change." },
      { q: "Can you connect marketing data to our sales records?", a: "Usually, yes. Even a simple weekly export from your sales system is enough to show which channels bring paying customers." },
    ],
  },
};
