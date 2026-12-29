"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getConsent, resumeAnalytics, serverConsent, setConsent, subscribeConsent } from "@/lib/analytics";

let reopen: (() => void) | undefined;

/** Only appears when an analytics ID is configured; without one the site sets no tracking at all. */
export function Consent() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, serverConsent);
  const [forced, setForced] = useState(false);
  useEffect(() => {
    resumeAnalytics();
    reopen = () => setForced(true);
    return () => void (reopen = undefined);
  }, []);
  if (!process.env.NEXT_PUBLIC_GA_ID || (consent !== null && !forced)) return null;
  const choose = (c: "granted" | "denied") => {
    setConsent(c);
    setForced(false);
  };
  return (
    <section aria-label="Analytics consent" className="glass fixed bottom-4 left-4 right-4 z-[60] rounded-2xl p-5 sm:right-auto sm:max-w-md">
      <p className="text-[0.975rem] leading-snug">May we use analytics to see which pages help people? Nothing is measured until you agree.</p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={() => choose("granted")} className="btn btn-primary !min-h-11 !px-5 !py-2">Allow</button>
        <button type="button" onClick={() => choose("denied")} className="btn btn-ghost !min-h-11 !px-5 !py-2">No thanks</button>
      </div>
    </section>
  );
}

export function ConsentButton() {
  return <button type="button" onClick={() => reopen?.()} className="py-2 hover:text-white">Analytics choices</button>;
}
