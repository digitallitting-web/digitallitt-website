"use client";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { clamp, journey } from "../clock";
import { panels } from "../panels";
import { screens } from "../screens";
import { part, useModel } from "./load";

/** pose(object, x, y, z, rx, ry, rz, scale) */
export function pose(o: THREE.Object3D, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  o.scale.setScalar(Math.max(s, 1e-4));
}

type Fn = (t: number, o: THREE.Group, now: number) => void;

/** a group whose transform is a pure function of the journey clock; it does not exist outside its range */
export function Rig({ range, at, children, idle = 0, ...rest }: { range: [number, number]; at?: Fn; idle?: number; children: ReactNode } & Omit<ThreeElements["group"], "ref">) {
  const ref = useRef<THREE.Group>(null);
  const seed = useMemo(() => range[0] * 7.7 + idle * 100, [range, idle]);
  useFrame(({ clock }) => {
    const o = ref.current!, t = journey.t;
    o.visible = t >= range[0] && t <= range[1];
    if (!o.visible) return;
    const now = clock.elapsedTime;
    at?.(t, o, now);
    // a barely visible drift keeps floating objects alive when the reader pauses
    if (idle) o.position.y += Math.sin(now * 0.7 + seed) * idle;
  }, -4);
  return <group ref={ref} visible={false} {...rest}>{children}</group>;
}

export function Prop({ name, ...rest }: { name: string } & Omit<ThreeElements["group"], "ref">) {
  const props = useModel("props");
  const g = useMemo(() => {
    const o = part(props.scene, name).clone(true);
    o.traverse((c) => {
      const m = (c as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m?.name === "soft_front") m.emissiveIntensity = 3;
    });
    return o;
  }, [props, name]);
  return <group {...rest}><primitive object={g} /></group>;
}

export const holeUniforms = { uMirrorPass: { value: 0 } };
const holeVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const holeFrag = `uniform float uMirrorPass; uniform vec3 tint; uniform vec2 size; uniform float r; varying vec2 vUv;
  void main(){ vec2 p = abs(vUv-.5)*size; vec2 q = p - (size*.5 - r); if(min(q.x,q.y) > 0.0 && length(q) > r) discard;
  gl_FragColor = uMirrorPass > .5 ? vec4(tint, 1.0) : vec4(0.0); }`;

/**
 * A window in the 3D picture. The matching interface (src/components/journey/screens.tsx) is real HTML underneath the canvas,
 * lined up with this rectangle every frame. `open` scales it from closed to open.
 */
export function Hole({ id, w, range, open, position, rotation }: { id: string; w: number; range: [number, number]; open?: (t: number) => number; position?: [number, number, number]; rotation?: [number, number, number] }) {
  const def = screens[id];
  if (!def) throw new Error(`No interface registered for "${id}"`);
  const h = (w * def.py) / def.px;
  const ref = useRef<THREE.Group>(null);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: holeVert, fragmentShader: holeFrag, blending: THREE.NoBlending, toneMapped: false, side: THREE.DoubleSide,
    uniforms: { ...holeUniforms, tint: { value: new THREE.Color(def.tint ?? "#2a2540").multiplyScalar(def.glow ?? 0.9) }, size: { value: new THREE.Vector2(w, h) }, r: { value: ((def.radius ?? 14) / def.px) * w } },
  }), [def, w, h]);
  useEffect(() => {
    const object = ref.current!;
    panels.set(id, { id, px: def.px, py: def.py, object, width: w });
    return () => { panels.delete(id); mat.dispose(); };
  }, [id, def, w, mat]);
  useFrame(() => {
    const t = journey.t, o = ref.current!;
    const k = t < range[0] || t > range[1] ? 0 : open ? clamp(open(t)) : 1;
    o.visible = k > 0.004;
    o.scale.set(0.82 + 0.18 * k, Math.max(k, 1e-4), 1);
  }, -4);
  return (
    <group ref={ref} position={position} rotation={rotation}>
      {!def.over && <mesh material={mat} renderOrder={-2}><planeGeometry args={[w, h]} /></mesh>}
    </group>
  );
}
