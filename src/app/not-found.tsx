import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[80svh] flex-col items-start justify-center pt-[var(--header)]">
      <span className="lit-line block w-24" aria-hidden />
      <h1 className="t-hero mt-6 max-w-[14ch]">This page has gone dark.</h1>
      <p className="lede mt-6 max-w-[44ch]">The address may have changed, or the page may never have existed.</p>
      <div className="mt-9 flex flex-wrap gap-3"><Link href="/" className="btn btn-primary">Go to the homepage</Link><Link href="/services" className="btn btn-ghost">See our services</Link></div>
    </div>
  );
}
