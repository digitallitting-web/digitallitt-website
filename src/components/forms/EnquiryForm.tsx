"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { site, whatsappLink } from "@/config/site";
import type { EnquiryErrors } from "@/lib/enquiry";
import { budgets, serviceOptions } from "@/lib/enquiry-options";

const checks = () => import("@/lib/enquiry");
import { track } from "@/lib/analytics";
import { Arrow } from "@/components/ui/Arrow";
import "./letter.css";

type State = "idle" | "sending" | "sent" | "error";
/** as they stand in the letter */
const order = ["name", "business", "goals", "services", "budget", "email", "phone", "website", "consent"] as const;

const problems: Record<string, string> = {
  not_configured: "This form is not connected to an inbox yet, so your enquiry was not sent.",
  rate_limited: "You have sent several enquiries in a short time. Please wait ten minutes and try again.",
  network: "We could not reach the server. Check your connection and try again. Your answers are still here.",
  failed: "Something went wrong on our side and your enquiry was not sent. Your answers are still here, so please try again.",
};

/** The stamp: the dot sinks into the bowl as the letter fills up, and is home when it is complete. */
const Stamp = ({ done }: { done?: boolean }) => (
  <svg viewBox="0 0 96 112" className="stamp" data-done={done || undefined} aria-hidden>
    <path d="M4 4h88v104H4Z" fill="#ee5a2c" stroke="#fbf6ea" strokeWidth="8" strokeDasharray="0 9.6" strokeLinecap="round" /><circle className="stamp-dot" cx="48" cy="50" r="15" fill="#f5efe3" /><path d="M16 60h64a32 32 0 0 1-64 0Z" fill="#14372d" />
  </svg>
);

