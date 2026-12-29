import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/config/site";
import { organisation } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Consent } from "@/components/chrome/Consent";
import { Footer } from "@/components/chrome/Footer";
import { Header } from "@/components/chrome/Header";
import { AssistantDock } from "@/components/assistant/Dock";
import "./globals.css";

const hedvig = localFont({ src: "./fonts/hedvig-letters-serif.woff2", variable: "--font-hedvig", weight: "400", display: "swap", adjustFontFallback: "Times New Roman" });
const manrope = localFont({ src: "./fonts/manrope.woff2", variable: "--font-manrope", weight: "200 800", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Digitallitt | Digital Marketing Agency for Growth", template: "%s | Digitallitt" },
  description: "Digitallitt is an end-to-end digital marketing and business growth partner: branding, websites, SEO, social, performance marketing, lead generation, CRM and analytics.",
  applicationName: site.name,
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#08070e", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hedvig.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        {/* photographs start with the lamp off only when a script is there to switch it on */}
        <script dangerouslySetInnerHTML={{ __html: '(function(c){c.add("js");try{if(localStorage.getItem("motion")!=="off"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)c.add("motion")}catch(e){}addEventListener("error",function(e){if(e.target&&e.target.tagName==="SCRIPT")c.remove("motion")},!0)})(document.documentElement.classList)' }} />
      </head>
      <body>
        <a href="#main" className="btn btn-primary fixed left-4 top-3 z-[70] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <AssistantDock />
        <Consent />
        <JsonLd data={organisation()} />
      </body>
    </html>
  );
}
