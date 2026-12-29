import * as THREE from "three";
import { chapters } from "@/content/chapters";
import { clamp, ease, mix } from "../clock";

/** t, position, look-at, vertical fov, shift (how far the picture moves right to make room for the copy, in screen widths) */
type Key = [t: number, x: number, y: number, z: number, lx: number, ly: number, lz: number, fov: number, shift: number];

/** where each void chapter happens, on the way down the hall */
export const Z = { brand: -10, bar: -40, local: -66, seo: -94, site: -122, studio: -152, phones: -184, growth: -184, ads: -214, cro: -244, form: -270, crm: -312, data: -340 };

export const CUT_IN = 1.985; // the wall screen has filled the frame: leave the street
export const CUT_OUT = 13.985; // the dashboard has filled the frame: return to it, on a tablet in the shop window

const street1: Key[] = [
  [0, 1.2, 3.0, 27, 1.2, 5.1, 0, 36, 0],
  [0.28, 0.4, 2.7, 23, 0.2, 4.0, 0, 36, 0.02],
  [0.62, -4.6, 1.75, 9.2, -5.9, 1.55, 0, 32, 0.12],
  [0.84, -2.6, 1.7, 9.4, -3.6, 1.5, 0, 33, 0.15],
  [1.06, 3.6, 1.9, 11.4, 4.2, 2.0, 0, 36, 0.15],
  [1.24, 7.6, 1.8, 9.6, 8.3, 1.95, -2, 36, 0.14],
  [1.4, 8.4, 1.75, 2.6, 8.5, 1.85, -8, 40, 0.13],
  [1.56, 8.0, 1.9, -2.2, 8.5, 1.95, -12, 42, 0.13],
  [1.74, 7.7, 2.05, -4.2, 8.4, 2.05, -12.9, 41, 0.13],
  [1.9, 8.2, 2.18, -6.3, 8.45, 2.18, -12.9, 38, 0.1],
  [2.0, 8.5, 2.2, -10.4, 8.5, 2.2, -12.9, 36, 0],
];

const S = 0.16;
const v = (t: number, z: number, d: number, x = 0, y = 0, lx = 0, ly = 0, shift = S, fov = 36): Key => [t, x, y, z + d, lx, ly, z, fov, shift];
const hall: Key[] = [
  v(1.98, Z.brand, 9, 0, 0.2, 0, 0.1, 0.02),
  v(2.1, Z.brand, 11.5, 0, 0.3, 0, 0.1, S),
  v(2.4, Z.brand, 11.8, 0.5, 0.4, 0, 0.1),
  v(2.68, Z.brand, 13.2, -0.8, 1.1, 0, -0.1),
  v(2.9, Z.brand, 11, -0.2, 0.7, 0, 0.1),
  v(3.03, Z.bar, 14.5, 0, 0.2, 0, 0, S * 0.9),
  v(3.24, Z.bar, 11.6, 0, 0, 0, 0),
  v(3.33, Z.bar, 3, 0, 0, 0, 0, 0.1),
  v(3.44, Z.local, 13.4, 0, 0.5, 0, 0),
  v(3.66, Z.local, 12.6, 0.5, 0.9, 0, -0.25),
  v(3.92, Z.local, 11.8, -0.3, 0.3, 0, 0),
  v(4.05, Z.seo, 13.4, 0.2, 0.2, 0, 0),
  v(4.5, Z.seo, 12.4, -0.5, 0.2, 0, 0),
  v(4.86, Z.seo, 11.8, 0.2, 0.5, 0, 0.1),
  v(4.95, Z.seo, 10.2, 0, 0.9, 0, 0.9, 0.15),
  v(5.1, Z.site, 14, 0.4, 0.3, 0, 0),
  v(5.3, Z.site, 14, -3.8, 1.2, 0.4, 0),
  v(5.5, Z.site, 13.2, -3.0, 0.8, 0.2, 0),
  v(5.68, Z.site, 12.4, 0, 0.2, 0, 0),
  v(5.9, Z.site, 13.4, 0.9, 0.7, 0, -0.1),
  v(6.05, Z.studio, 13.6, -0.6, 0.6, 0, 0),
  v(6.3, Z.studio, 12.6, 0.4, 0.4, 0, 0),
  v(6.5, Z.studio, 12.6, 9.6, 0.3, 10, 0),
  v(6.74, Z.studio, 12.4, 10.4, 0.2, 10, 0),
  v(6.9, Z.studio, 13.6, 10, 0.4, 9.6, 0),
  v(7.03, Z.phones, 13.6, 0.6, 0.4, 0, 0),
  v(7.3, Z.phones, 12.8, 0, 0.2, 0, 0),
  v(7.6, Z.phones, 13, 0.3, 0.2, 0, 0),
  v(7.94, Z.phones, 12, 0, 0.1, 0, 0),
  v(8.2, Z.growth, 12.6, -1.4, 1.6, 0.2, 0),
  v(8.55, Z.growth, 13.6, 1.4, 2.4, 0.2, -0.3),
  v(8.9, Z.growth, 13, 0.4, 1.4, 0.2, 0),
  v(9.05, Z.ads, 13.4, 0, 0.2, 0, 0),
  v(9.34, Z.ads, 13.6, 0.6, 1.4, 0, -0.1),
  v(9.52, Z.ads, 13.2, 0.2, 0.9, 0, 0),
  v(9.9, Z.ads, 11.8, 0, 0.3, 0, 0),
  v(10.04, Z.cro, 13.4, 0, 0.3, 0, 0),
  v(10.5, Z.cro, 12.8, 0.6, 0.6, 0, 0),
  v(10.9, Z.cro, 12, 0, 0.2, 0, 0),
  v(11.04, Z.form, 12.6, 0, 0.2, 0, 0),
  v(11.5, Z.form, 11.4, 0.2, 0.1, 0, 0),
  v(11.66, Z.form, 8.5, 0.4, 1.1, 0, 0.3),
  v(11.84, Z.form - 14, 9.5, 0.6, 1.4, 0, 0.2),
  v(12.04, Z.crm, 14, 0.2, 0.6, 0, 0.2),
  v(12.4, Z.crm, 13.2, -0.3, 0.3, 0, 0),
  v(12.9, Z.crm, 12.6, 0.2, 0.3, 0, 0),
  v(13.04, Z.data, 15, 0, 0.8, 0, 0),
  v(13.36, Z.data, 13.4, -0.3, 0.4, 0, 0),
  v(13.56, Z.data, 13.2, 7.4, 0.3, 7.8, 0),
  v(13.78, Z.data, 13.6, 8, 0.3, 7.8, 0),
  v(13.9, Z.data, 9, 1, 0.2, 0.6, 0.1, 0.06),
  v(14.0, Z.data, 5.6, 0, 0.1, 0, 0.1, 0),
];

