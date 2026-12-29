"use client";
/**
 * Consent-aware analytics. Events are kept in memory until the visitor chooses; nothing is loaded or sent
 * before consent, and a refusal clears the queue.
 */
export type Consent = "granted" | "denied" | null;
type Params = Record<string, string | number | boolean | undefined>;

const KEY = "digitallitt-consent";
let queue: [string, Params][] = [];
let loaded = false;
const listeners = new Set<() => void>();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...a: unknown[]) => void;
  }
}

export function getConsent(): Consent {
  try {
    return (localStorage.getItem(KEY) as Consent) ?? null;
  } catch {
    return null;
  }
}
export const serverConsent = (): Consent => "denied";
export function subscribeConsent(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

function load() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  if (loaded || !id) return;
  loaded = true;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag.js expects the arguments object itself, not an array
     
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s);
}

export function setConsent(c: Exclude<Consent, null>) {
  try {
    localStorage.setItem(KEY, c);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  if (c === "granted") {
    load();
    queue.forEach(([n, p]) => window.gtag?.("event", n, p));
  }
  queue = [];
  listeners.forEach((l) => l());
}

/** call once on page load for returning visitors who already agreed */
export function resumeAnalytics() {
  if (getConsent() === "granted") load();
}

export function track(name: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  const c = getConsent();
  if (c === "granted") {
    load();
    window.gtag?.("event", name, params);
  } else if (c === null && queue.length < 50) queue.push([name, params]);
}
