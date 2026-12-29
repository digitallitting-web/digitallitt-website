import * as THREE from "three";

/** Registry that ties a DOM interface to its place in the 3D world. */
export type PanelEntry = {
  id: string;
  /** size of the DOM element in CSS pixels */
  px: number;
  py: number;
  object: THREE.Object3D;
  /** world width of the panel */
  width: number;
};
export const elements = new Map<string, HTMLElement>();
export const panels = new Map<string, PanelEntry>();

const mvp = new THREE.Matrix4();
const local = new THREE.Matrix4();
const pos = new THREE.Vector3();
const last = new WeakMap<HTMLElement, string>();

/**
 * Projects each visible panel straight to a CSS matrix3d. The element sits behind the WebGL canvas and shows through
 * a transparent window cut by <Panel>, so 3D objects can pass in front of real, selectable, crisp HTML.
 */
export function projectPanels(camera: THREE.PerspectiveCamera, vw: number, vh: number) {
  const order: [number, HTMLElement][] = [];
  panels.forEach((p) => {
    const el = elements.get(p.id);
    if (!el) return;
    let vis = true;
    for (let o: THREE.Object3D | null = p.object; o; o = o.parent) if (!o.visible) vis = false;
    if (vis) {
      p.object.updateWorldMatrix(true, false);
      const m = p.object.matrixWorld;
      pos.setFromMatrixPosition(m).applyMatrix4(camera.matrixWorldInverse);
      const e = m.elements;
      const flat = Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]) < 1e-4 || Math.abs(e[4]) + Math.abs(e[5]) + Math.abs(e[6]) < 1e-4;
      if (flat || pos.z > 1.5) vis = false;
      else order.push([pos.z, el]);
    }
    if (!vis) {
      if (el.style.visibility !== "hidden") el.style.visibility = "hidden";
      return;
    }
    const s = p.width / p.px;
    local.set(s, 0, 0, -p.width / 2, 0, -s, 0, (p.py * s) / 2, 0, 0, 1, 0, 0, 0, 0, 1);
    mvp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(p.object.matrixWorld).multiply(local);
    const a = mvp.elements;
    const X = (c: number) => (vw / 2) * (a[c * 4] + a[c * 4 + 3]);
    const Y = (c: number) => (vh / 2) * (a[c * 4 + 3] - a[c * 4 + 1]);
    const f = (v: number) => (Math.abs(v) < 1e-9 ? "0" : v.toPrecision(7));
    const css = `matrix3d(${f(X(0))},${f(Y(0))},0,${f(a[3])},${f(X(1))},${f(Y(1))},0,${f(a[7])},0,0,1,0,${f(X(3))},${f(Y(3))},0,${f(a[15])})`;
    if (last.get(el) !== css) {
      last.set(el, css);
      el.style.transform = css;
    }
    if (el.style.visibility !== "visible") el.style.visibility = "visible";
  });
  order.sort((a, b) => a[0] - b[0]);
  order.forEach(([, el], i) => {
    const z = String(i + 1);
    if (el.style.zIndex !== z) el.style.zIndex = z;
  });
}
