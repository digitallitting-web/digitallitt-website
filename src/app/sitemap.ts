import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { insights } from "@/content/insights";
import { services } from "@/content/services";
import { projects } from "@/content/work";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, lastModified?: string) => ({ url: `${site.url}${path}`, priority, ...(lastModified && { lastModified }) });
  return [
    page("/", 1), page("/services", 0.9), ...services.map((s) => page(`/services/${s.slug}`, 0.8)), page("/about", 0.6), page("/work", 0.7),
    ...projects.filter((p) => !p.demonstration).map((p) => page(`/work/${p.slug}`, 0.6)), page("/insights", 0.6), ...insights.map((i) => page(`/insights/${i.slug}`, 0.5, i.date)), page("/contact", 0.8), page("/privacy", 0.2),
  ];
}