/** The enquiry as a letter with gaps. Every gap is an ordinary form field with its own label. */
export function EnquiryForm({ preselect, source }: { preselect?: string; source: string }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null), result = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [problem, setProblem] = useState<string>("failed");
  const [sentTo, setSentTo] = useState("");
    const fill = () => {
    if (!form.current) return;
    const d = new FormData(form.current), done = ["name", "business", "email", "goals", "consent"].filter((k) => String(d.get(k) ?? "").trim()).length + (d.getAll("services").length ? 1 : 0);
    form.current.style.setProperty("--f", `${done / 6}`);
  };
  // the wishes chosen in the plan above, or carried over from another page, tick the matching services
  useEffect(() => {
    const tick = (slugs: string[]) => { form.current?.querySelectorAll<HTMLInputElement>('[name="services"]').forEach((c) => { c.checked = slugs.includes(c.value); }); fill(); };
    const from = new URLSearchParams(location.search).get("services");
    if (from) tick(from.split(","));
    const plan = (e: Event) => tick((e as CustomEvent<string[]>).detail);
    addEventListener("plan", plan);
    return () => removeEventListener("plan", plan);
  }, []);
  const started = useRef(false), busy = useRef(false);
  useEffect(() => { if (state === "sent" || state === "error") result.current?.focus(); }, [state]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    try { await send(new FormData(e.currentTarget)); }
    catch { setProblem("network"); setState("error"); }
    finally { busy.current = false; }
  }

  async function send(d: FormData) {
    const s = (k: string) => String(d.get(k) ?? "");
    const { enquirySchema, fieldErrors } = await checks();
    const parsed = enquirySchema.safeParse({
      name: s("name"), business: s("business"), email: s("email").trim(), phone: s("phone"), website: s("website"), services: d.getAll("services"), budget: s("budget") || undefined,
      goals: s("goals"), whatsappOptIn: d.get("whatsappOptIn") === "on", consent: d.get("consent") === "on", source: `${source} ${location.pathname}`.slice(0, 200), company_fax: s("company_fax"),
    });
    if (!parsed.success) {
      const err = fieldErrors(parsed.error);
      setErrors(err); setState("idle");
      track("enquiry_invalid", { fields: Object.keys(err).join(",") });
      const first = order.find((k) => err[k]);
      if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({}); setState("sending");
    try {
      const r = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const body = (await r.json().catch(() => ({}))) as { ok?: boolean; code?: string; errors?: EnquiryErrors };
      if (r.ok && body.ok) {
        track("generate_lead", { place: source, services: parsed.data.services.length, budget: parsed.data.budget });
        setSentTo(parsed.data.email); setState("sent");
        return;
      }
      if (body.errors) { setErrors(body.errors); setState("idle"); return; }
      setProblem(body.code && problems[body.code] ? body.code : "failed");
    } catch {
      setProblem("network");
    }
    track("enquiry_error", { place: source });
    setState("error");
  }

  const wa = whatsappLink();
  if (state === "sent")
    return (
      <div ref={result} tabIndex={-1} role="status" className="letter on-light letter-sent outline-none">
        <Stamp done />
        <h3 className="t-1 max-w-[12ch]">Thank you. Your enquiry is with us.</h3>
        <p className="mt-4 max-w-[44ch] text-[1.08rem]">We will reply to <b>{sentTo}</b>. {site.bookingUrl ? "If you would rather pick a time now, book a consultation below." : "There is nothing else you need to do."}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {site.bookingUrl && <a className="btn btn-dark" href={site.bookingUrl} rel="noopener" onClick={() => track("booking_click", { place: "form_success" })}>Book a consultation</a>}
          <button type="button" className="btn letter-again" onClick={() => { setState("idle"); started.current = false; }}>Send another enquiry</button>
        </div>
      </div>
    );

  const attrs = (k: keyof EnquiryErrors) => ({ id: `${id}-${k}`, name: k, className: "gap", "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${id}-${k}-e` : undefined });
  /** words of the letter, then the gap. `what` names the field for people who hear the form instead of seeing it. */
  const gap = (k: keyof EnquiryErrors, words: string, what: string, input: ReactNode, after = "") => (
    <span className="bit"><label htmlFor={`${id}-${k}`}>{words}<span className="sr-only"> ({what})</span></label>{" "}
      <span className="slot">{input}{errors[k] && <span id={`${id}-${k}-e`} className="oops">{errors[k]}</span>}</span>{after}</span>
  );
  return (
    <form ref={form} noValidate onSubmit={submit} onInput={fill} onFocus={() => { if (!started.current) { started.current = true; checks().catch(() => {}); track("enquiry_start", { place: source }); } }} className="letter on-light" style={{ "--f": 0 } as CSSProperties} aria-label="Enquiry form">
      <Stamp />
      {state === "error" && (
        <div ref={result} tabIndex={-1} role="alert" className="letter-alert">
          <p className="font-bold">{problems[problem]}</p>
          {(site.email || wa) && <p className="mt-1">You can also reach us {site.email && <>at <a className="underline" href={`mailto:${site.email}`}>{site.email}</a></>}{site.email && wa && " or "}{wa && <>on <a className="underline" href={wa}>WhatsApp</a></>}.</p>}
        </div>
      )}
      <p className="letter-hi">Hello Digitallitt,</p>
      <div className="letter-text">
        {gap("name", "my name is", "full name", <input {...attrs("name")} placeholder="your name" autoComplete="name" required />)}{" "}
        {gap("business", "and I run", "business name", <input {...attrs("business")} placeholder="your business" autoComplete="organization" required />, ".")}{" "}
        {gap("goals", "A year from now, I would like", "business goals", <textarea {...attrs("goals")} rows={1} placeholder="more bookings on weekdays" required maxLength={3000} />, ".")}
      </div>
      <fieldset className="letter-pick">
        <legend>I think I need help with <span>(optional)</span></legend>
        <div>
          {serviceOptions.map((o) => (
            <label key={o.value} className="chip"><input type="checkbox" name="services" value={o.value} defaultChecked={o.value === preselect} className="peer sr-only" /><span>{o.label}</span></label>
          ))}
        </div>
      </fieldset>
      <div className="letter-text">
        {gap("budget", "My monthly budget:", "approximate monthly budget", <select {...attrs("budget")} defaultValue={budgets[0]}>{budgets.map((b) => <option key={b}>{b}</option>)}</select>, ".")}{" "}
        {gap("email", "Please write back to", "email", <input {...attrs("email")} type="email" placeholder="your email" autoComplete="email" inputMode="email" required />)}{" "}
        {gap("phone", "or call", "phone, optional", <input {...attrs("phone")} type="tel" placeholder="your phone (optional)" autoComplete="tel" inputMode="tel" />, ".")}{" "}
        {gap("website", "My website is", "website address, optional", <input {...attrs("website")} placeholder="your website (optional)" autoComplete="url" inputMode="url" autoCapitalize="none" spellCheck={false} />, ".")}
      </div>
      <div className="hidden" aria-hidden><label>Leave this empty<input name="company_fax" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="letter-yes">
        <label><input type="checkbox" name="consent" className="check" aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? `${id}-consent-e` : undefined} required /><span>You may use these details to reply to my enquiry, as described in the <Link href="/privacy" className="underline underline-offset-4">privacy notice</Link>.</span></label>
        {errors.consent && <p id={`${id}-consent-e`} className="oops">{errors.consent}</p>}
        <label><input type="checkbox" name="whatsappOptIn" className="check" /><span>You may also reply on WhatsApp (optional).</span></label>
      </div>
      <button type="submit" className="btn btn-dark letter-send" aria-disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send enquiry"}<Arrow /></button>
    </form>
  );
}
