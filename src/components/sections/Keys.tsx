import Image from "next/image";
import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";

const kept = ["The original files, not only the exports", "Logins for every account, in your name", "A short guide, so that others can carry on", "The numbers from before and after"];

const alt = "Three old keys on a ring with a paper tag that reads Your accounts, Your keys. Computer-generated image.";

/** What is handed over at the end of every project. */
export function Keys() {
  return (
    <Act id="handover" labelledby="keys-title" name="Handover" className="relative overflow-clip bg-[#07204f] max-lg:flex max-lg:flex-col max-lg:pt-12 lg:grid lg:min-h-[86svh] lg:items-center">
      <Image src="/photos/keys-wide.webp" alt={alt} fill sizes="100vw" className="object-cover object-right max-lg:hidden" />
      <div className="relative order-2 mt-4 aspect-[3/2] w-full lg:hidden"><Image src="/photos/keys.webp" alt={alt} fill sizes="100vw" className="object-cover [mask:linear-gradient(transparent,#000_22%)]" /></div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(7_32_79/.6)_12%,transparent_46%)] max-lg:hidden" />
      <div className="wrap relative">
        <h2 id="keys-title" className="t-hero max-w-[11ch]"><Words>When we finish, you get the keys.</Words></h2>
        <ul className="mt-6 max-w-[34ch] space-y-2.5 text-[1.08rem] font-semibold">{kept.map((k, i) => <li key={k} className="rise" style={{ "--d": 260 + i * 110 } as CSSProperties}>{k}</li>)}</ul>
      </div>
    </Act>
  );
}
