import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { industries } from "@/content/home";
import type { SceneId } from "@/content/scenes";
import { uses } from "@/content/uses";
import { Buildings } from "./Buildings";
import { paint } from "./paint";
import "./trades.css";

/** On a service page: what the service looks like in three trades, each with its building from the home page. */
export function Trades({ id }: { id: SceneId }) {
  return (
    <Act id="examples" labelledby="trades-t" name="Examples" className="trades on-light">
      <Buildings />
      <h2 id="trades-t" className="t-1 wrap"><Words>What it looks like in your trade</Words></h2>
      <ul>
        {uses[id].map(([trade, text], i) => {
          const x = industries.find((y) => y.id === trade)!, [sky, a, b, c] = paint[trade];
          return (
            <li key={trade} style={{ "--sky": sky, "--a": a, "--b": b, "--c": c, "--i": i } as CSSProperties}>
              <h3 className="t-2">{x.name}</h3>
              <p>{text}</p>
              <svg viewBox="0 0 240 320" aria-hidden><use href={`#b-${trade}`} /></svg>
            </li>
          );
        })}
      </ul>
    </Act>
  );
}
