/**
 * Everything that identifies the business. Values that only you know come from environment variables
 * and are hidden in the UI until they are set, so the site never shows an invented phone number or address.
 */
const env = (v: string | undefined) => (v && v.trim() ? v.trim() : undefined);

export const site = {
  name: "Digitallitt",
  url: (env(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000").replace(/\/$/, ""),
  positioning: "End-to-end digital marketing and business growth partner",
  headline: "Your Business. Our Digital Universe.",
  supporting: "We are an end-to-end digital marketing agency. Brand, website, search, social, ads and automation, all from one team.",
  story: "From Business to Brand. From Visibility to Revenue.",
  email: env(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
  phone: env(process.env.NEXT_PUBLIC_CONTACT_PHONE),
  /** digits only, with country code. The agency's public number; the environment variable replaces it. */
  whatsapp: (env(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? "917569974775").replace(/\D/g, ""),
  bookingUrl: env(process.env.NEXT_PUBLIC_BOOKING_URL),
  address: env(process.env.NEXT_PUBLIC_CONTACT_ADDRESS),
  gaId: env(process.env.NEXT_PUBLIC_GA_ID),
  social: {
    Instagram: env(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
    LinkedIn: env(process.env.NEXT_PUBLIC_LINKEDIN_URL),
    Facebook: env(process.env.NEXT_PUBLIC_FACEBOOK_URL),
    YouTube: env(process.env.NEXT_PUBLIC_YOUTUBE_URL),
  },
} as const;

/** set only for preview builds: WhatsApp then opens without a recipient, so the flow can be tried before the number is known */
export const preview = process.env.NEXT_PUBLIC_PREVIEW === "1";

export const whatsappLink = (text = "Hi Digitallitt, I'd like to talk about growing my business.") =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : preview ? `https://wa.me/?text=${encodeURIComponent(text)}` : undefined;

/** The demonstration client in every example interface and photograph. Change it here and the interfaces follow. */
export const demo = {
  name: "Your Business",
  sign: "YOUR BUSINESS",
  trade: "Handmade homeware",
  domain: "yourbusiness.example",
  handle: "yourbusiness",
  query: "handmade homeware near me",
  genericQuery: "handmade ceramic vases",
  street: "High Street",
};
