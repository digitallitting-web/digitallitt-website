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
    <section aria-labelledby="why-title" className="screen on-light bg-chalk text-obsidian">
      <div className="wrap">
        <div className="grid items-end gap-x-12 gap-y-3 lg:grid-cols-[auto_minmax(0,40ch)] lg:justify-between">
          <h2 id="why-title" className="t-1">Why Digitallitt</h2>
          <p className="lede !text-[#4b4858] lg:text-right">Most businesses stitch their marketing together from five or six suppliers. We built the agency we would rather hire.</p>
        </div>
        <ul className="mt-6 grid gap-x-12 gap-y-4 sm:gap-y-7 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-y-12">
          {reasons.map((r) => (
            <li key={r.title} className="border-t-2 border-obsidian pt-3 sm:pt-4">
              <h3 className="t-2 !text-[clamp(1.2rem,1.75vw,1.75rem)]">{r.title}</h3>
              <p className="mt-1.5 max-w-[46ch] text-[.94rem] leading-snug text-[#4b4858] sm:mt-2 sm:text-base sm:leading-normal">{r.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
