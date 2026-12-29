import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/config/site";
import { organisation } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Consent } from "@/components/chrome/Consent";
import { Footer } from "@/components/chrome/Footer";
import { Header } from "@/components/chrome/Header";
import { modeScript } from "@/components/journey/mode";
import "./globals.css";

const grotesk = localFont({ src: "./fonts/space-grotesk.woff2", variable: "--font-space-grotesk", weight: "300 700", display: "swap" });
const manrope = localFont({ src: "./fonts/manrope.woff2", variable: "--font-manrope", weight: "200 800", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Digitallitt | End-to-End Digital Marketing Agency", template: "%s | Digitallitt" },
  description: "Digitallitt is an end-to-end digital marketing and business growth partner: branding, websites, SEO, social, performance marketing, lead generation, CRM and analytics.",
  applicationName: site.name,
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#07070b", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body>
        <a href="#main" className="btn btn-primary fixed left-4 top-3 z-[70] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <Consent />
        <JsonLd data={organisation()} />
      </body>
    </html>
  );
}
