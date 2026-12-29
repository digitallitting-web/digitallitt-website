import Link from "next/link";
import type { ReactNode } from "react";

/** Shows an answer: paragraphs, "- " lists, **bold** and links to pages of this site. Anything else stays plain text. */
function inline(t: string): ReactNode[] {
  return t.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((p, i) => {
    const bold = /^\*\*(.+)\*\*$/.exec(p), link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    if (link) return /^\/(?!\/)/.test(link[2]) ? <Link key={i} href={link[2]} className="font-bold underline underline-offset-3">{link[1]}</Link> : link[1];
    return p;
  });
}
export function Rich({ text }: { text: string }) {
  return (
    <div className="space-y-2.5">
      {text.trim().split(/\n{2,}/).map((block, i) => {
        const out: ReactNode[] = [];
        let list: string[] = [];
        const flush = () => { if (list.length) out.push(<ul key={`l${out.length}`} className="list-disc space-y-1 pl-5">{list.map((l, k) => <li key={k}>{inline(l)}</li>)}</ul>); list = []; };
        for (const line of block.split("\n")) {
          const item = /^\s*(?:[-•*]|\d+\.)\s+(.*)$/.exec(line);
          if (item) list.push(item[1]);
          else if (line.trim()) { flush(); out.push(<p key={`p${out.length}`}>{inline(line.replace(/^#+\s*/, ""))}</p>); }
        }
        flush();
        return <div key={i} className="space-y-1.5">{out}</div>;
      })}
    </div>
  );
}