/** the tablet lies propped in the shop window */
export const TABLET = { x: -5.12, y: 1.18, z: -0.42, ry: 0, rx: -0.12, s: 0.36 };
const street2: Key[] = [
  [13.98, TABLET.x, TABLET.y + 0.09, TABLET.z + 0.82, TABLET.x, TABLET.y, TABLET.z, 36, 0],
  [14.08, -5.0, 1.36, 1.5, -5.15, 1.3, 0, 36, 0],
  [14.26, -4.2, 1.7, 6.6, -5.4, 1.65, 0, 36, 0.06],
  [14.5, 0.6, 2.4, 17, -0.6, 3.0, 0, 37, 0.02],
  [14.74, 1.2, 4.4, 26, 1.2, 4.8, 0, 42, 0],
  [15, 1.2, 5.6, 29.2, 1.2, 4.3, 0, 48, 0],
];

/** monotone cubic interpolation: passes through every key without overshooting */
function track(keys: Key[]) {
  const n = keys.length;
  const slopes = keys.map(() => new Float64Array(9));
  for (let c = 1; c < 9; c++) {
    const d = keys.slice(1).map((k, i) => (k[c] - keys[i][c]) / (k[0] - keys[i][0]));
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) continue;
      const h0 = keys[i][0] - keys[i - 1][0], h1 = keys[i + 1][0] - keys[i][0];
      const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
      slopes[i][c] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return (t: number, out: number[]) => {
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], s = clamp((t - a[0]) / h);
    const s2 = s * s, s3 = s2 * s;
    for (let c = 1; c < 9; c++) out[c] = (2 * s3 - 3 * s2 + 1) * a[c] + (s3 - 2 * s2 + s) * h * slopes[i][c] + (3 * s2 - 2 * s3) * b[c] + (s3 - s2) * h * slopes[i + 1][c];
  };
}
const tracks = [track(street1), track(hall), track(street2)];
const k: number[] = new Array(9).fill(0);
const look = new THREE.Vector3();

export const onStreet = (t: number) => t < CUT_IN || t >= CUT_OUT;

export function driveCamera(cam: THREE.PerspectiveCamera, t: number, w: number, h: number, px: number, py: number) {
  tracks[t < CUT_IN ? 0 : t < CUT_OUT ? 1 : 2](t, k);
  const aspect = w / h;
  // below 16:10 the frame widens so the interfaces keep their place beside the copy
  const widen = onStreet(t) ? Math.max(1, 1.55 / aspect) : Math.max(1, 1.62 / aspect);
  const street = onStreet(t);
  const calm = street ? mix(1, 0.15, clamp((k[3] < 4 ? 1 : 0))) : 1;
  cam.position.set(k[1] + px * 0.35 * calm, k[2] - py * 0.18 * calm, k[3]);
  look.set(k[4], k[5], k[6]);
  cam.up.set(0, 1, 0);
  cam.lookAt(look);
  cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(k[7] / 2)) * widen));
  cam.near = street && cam.position.z < 3 ? 0.08 : 0.3;
  cam.far = 220;
  cam.aspect = aspect;
  cam.setViewOffset(w, h, -k[8] * w, 0, w, h);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}

/** total scroll length, used by the progress line and the chapter navigation */
export const total = chapters.reduce((a, c) => a + c.length, 0);
export { ease };
