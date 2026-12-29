"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { clamp, journey, mix, ramp, step } from "../clock";
import { GROUND_LAYER } from "./baked";
import { CUT_IN, CUT_OUT, onStreet } from "./camera";
import { blob, useModel } from "./load";

type Pose = { x: number; z: number; ry: number; y?: number; w: Partial<Record<string, number>>; at: Partial<Record<string, number>> };
type Act = (t: number, now: number) => Pose | null;

/** metres covered by one walk cycle (pipeline/characters.py) */
const STRIDE = { m: 1.4959, f: 1.5966 };

function Person({ name, act }: { name: string; act: Act }) {
  const model = useModel(name);
  const ref = useRef<THREE.Group>(null);
  const { mixer, clips, scene } = useMemo(() => {
    const scene = model.scene;
    scene.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isMesh) return;
      m.frustumCulled = false;
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.metalness = 0;
      mat.roughness = 0.72;
      if (/opacity/.test(mat.name)) { mat.alphaTest = 0.4; mat.transparent = false; mat.side = THREE.DoubleSide; }
      if (mat.normalScale) mat.normalScale.setScalar(0.8);
    });
    const mixer = new THREE.AnimationMixer(scene);
    const clips = Object.fromEntries(model.animations.map((c) => {
      const a = mixer.clipAction(c);
      a.play();
      a.setEffectiveWeight(0);
      return [c.name, a];
    }));
    return { mixer, clips, scene };
  }, [model]);
  useFrame(({ clock }) => {
    const o = ref.current!, p = act(journey.t, clock.elapsedTime);
    o.visible = !!p;
    if (!p) return;
    o.position.set(p.x, p.y ?? 0.012, p.z);
    o.rotation.y = p.ry;
    for (const n in clips) {
      const a = clips[n], w = p.w[n] ?? 0;
      a.setEffectiveWeight(w);
      if (w > 0) a.time = THREE.MathUtils.euclideanModulo(p.at[n] ?? 0, 1) * a.getClip().duration;
    }
    mixer.update(0);
  }, -4);
  return (
    <group ref={ref} visible={false} userData={{ noEnv: true }}>
      <primitive object={scene} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.006} layers={GROUND_LAYER} renderOrder={2}>
        <planeGeometry args={[1.15, 0.95]} />
        <meshBasicMaterial map={blob()} transparent depthWrite={false} color="#000" toneMapped={false} />
      </mesh>
    </group>
  );
}

/** the owner's walk: from the shop door, along the pavement, through the doors, to the strategy table */
const route = new THREE.CatmullRomCurve3([[-6.2, 1.55], [-5.2, 1.75], [-3, 2.0], [2, 2.05], [6.4, 2.0], [7.8, 1.55], [8.42, 0.4], [8.5, -1.4], [8.6, -3.2], [9.3, -4.9], [9.62, -5.75]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
const LEN = route.getLength();
const p = new THREE.Vector3(), q = new THREE.Vector3();
const turn = (a: number, b: number, k: number) => a + THREE.MathUtils.euclideanModulo(b - a + Math.PI, Math.PI * 2) * k - Math.PI * k;

const owner: Act = (t, now) => {
  if (t >= CUT_OUT) return { x: -7.2, z: 1.3, ry: 0.3, w: { talk: 1 }, at: { talk: now / 8 } };
  if (t >= CUT_IN) return null;
  // eases away from the shop and settles beside the table
  const a = ramp(t, 0.6, 1.5);
  const s = clamp(a < 0.1 ? (a * a) / 0.19 : a > 0.92 ? 1 - ((1 - a) * (1 - a)) / 0.152 : 0.0526 + ((a - 0.1) / 0.82) * (0.9579 - 0.0526));
  route.getPointAt(s, p);
  route.getPointAt(Math.min(1, s + 0.012), q);
  if (s > 0.985) { route.getPointAt(0.985, p); route.getPointAt(1, q); q.sub(p); route.getPointAt(s, p); q.add(p); }
  const dir = Math.atan2(q.x - p.x, q.z - p.z);
  const go = Math.min(ramp(t, 0.585, 0.63), 1 - ramp(t, 1.485, 1.52));
  const ry = t < 1 ? turn(0.12, dir, step(t, 0.52, 0.66)) : turn(dir, Math.PI + 0.18, step(t, 1.46, 1.54));
  return { x: p.x, z: p.z, ry, w: { walk: go, idle: t < 1 ? 1 - go : 0, listen: t < 1 ? 0 : 1 - go }, at: { walk: (s * LEN) / STRIDE.m, idle: now / 7, listen: now / 7 } };
};

const inOffice = (t: number) => t > 0.3 && t < CUT_IN;
/** someone walking along the pavement for as long as the page is open */
const passer = (stride: number, z: number, speed: number, offset: number, dir: 1 | -1, on: (t: number) => boolean, clip = "walk"): Act => (t, now) => {
  if (!on(t)) return null;
  const d = (now * speed + offset) % 44;
  return { x: dir * (d - 22), z, ry: (dir * Math.PI) / 2, w: { [clip]: 1 }, at: { [clip]: d / stride } };
};
const before = (t: number) => t < 1.3;
const c1 = passer(STRIDE.m, 3.1, 1.28, 25, -1, before);
const c2 = passer(STRIDE.f, 2.75, 1.34, 13, 1, before);

/** after: they stop, look, message, walk in */
const visitor = (stride: number, from: [number, number], to: [number, number], period: number, offset: number): Act => (t, now) => {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]), d = (now * 1.25 + offset) % period;
  if (d > L) return null;
  const k = d / L;
  return { x: mix(from[0], to[0], k), z: mix(from[1], to[1], k), ry: Math.atan2(to[0] - from[0], to[1] - from[1]), w: { walk: 1 }, at: { walk: d / stride } };
};
const enter = visitor(STRIDE.m, [2.5, 2.6], [-6.9, -0.6], 14, 4);
const stroll = visitor(STRIDE.f, [-15, 3.0], [9, 2.7], 34, 9);

