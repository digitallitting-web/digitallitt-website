/**
 * The photographs. Each service has one still life, shot twice with the same camera: with the lamp off and with the lamp on.
 * They are computer-generated (pipeline/stills.py), show no people and feature the demonstration brand only.
 */
export type SceneId = "strategy" | "branding" | "website" | "content" | "seo" | "local" | "management" | "marketing" | "performance" | "conversion" | "leads" | "crm" | "analytics";

export const sceneAlt: Record<SceneId, string> = {
  strategy: "A printed growth plan on an easel, its route rising from Today to Goal, with a brass compass, dividers and a pencil on the table",
  branding: "A matching set of brand guidelines, box, shopping bag, mug, cards and tag, all carrying the same bowl-and-sun logo",
  website: "A laptop and a phone showing the same website, one laid out for a wide screen and one for a small screen",
  content: "A camera pointed at a white vase on a plinth, with the finished picture on the camera's screen",
  seo: "A brass magnifying glass held over a printed page of search results, with one business in first place",
  local: "A plaster model of a city block with a large orange map pin standing on one shop",
  management: "A month of social posts pinned to a wooden board, with a phone and printed photographs in front",
  marketing: "A phone playing a video of a green vase, surrounded by ceramic hearts and a speech bubble",
  performance: "A lit billboard for a ceramics shop with three brass lamps above it",
  conversion: "Marbles falling through a glass funnel into a bowl, beside two versions of a landing page",
  leads: "A brass counter bell in front of an enquiry card, beside a phone full of new enquiries",
  crm: "A wooden card index with a tab for each sales stage, beside a phone showing an automatic reply",
  analytics: "Five glazed columns rising in height, joined by a brass line, in front of a tablet showing a report",
};
