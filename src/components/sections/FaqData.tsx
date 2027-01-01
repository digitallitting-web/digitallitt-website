import { JsonLd } from "@/components/JsonLd";

export type QA = { q: string; a: string };
export const FaqData = ({ faqs }: { faqs: QA[] }) => <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />;
