/** The people behind the agency, with the facts they gave us. */
export type Person = { name?: string; role: string; years: string; field: string; text: string; craft: "lead" | "build" | "reach" };
export const team: Person[] = [
  { name: "Vinay J", role: "Founder", years: "4+", field: "Leads the agency", text: "Started Digitallitt as one team for everything a business needs online.", craft: "lead" },
  { name: "Joshi", role: "Co-founder", years: "4", field: "Development and automations", text: "Builds the websites, and the automations that keep working after hours.", craft: "build" },
  { role: "Digital marketing expert", years: "5", field: "SEO and performance marketing", text: "Works on search, advertising and the other channels that bring people to you.", craft: "reach" },
];
/** 4+ and 4 and 5 */
export const experience = "13+";
