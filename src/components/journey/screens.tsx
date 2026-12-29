"use client";
import type { ReactNode } from "react";
import { CampaignDashboard, DisplayAd, FeedAd, SearchAd, VideoAd, segments } from "@/components/interfaces/ads";
import { AttributionBoard, FunnelBoard, RevenueBoard, sources } from "@/components/interfaces/analytics";
import { LogoConstruction, TypeSpecimen } from "@/components/interfaces/branding";
import { ContentCalendar, CopyDoc, GradeWipe, VideoEditor } from "@/components/interfaces/content";
import { ConvertedToast, CrmBoard, EmailPreview, EnquiryDemo, LandingVariant, LeadCard, ReminderAd, TrackingLog, WhatsAppPreview, Workflow } from "@/components/interfaces/convert";
import { LocalResults, SearchBar, SeoResults, SignalCard } from "@/components/interfaces/search";
import { AudienceInsights, FacebookScreen, InstagramScreen, LinkedInScreen, ReelScreen, TikTokScreen, YouTubeScreen } from "@/components/interfaces/social";
import { StrategyWall } from "@/components/interfaces/strategy";
import { SiteBrowser, SiteFooter, SitePage, UiLayer, WireLayer } from "@/components/interfaces/website";
import { Icon, type IconName } from "@/components/interfaces/parts";

export type Screen = {
  /** design size in CSS pixels; keep it close to the size on screen so the type stays legible */
  px: number;
  py: number;
  /** when the interface is mounted, in chapters */
  range: [number, number];
  node: ReactNode;
  /** corner radius of the window cut for it, in design pixels */
  radius?: number;
  /** colour and strength it casts into reflections */
  tint?: string;
  glow?: number;
  /** drawn above the 3D picture instead of behind it; allows transparency */
  over?: boolean;
};

const Tag = ({ icon, children, warm }: { icon: IconName; children: ReactNode; warm?: boolean }) => (
  <span className={`flex size-full items-center justify-center gap-2.5 whitespace-nowrap rounded-full px-5 text-[17px] font-bold ${warm ? "bg-kiln text-obsidian" : "bg-soft text-obsidian"} shadow-[0_10px_40px_rgb(0_0_0/.45)]`}><Icon name={icon} className="size-5" />{children}</span>
);
const Label = ({ title, sub }: { title: string; sub: string }) => (
  <span className="block size-full text-center leading-tight text-soft [text-shadow:0_1px_12px_#07070b]"><b className="block font-display text-[21px] font-semibold tracking-tight">{title}</b><span className="text-[15.5px] text-soft/80">{sub}</span></span>
);

