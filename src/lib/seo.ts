import type { Metadata } from "next";
import { site } from "@/config/site";

export function pageMeta({ title, description, path, image = "/og.jpg", type = "website" }: { title: string; description: string; path: string; image?: string; type?: "website" | "article" }): Metadata {
  const url = `${site.url}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: site.name, type, images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const organisation = () => ({
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${site.url}/#organisation`,
  name: site.name,
  url: site.url,
  description: site.positioning,
  slogan: site.headline,
  logo: `${site.url}/icon.svg`,
  image: `${site.url}/og.jpg`,
  ...(site.email && { email: site.email }),
  ...(site.phone && { telephone: site.phone }),
  address: { "@type": "PostalAddress", ...(site.address && { streetAddress: site.address }), addressLocality: "Hyderabad", addressRegion: "Telangana", addressCountry: "IN" },
  areaServed: [{ "@type": "City", name: "Hyderabad" }, { "@type": "State", name: "Telangana" }, { "@type": "Country", name: "India" }],
  knowsLanguage: ["en", "te"],
  sameAs: Object.values(site.social).filter(Boolean),
});

export const breadcrumbs = (trail: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.url}${path}` })),
});

export const longDate = (iso: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
