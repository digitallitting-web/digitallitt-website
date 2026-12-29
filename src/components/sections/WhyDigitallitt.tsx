export const reasons = [
  { title: "One agency for the complete digital journey", text: "Branding, website, search, social, ads and automation sit with one team, so nothing gets lost between suppliers." },
  { title: "Strategy-led execution", text: "We agree what success looks like and in which order to pursue it. Then we make things." },
  { title: "Integrated marketing and technology", text: "The people who write your campaigns work beside the people who build your website and CRM." },
  { title: "Creative and performance-focused approach", text: "Ideas have to earn attention first and enquiries second. We design for both and test the difference." },
  { title: "Transparent reporting", text: "You own your accounts and your data, and every report says what did not work as well as what did." },
  { title: "Long-term growth partnerships", text: "Digital growth compounds. We plan in quarters and years, and review the plan with you as you change." },
];

export function WhyDigitallitt() {
  return (
    <section aria-labelledby="why-title" className="on-light relative bg-soft py-24 text-obsidian lg:py-32">
      <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.55fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="why-title" className="t-1">Why Digitallitt</h2>
          <p className="mt-6 max-w-[34ch] text-[1.2rem] leading-relaxed text-[#4b4858]">Most businesses stitch their marketing together from five or six suppliers. We built the agency we would rather hire.</p>
        </div>
        <ul>
          {reasons.map((r) => (
            <li key={r.title} className="why-row relative grid gap-x-10 gap-y-3 py-8 first:pt-0 md:grid-cols-[1.15fr_1fr]">
              <h3 className="font-display text-[clamp(1.45rem,2.2vw,2.15rem)] font-semibold leading-[1.08] tracking-[-.03em]">{r.title}</h3>
              <p className="max-w-[46ch] text-[1.05rem] text-[#4b4858]">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
