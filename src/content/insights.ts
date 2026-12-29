export type Block = { h?: string; p?: string; list?: string[] };
export type Insight = { slug: string; title: string; summary: string; topic: string; date: string; minutes: number; service: string; image: string; imageAlt: string; body: Block[] };

export const insights: Insight[] = [
  {
    slug: "order-of-digital-marketing",
    title: "What to do first when everything needs doing",
    summary: "A sensible order for a small business starting its digital marketing, and what can safely wait.",
    topic: "Strategy", date: "2026-12-01", minutes: 4, service: "digital-strategy-consulting",
    image: "/scenes/strategy.webp", imageAlt: "A printed growth plan on an easel with a compass and dividers. Computer-generated image.",
    body: [
      { p: "Most owners do not lack ideas for marketing. They lack an order to do them in. Here is the one we would follow if we were starting again with a modest budget." },
      { h: "Start where the intent is highest" },
      { p: "Someone searching for what you sell, in the place you sell it, is closer to buying than anyone you could reach with an advert. So begin with your Google Business Profile. It costs nothing but time: correct hours, real photographs, the right categories and an answer to every review." },
      { h: "Then fix the place people land" },
      { p: "Before you pay for a single click, open your website on a phone, on mobile data, and try to become a customer. If that takes effort, every dollar spent on advertising will be taxed by it." },
      { list: ["Can a stranger tell what you do within a few seconds?", "Is there one obvious next step on every page?", "Does the form ask only for what you need to reply?"] },
      { h: "Measure before you spend" },
      { p: "Set up conversion tracking and check it by submitting your own form. It is much easier to start with clean data than to argue about bad data six months later." },
      { h: "Now buy some attention" },
      { p: "With those three in place, a small paid search campaign will teach you which words bring customers. Use what you learn to plan content and search optimization, which take longer and last longer." },
      { h: "What can wait" },
      { p: "A presence on every social network. A complicated automation. A second website. Each may be right in time. None of them will rescue a business that is hard to find and hard to contact." },
    ],
  },
  {
    slug: "first-reply-matters",
    title: "The first reply is part of the product",
    summary: "Why enquiries go cold, and a simple follow-up sequence you can set up this week.",
    topic: "Automation", date: "2026-11-18", minutes: 3, service: "crm-marketing-automation",
    image: "/scenes/leads.webp", imageAlt: "A counter bell and a phone with new enquiries. Computer-generated image.",
    body: [
      { p: "When someone sends an enquiry they are paying attention to you. That attention fades quickly, usually because they have also written to two of your competitors." },
      { h: "Acknowledge straight away" },
      { p: "An automatic message should confirm that you received the enquiry, say who will reply and by when, and answer the question everyone asks next. It should not pretend to be a person." },
      { h: "Follow up like a person" },
      { p: "The second message should come from a named human and mention something specific from the enquiry. This is the step most worth protecting in someone's calendar." },
      { h: "A sequence to copy" },
      { list: ["Straight away: confirmation, with opening hours and a link to frequently asked questions.", "Same working day: a personal reply with one clear question.", "Two days later: a short nudge, only if there has been no answer.", "One week later: a polite close, leaving the door open."] },
      { h: "Ask before using WhatsApp" },
      { p: "Messaging apps get read, which is exactly why people are protective of them. Add a clear opt-in to your form and honour it. A customer who asked for a message is glad to receive it." },
    ],
  },
  {
    slug: "reading-a-marketing-report",
    title: "Four questions to ask of any marketing report",
    summary: "How to tell a useful report from a long one, whoever wrote it.",
    topic: "Analytics", date: "2026-10-27", minutes: 3, service: "analytics-reporting",
    image: "/scenes/analytics.webp", imageAlt: "Glazed columns rising in height in front of a report. Computer-generated image.",
    body: [
      { p: "A report is only worth the decisions it helps you make. If you read one and nothing changes, ask these four questions." },
      { h: "Compared with what?" },
      { p: "A number on its own is trivia. Ask for the same period last year, the target, or the cost of doing nothing." },
      { h: "How do we know?" },
      { p: "Advertising platforms each count a sale in the way that flatters them. Ask how the figure was measured and whether it matches your sales records. A small gap is normal. A large one means the tracking needs work." },
      { h: "What does it cost us to be wrong?" },
      { p: "Moving a small budget needs less certainty than rebuilding a website. Good analysts say how confident they are." },
      { h: "What will we do differently?" },
      { p: "Every page should end in a recommendation, even if it is to carry on. If the recommendation is missing, the thinking probably is too." },
    ],
  },
];

export const insightBySlug = (s: string) => insights.find((i) => i.slug === s);