const white = "#d9d6e6", dark = "#241f3a";
export const screens: Record<string, Screen> = {
  wall: { px: 1460, py: 620, radius: 0, range: [-1, 2], node: <StrategyWall />, tint: "#1d1838" },

  logo: { px: 900, py: 700, range: [2, 3.1], node: <div className="size-full overflow-hidden rounded-[14px] bg-[#0f0c1c]"><LogoConstruction /></div>, tint: "#2b1f63" },
  type: { px: 360, py: 340, radius: 16, range: [2, 3.1], node: <TypeSpecimen />, tint: "#f4f0e6" },

  bar: { px: 820, py: 96, radius: 48, range: [2.8, 3.5], node: <SearchBar />, tint: white },
  local: { px: 960, py: 640, range: [3.1, 4.1], node: <LocalResults />, tint: white },

  seo: { px: 620, py: 598, range: [3.8, 5.2], node: <SeoResults />, tint: white },
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`signal${i}`, { px: 262, py: i === 0 ? 140 : 116, radius: 16, range: [3.9, 5.1] as [number, number], node: <SignalCard i={i} />, tint: "#4a2fb0" }])),

  site: { px: 1000, py: 640, range: [4.8, 6.1], node: <SiteBrowser />, tint: "#cfc6b6" },
  wire: { px: 1000, py: 600, range: [4.9, 5.7], node: <WireLayer />, over: true },
  ui: { px: 1000, py: 600, range: [4.9, 5.7], node: <UiLayer />, over: true },
  laptop: { px: 1000, py: 628, radius: 6, range: [5.3, 6.1], node: <SitePage />, tint: "#cfc6b6" },
  tablet: { px: 620, py: 446, radius: 10, range: [5.4, 6.1], node: <SitePage />, tint: "#cfc6b6" },
  mobile: { px: 330, py: 690, radius: 40, range: [5.4, 6.1], node: <SitePage />, tint: "#cfc6b6" },

  grade: { px: 700, py: 438, range: [5.9, 6.8], node: <GradeWipe />, tint: "#d5521f" },
  copy: { px: 330, py: 300, range: [6, 7], node: <CopyDoc />, tint: white },
  video: { px: 760, py: 500, range: [6.1, 7.1], node: <VideoEditor />, tint: dark },
  calendar: { px: 480, py: 330, range: [6.2, 7.1], node: <ContentCalendar />, tint: dark },

  footer: { px: 860, py: 350, range: [6.8, 7.6], node: <SiteFooter />, tint: "#1d4a3e" },
  ig: { px: 330, py: 690, radius: 40, range: [7, 8.4], node: <InstagramScreen />, tint: white },
  fb: { px: 330, py: 690, radius: 40, range: [7, 8.2], node: <FacebookScreen />, tint: white },
  li: { px: 330, py: 690, radius: 40, range: [7, 8.2], node: <LinkedInScreen />, tint: white },
  yt: { px: 330, py: 690, radius: 40, range: [7, 8.2], node: <YouTubeScreen />, tint: dark },
  tt: { px: 330, py: 690, radius: 40, range: [7, 8.2], node: <TikTokScreen />, tint: "#6b5138" },

  reel: { px: 330, py: 690, radius: 40, range: [7.7, 9.1], node: <ReelScreen />, tint: "#6b5138" },
  audience: { px: 360, py: 400, range: [8, 9.1], node: <AudienceInsights />, tint: dark },
  chip0: { px: 200, py: 52, range: [8, 9.1], node: <Tag icon="user">New follower</Tag>, over: true },
  chip1: { px: 230, py: 52, range: [8, 9.1], node: <Tag icon="save" warm>Saved for later</Tag>, over: true },
  chip2: { px: 240, py: 52, range: [8, 9.1], node: <Tag icon="share">Shared to a friend</Tag>, over: true },
  chip3: { px: 200, py: 52, range: [8, 9.1], node: <Tag icon="eye" warm>Profile visit</Tag>, over: true },

  feed: { px: 330, py: 520, range: [8.8, 9.7], node: <FeedAd />, tint: white },
  searchad: { px: 400, py: 210, range: [8.9, 9.8], node: <SearchAd />, tint: white },
  videoad: { px: 400, py: 225, range: [8.9, 9.8], node: <VideoAd />, tint: "#7a5030" },
  display: { px: 260, py: 330, range: [8.9, 9.8], node: <DisplayAd />, tint: "#1d4a3e" },
  ...Object.fromEntries(segments.map((s, i) => [`seg${i}`, { px: 250, py: 54, range: [8.9, 9.8] as [number, number], node: <Label title={s.name} sub={s.detail} />, over: true }])),
  campaign: { px: 860, py: 470, range: [9.2, 10.1], node: <CampaignDashboard />, tint: dark },

  landA: { px: 340, py: 640, radius: 14, range: [9.9, 11.05], node: <LandingVariant v="A" />, tint: white },
  landB: { px: 340, py: 640, radius: 14, range: [9.9, 11.05], node: <LandingVariant v="B" />, tint: "#d9c9b0" },
  reminder: { px: 330, py: 690, radius: 40, range: [10.2, 11.05], node: <ReminderAd />, tint: white },
  tracking: { px: 440, py: 262, range: [10.2, 11.05], node: <TrackingLog />, tint: dark },

  form: { px: 470, py: 620, radius: 18, range: [10.8, 11.8], node: <EnquiryDemo />, tint: white },
  lead: { px: 380, py: 230, radius: 20, range: [11.3, 12.2], node: <LeadCard />, tint: "#7b4dff", glow: 2.4 },

  crm: { px: 960, py: 420, radius: 16, range: [11.8, 13.1], node: <CrmBoard />, tint: dark },
  flow: { px: 960, py: 110, range: [11.9, 13.1], node: <Workflow />, over: true },
  whatsapp: { px: 330, py: 560, radius: 34, range: [12, 13], node: <WhatsAppPreview />, tint: "#c9c2b4" },
  email: { px: 340, py: 150, range: [12, 13], node: <EmailPreview />, tint: white },
  converted: { px: 400, py: 92, radius: 16, range: [12.6, 13.1], node: <ConvertedToast />, tint: "#1d5c44", glow: 1.6 },

  revenue: { px: 760, py: 500, range: [12.9, 14.1], node: <RevenueBoard />, tint: dark },
  funnel: { px: 360, py: 420, range: [12.9, 14], node: <FunnelBoard />, tint: dark },
  attribution: { px: 400, py: 420, range: [12.9, 14], node: <AttributionBoard />, tint: dark },
  ...Object.fromEntries(sources.map((s, i) => [`src${i}`, { px: 220, py: 50, range: [12.9, 13.6] as [number, number], node: <span className="flex size-full items-center gap-2.5 rounded-full bg-char-3 px-4 text-[16px] font-bold text-soft ring-1 ring-violet-lit/40"><Icon name={s.icon} className="size-5 text-violet-lit" />{s.name}</span>, over: true }])),

  "tablet-window": { px: 760, py: 555, radius: 8, range: [13.8, 16], node: <RevenueBoard />, tint: dark },
  pop0: { px: 220, py: 50, range: [14, 16], node: <Tag icon="chat">New enquiry</Tag>, over: true },
  pop1: { px: 250, py: 50, range: [14, 16], node: <Tag icon="cal">Workshop booked</Tag>, over: true },
  pop2: { px: 230, py: 50, range: [14, 16], node: <Tag icon="heart" warm>Order number two</Tag>, over: true },
  ...Object.fromEntries(["Strategy & Branding", "SEO & Local SEO", "Websites", "Content", "Social Media", "Performance", "Leads & CRO", "CRM & Automation", "Analytics"].map((n, i) => [`orbit${i}`, { px: 210, py: 46, range: [14.2, 16] as [number, number], node: <span className="glass flex size-full items-center justify-center whitespace-nowrap rounded-full text-[17px] font-bold text-soft">{n}</span>, over: true }])),
};
