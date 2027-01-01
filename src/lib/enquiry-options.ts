import { menu as services } from "@/content/menu";

/** What the form offers. Kept apart from the checks, so a page does not load those before someone fills the form in. */
export const budgets = ["Not sure yet", "Under ₹25,000 a month", "₹25,000 to ₹75,000 a month", "₹75,000 to ₹2,00,000 a month", "Over ₹2,00,000 a month", "One-off project"] as const;
export const serviceOptions = services.map((s) => ({ value: s.slug, label: s.short }));
