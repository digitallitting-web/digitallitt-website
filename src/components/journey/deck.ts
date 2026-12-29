import { clamp, journey } from "./clock";
import { position, stops } from "./scroll";

/**
 * There is one 3D stage and sixteen full-screen sections. The stage stands inside the section being read and scrolls with it like
 * any other content. When the next section comes up, the finished picture stays behind as a still and the stage moves on.
 */
const LAST = stops.length - 1;
/** how much of a section has to be in view before the stage moves to it (later if a still is already standing there), and before it plays */
const ENTER = 0.3, RETURN = 0.55, START = 0.55;
/** stills further away than this are dropped; coming back fades the scene in again */
const KEEP = 3;

class Deck {
  /** the section the stage is standing in; -1 until the first frame */
  live = -1;
  /** 3D is loaded and compiled */
  ready = false;
  stage: HTMLElement | null = null;
  readonly stills = new Map<number, HTMLElement>();
  private played = stops.map(() => 0);
  private timers = new Map<number, number>();
  private x = 0;
  private turn = 0;
  private dir = 1;

  /** called every frame before drawing: starts the section once enough of it is in view, and says where the stage should be */
  aim(dt: number) {
    const x = position(), calm = Math.abs(x - this.x) / Math.max(dt, 0.004) < 3;
    this.x = x;
    if ((x - this.turn) * this.dir > 0) this.turn = x;
    else if (Math.abs(x - this.turn) > 0.05) { this.dir = -this.dir; this.turn = x; }
    if (this.ready && journey.state === "ready" && Math.abs(x - this.live) < 1 - START) journey.play();
    const at = (n: number) => clamp(Math.round(n), 0, LAST);
    if (this.live < 0) return at(x);
    if (!calm) return this.live; // on a long jump the sections in between are passed by
    if (Math.abs(x - this.live) >= 1) return at(x + this.dir * 0.2);
    const next = at(this.live + this.dir);
    return (x - this.live) * this.dir > (this.stills.get(next)?.childElementCount ? RETURN : ENTER) ? next : this.live;
  }

  /** called straight after a frame is drawn, while the canvas still holds it */
  move(to: number, canvas: HTMLCanvasElement) {
    const { stage, live } = this;
    if (!stage) return;
    if (live >= 0 && this.ready) this.leave(live, canvas);
    const s = stops[to], still = this.stills.get(to);
    this.live = to;
    stage.style.top = `${to * 100}vh`;
    journey.load(s.from, s.to, s.seconds, this.played[to]);
    if (still?.childElementCount) this.timers.set(to, window.setTimeout(() => still.replaceChildren(), 300)); // the stage takes over underneath it
    else this.reveal();
    this.stills.forEach((el, n) => { if (Math.abs(n - to) > KEEP) el.replaceChildren(); });
  }

  reveal() {
    this.stage?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, delay: 80, fill: "backwards", easing: "cubic-bezier(.3,0,.2,1)" });
  }

  replay() {
    if (journey.state === "done") this.reveal();
    journey.toggle();
  }

  /** the picture as it is now: the interfaces are copied as HTML, the 3D as pixels between them */
  private leave(n: number, canvas: HTMLCanvasElement) {
    this.played[n] = journey.played;
    const box = this.stills.get(n);
    if (!box || !this.stage) return;
    clearTimeout(this.timers.get(n));
    const shot = document.createElement("canvas"), k = Math.min(1, 1600 / canvas.width);
    shot.width = Math.round(canvas.width * k);
    shot.height = Math.round(canvas.height * k);
    shot.getContext("2d")!.drawImage(canvas, 0, 0, shot.width, shot.height);
    const layers = Array.from(this.stage.querySelectorAll<HTMLElement>(".j-screens"), (el) => {
      const copy = el.cloneNode(false) as HTMLElement;
      for (const c of el.children) if ((c as HTMLElement).style.visibility === "visible") copy.append(c.cloneNode(true));
      return copy;
    });
    const scrim = this.stage.querySelector(".j-scrim");
    box.replaceChildren(...[layers[0], shot, layers[1], scrim?.cloneNode()].filter((x): x is HTMLElement => !!x));
  }

  /** the stills are drawn for one window size */
  forget = () => this.stills.forEach((el) => el.replaceChildren());

  reset() {
    this.live = -1;
    this.ready = false;
    this.played.fill(0);
    this.timers.forEach((id) => clearTimeout(id));
  }
}
export const deck = new Deck();
