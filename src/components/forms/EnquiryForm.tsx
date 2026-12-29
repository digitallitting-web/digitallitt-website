"use client";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { site, whatsappLink } from "@/config/site";
import type { EnquiryErrors } from "@/lib/enquiry";
import { budgets, serviceOptions } from "@/lib/enquiry-options";

const checks = () => import("@/lib/enquiry");
import { track } from "@/lib/analytics";
import { Arrow } from "@/components/ui/Arrow";

type State = "idle" | "sending" | "sent" | "error";
const order = ["name", "business", "email", "phone", "website", "services", "budget", "goals", "consent"] as const;

const problems: Record<string, string> = {
  not_configured: "This form is not connected to an inbox yet, so your enquiry was not sent.",
  rate_limited: "You have sent several enquiries in a short time. Please wait ten minutes and try again.",
  network: "We could not reach the server. Check your connection and try again. Your answers are still here.",
  failed: "Something went wrong on our side and your enquiry was not sent. Your answers are still here, so please try again.",
};

export function EnquiryForm({ preselect, source }: { preselect?: string; source: string }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null), result = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [problem, setProblem] = useState<string>("failed");
  const [sentTo, setSentTo] = useState("");
  const line = useRef<HTMLDivElement>(null);
  const fill = () => {
    if (!form.current || !line.current) return;
    const d = new FormData(form.current), done = ["name", "business", "email", "goals", "consent"].filter((k) => String(d.get(k) ?? "").trim()).length + (d.getAll("services").length ? 1 : 0);
    line.current.style.setProperty("--f", `${done / 6}`);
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
      <div ref={result} tabIndex={-1} role="status" className="rounded-3xl border border-violet-lit/40 bg-char p-7 outline-none shadow-[0_0_90px_rgb(123_77_255/.3)] sm:p-10">
        <span className="lit-line block w-24" aria-hidden />
        <h3 className="t-2 mt-8">Thank you. Your enquiry is with us.</h3>
        <p className="lede mt-4">We will reply to <b className="text-soft">{sentTo}</b>. {site.bookingUrl ? "If you would rather pick a time now, book a consultation below." : "There is nothing else you need to do."}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          {site.bookingUrl && <a className="btn btn-primary" href={site.bookingUrl} rel="noopener" onClick={() => track("booking_click", { place: "form_success" })}>Book a consultation</a>}
          <button type="button" className="btn btn-ghost" onClick={() => { setState("idle"); started.current = false; }}>Send another enquiry</button>
        </div>
      </div>
    );

  const attrs = (k: keyof EnquiryErrors, hint?: boolean) => ({ id: `${id}-${k}`, name: k, "aria-invalid": errors[k] ? true : undefined, "aria-describedby": [errors[k] && `${id}-${k}-e`, hint && `${id}-${k}-h`].filter(Boolean).join(" ") || undefined });
  const field = (k: keyof EnquiryErrors, label: string, input: ReactNode, o: { optional?: boolean; hint?: string; className?: string } = {}) => (
    <div className={o.className}>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <label htmlFor={`${id}-${k}`} className="block text-[.95rem] font-bold">{label}{o.optional && <span className="font-medium text-mute"> (optional)</span>}</label>
        {o.hint && <p id={`${id}-${k}-h`} className="text-[.9rem] text-mute">{o.hint}</p>}
      </div>
      <div className="mt-1.5">{input}</div>
      {errors[k] && <p id={`${id}-${k}-e`} className="mt-1.5 text-[.95rem] font-semibold text-bad">{errors[k]}</p>}
    </div>
  );
  return (
    <form ref={form} noValidate onSubmit={submit} onInput={fill} onFocus={() => { if (!started.current) { started.current = true; checks().catch(() => {}); track("enquiry_start", { place: source }); } }} className="grid gap-x-5 gap-y-3.5 sm:grid-cols-2" aria-label="Enquiry form">
      <div ref={line} aria-hidden className="form-line sm:col-span-2" style={{ "--f": 0 } as CSSProperties}><i /></div>
      {state === "error" && (
        <div ref={result} tabIndex={-1} role="alert" className="rounded-2xl border border-bad/60 bg-bad/10 p-5 outline-none sm:col-span-2">
          <p className="font-bold">{problems[problem]}</p>
          {(site.email || wa) && <p className="mt-1">You can also reach us {site.email && <>at <a className="underline" href={`mailto:${site.email}`}>{site.email}</a></>}{site.email && wa && " or "}{wa && <>on <a className="underline" href={wa}>WhatsApp</a></>}.</p>}
        </div>
      )}
      {field("name", "Full name", <input {...attrs("name")} className="field" autoComplete="name" required />)}
      {field("business", "Business name", <input {...attrs("business")} className="field" autoComplete="organization" required />)}
      {field("email", "Email", <input {...attrs("email")} type="email" className="field" autoComplete="email" inputMode="email" required />)}
      {field("phone", "Phone", <input {...attrs("phone")} type="tel" className="field" autoComplete="tel" inputMode="tel" />, { optional: true })}
      {field("website", "Website URL", <input {...attrs("website")} className="field" autoComplete="url" inputMode="url" autoCapitalize="none" spellCheck={false} />, { optional: true })}
      {field("budget", "Approximate monthly budget", <select {...attrs("budget")} className="field" defaultValue={budgets[0]}>{budgets.map((b) => <option key={b}>{b}</option>)}</select>)}
      <fieldset className="sm:col-span-2">
        <legend className="text-[.95rem] font-bold">Services you are interested in <span className="font-medium text-mute">(optional)</span></legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {serviceOptions.map((o) => (
            <label key={o.value} className="chip"><input type="checkbox" name="services" value={o.value} defaultChecked={o.value === preselect} className="peer sr-only" /><span>{o.label}</span></label>
          ))}
        </div>
      </fieldset>
      {field("goals", "Business goals", <textarea {...attrs("goals", true)} className="field !min-h-20 resize-y" rows={2} required maxLength={3000} />, { className: "sm:col-span-2", hint: "What would you like to be different a year from now?" })}
      <div className="hidden" aria-hidden><label>Leave this empty<input name="company_fax" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="text-[.94rem] leading-snug sm:col-span-2">
        <label className="flex min-h-9 cursor-pointer items-center gap-3"><input type="checkbox" name="consent" className="check" aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? `${id}-consent-e` : undefined} required /><span>You may use these details to reply to my enquiry, as described in the <Link href="/privacy" className="underline underline-offset-4">privacy notice</Link>.</span></label>
        {errors.consent && <p id={`${id}-consent-e`} className="font-semibold text-bad">{errors.consent}</p>}
        <label className="flex min-h-9 cursor-pointer items-center gap-3"><input type="checkbox" name="whatsappOptIn" className="check" /><span>You may also reply on WhatsApp <span className="text-mute">(optional)</span></span></label>
      </div>
      <div className="sm:col-span-2">
        <button type="submit" className="btn btn-primary w-full sm:w-auto sm:min-w-56" aria-disabled={state === "sending"}>{state === "sending" ? "Sending" : "Send enquiry"}<Arrow /></button>
      </div>
    </form>
  );
}
