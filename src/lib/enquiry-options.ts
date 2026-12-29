import { menu as services } from "@/content/menu";

/** What the form offers. Kept apart from the checks, so a page does not load those before someone fills the form in. */
export const budgets = ["Not sure yet", "Under $1,000 a month", "$1,000 to $5,000 a month", "$5,000 to $15,000 a month", "Over $15,000 a month", "One-off project"] as const;
export const serviceOptions = services.map((s) => ({ value: s.slug, label: s.short }));
