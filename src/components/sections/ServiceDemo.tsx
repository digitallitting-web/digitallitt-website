"use client";
import type { ReactNode } from "react";
import { CampaignDashboard } from "@/components/interfaces/ads";
import { FunnelBoard } from "@/components/interfaces/analytics";
import { LogoConstruction } from "@/components/interfaces/branding";
import { VideoEditor } from "@/components/interfaces/content";
import { CrmBoard, EnquiryDemo, LandingVariant } from "@/components/interfaces/convert";
import { LocalResults, SeoResults } from "@/components/interfaces/search";
import { InstagramScreen, ReelScreen } from "@/components/interfaces/social";
import { StrategyWall } from "@/components/interfaces/strategy";
import { SiteBrowser } from "@/components/interfaces/website";
import { Beat, Phone, Pipeline } from "@/components/journey/lite/LiteScene";

const demos: Record<string, ReactNode> = {
  "digital-strategy": <Beat a={1.12} b={1.85} h="auto" className="min-h-[41rem] overflow-hidden rounded-2xl ring-1 ring-violet-lit/25 lg:min-h-[34rem]"><StrategyWall /></Beat>,
  branding: <Beat a={2.18} b={2.62} className="aspect-[9/7] overflow-hidden rounded-2xl bg-[#0f0c1c]"><LogoConstruction solid /></Beat>,
  website: <Beat a={5.34} b={5.64} h={460}><SiteBrowser /></Beat>,
  content: <Beat a={6.32} b={6.72} h={420}><VideoEditor /></Beat>,
  "local-visibility": <Beat a={3.4} b={3.9} h={945}><LocalResults /></Beat>,
  seo: <Beat a={4.05} b={4.85} h={598}><SeoResults /></Beat>,
  "social-ecosystem": <Beat a={7.4} b={7.8} h={600}><Phone><InstagramScreen /></Phone></Beat>,
  "social-growth": <Beat a={8.08} b={8.82} h={600}><Phone><ReelScreen /></Phone></Beat>,
  "performance-marketing": <Beat a={9.46} b={9.9} h={640}><CampaignDashboard /></Beat>,
  "remarketing-cro": <Beat a={10.03} b={10.7} h={640} className="mx-auto max-w-[340px]"><LandingVariant v="B" /></Beat>,
  "lead-generation": <Beat a={11.0} b={11.5} h={620} className="mx-auto max-w-[470px]"><EnquiryDemo /></Beat>,
  "crm-automation": (
    <>
      <Beat a={12.02} b={12.85} h={352} className="@3xl:hidden"><Pipeline /></Beat>
      <Beat a={12.0} b={12.86} h={420} className="hidden @3xl:block"><CrmBoard /></Beat>
    </>
  ),
  analytics: <Beat a={13.18} b={13.74} h={470}><FunnelBoard /></Beat>,
};

/** the chapter's interface, playing as the page scrolls */
export function ServiceDemo({ chapter }: { chapter: string }) {
  return <div aria-hidden className="@container min-w-0">{demos[chapter]}</div>;
}
