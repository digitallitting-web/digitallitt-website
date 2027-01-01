import Image from "next/image";
import type { CSSProperties } from "react";
import { Act } from "@/components/motion/Act";
import { Words } from "@/components/motion/Words";
import { Panorama } from "./Panorama";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { site, whatsappLink } from "@/config/site";
import { areas } from "@/content/home";
import "./roots.css";

/** where each name stands in the picture, in percent; written by pipeline/models.py */
const places: [string, number, number][] = [["Golconda Fort", 23.3, 54.5], ["Charminar", 42.3, 54.4], ["Metro", 59.4, 66], ["HITEC City", 73.9, 44.3], ["Cable Bridge", 82.5, 61]];

/** Where we are from and where we work, over a scale model of the city. The directions button appears once an address is configured. */
export function Roots() {
  const wa = whatsappLink("Hi Digitallitt, my business is in ");
  return (
    <Act id="hyderabad" labelledby="roots-title" name="Hyderabad" className="roots">
      <Panorama>
        <Image src="/photos/hyderabad.webp" alt="Scale model of Hyderabad at dusk: Golconda Fort, Charminar, a metro train, the towers of HITEC City and the cable bridge over the lake. Computer-generated image." fill sizes="(min-width: 1024px) 110vw, 240vw" />
        <ul aria-hidden>{places.map(([name, x, y], i) => <li key={name} style={{ left: `${x}%`, top: `${y}%`, "--i": i } as CSSProperties}><span>{name}</span></li>)}</ul>
      </Panorama>
      <div className="wrap roots-in">
        <div>
          <h2 id="roots-title" className="t-hero"><Words>Made in Hyderabad. Working everywhere.</Words></h2>
        </div>
        <div className="rise" style={{ "--d": 240 } as CSSProperties}>
          <p className="roots-text">We know how this city searches, scrolls and shops. From here we can work with your business anywhere in Telangana, the rest of India or abroad.</p>
          <div className="roots-go">
            {site.address
              ? <a className="btn roots-btn" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address)}`} target="_blank" rel="noopener">Get directions to our office</a>
              : wa && <a className="btn roots-btn" href={wa} target="_blank" rel="noopener"><WhatsAppIcon />Tell us where you are</a>}
          </div>
        </div>
      </div>
      <div className="wrap roots-areas rise"><h3>In and around the city</h3><ul>{areas.map((a) => <li key={a}>{a}</li>)}</ul></div>
    </Act>
  );
}