export function Owner() {
  return <Person name="owner" act={owner} />;
}

export function Cast() {
  return (
    <>
      <Person name="strategist" act={(t, now) => (inOffice(t) ? { x: 5.0, z: -11.4, ry: 1.0, w: { present: 1 }, at: { present: now / 9 } } : null)} />
      <Person name="director" act={(t, now) => (inOffice(t) ? { x: 11.0, z: -7.7, ry: -1.9, w: { listen: 1 }, at: { listen: now / 8 + 0.3 } } : null)} />
      <Person name="analyst" act={(t, now) => (inOffice(t) ? { x: 12.4, z: -10.6, ry: -1.0, w: { talk: 1 }, at: { talk: now / 8.5 } } : null)} />
      <Person name="designer" act={(t, now) => (inOffice(t) ? { x: 5.22, z: -6.9, ry: -1.571, w: { sit: 1 }, at: { sit: now / 10 } } : null)} />
      <Person name="customer_a" act={(t, now) => (t >= CUT_OUT ? { x: -4.0, z: 2.6, ry: -0.5, w: { phone: 1 }, at: { phone: now / 9 } } : null)} />
      <Person name="customer_b" act={(t, now) => (t >= CUT_OUT ? enter(t, now) : c1(t, now))} />
      <Person name="customer_c" act={(t, now) => (t >= CUT_OUT ? stroll(t, now) : c2(t, now))} />
    </>
  );
}

const SKY = new THREE.Color("#5f6cff"), HALL = new THREE.Color("#55507e"), WHITE = new THREE.Color("#fff4e8"), WARM = new THREE.Color("#ffb070"), VIOLET = new THREE.Color("#8a5cff");
/** lights for people and objects; baked surfaces ignore them */
export function Lights() {
  const hemi = useRef<THREE.HemisphereLight>(null), key = useRef<THREE.DirectionalLight>(null), rim = useRef<THREE.DirectionalLight>(null);
  useFrame(() => {
    const t = journey.t, street = onStreet(t), inside = street && t < 5 ? step(t, 1.26, 1.4) : 0;
    const h = hemi.current!, k = key.current!, r = rim.current!;
    if (street) {
      h.color.copy(SKY).lerp(WHITE, inside);
      h.groundColor.set("#3a2a24");
      h.intensity = mix(0.55, 1.5, inside);
      k.color.copy(WARM).lerp(WHITE, inside);
      k.intensity = mix(t > 5 ? 2.2 : 1.5, 1.6, inside);
      k.position.set(mix(-3, 1, inside), mix(4, 7, inside), mix(5, 2, inside));
      r.color.copy(VIOLET);
      r.intensity = mix(1.3, 0.9, inside);
      r.position.set(mix(6, 0, inside), 3, mix(-1, -8, inside));
    } else {
      h.color.copy(HALL);
      h.groundColor.set("#101018");
      h.intensity = 1.1;
      k.color.copy(WHITE);
      k.intensity = 3.6;
      k.position.set(-4, 7, 8);
      r.color.copy(VIOLET);
      r.intensity = 1.8;
      r.position.set(6, 3, -6);
    }
  }, -5);
  return (
    <>
      <hemisphereLight ref={hemi} />
      <directionalLight ref={key} />
      <directionalLight ref={rim} />
    </>
  );
}
