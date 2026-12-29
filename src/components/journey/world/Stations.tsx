"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { bell, clamp, ease, journey, mix, ramp, step } from "../clock";
import { onStreet, Z } from "./camera";
import { glow } from "./glow";
import { FLOOR } from "./Hall";
import { part, useModel } from "./load";
import { Hole, pose, Prop, Rig } from "./Rig";

const near = (z: number) => ({ position: [0, 0, z] as [number, number, number] });

/** an additive glow line between two points that draws itself */
export function Beam({ from, to, draw, range, color = "#7b4dff", width = 0.05, bend = 0.8 }: { from: [number, number, number]; to: [number, number, number]; draw: (t: number) => number; range: [number, number]; color?: string; width?: number; bend?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const { geo, mat } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const m = a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0, bend));
    const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 40, width / 2, 6);
    const mat = new THREE.ShaderMaterial({
      ...glow,
      uniforms: { k: { value: 0 }, time: { value: 0 }, c: { value: new THREE.Color(color) } },
      vertexShader: `varying float u; void main(){ u = uv.x; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform float k,time; uniform vec3 c; varying float u; void main(){ if(u>k) discard; float p = pow(.5+.5*sin((u*3.0-time*.9)*6.283), 10.0); gl_FragColor = vec4(c*(1.6+4.0*p + 5.0*smoothstep(.06,.0,k-u)*step(k,.995)),1.0); }`,
    });
    return { geo, mat };
  }, [from, to, color, width, bend]);
  useFrame(({ clock }) => {
    const t = journey.t, k = t < range[0] || t > range[1] ? 0 : clamp(draw(t));
    ref.current!.visible = k > 0;
    mat.uniforms.k.value = k;
    mat.uniforms.time.value = clock.elapsedTime;
  }, -4);
  return <mesh ref={ref} geometry={geo} material={mat} />;
}

/* ---------- 3 Branding ---------- */
function OldSign() {
  const model = useModel("street");
  const letters = useMemo(() => {
    const g = part(model.scene, "sign_before").clone(true);
    g.visible = true;
    const m = new THREE.MeshStandardMaterial({ color: "#b79f72", roughness: 0.5, metalness: 0.15 });
    g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = m; });
    return g;
  }, [model]);
  return (
    <Rig range={[1.98, 2.36]} idle={0.05} at={(t, o) => {
      const k = step(t, 2.16, 2.34);
      pose(o, 0, mix(0.35, 0.25, k), mix(0, -1.6, k), mix(-0.1, -1.45, k), mix(-0.35, 0, step(t, 1.99, 2.12)), 0, mix(1, 0.62, k));
      o.scale.y *= mix(1, 0.05, k);
    }}>
      <mesh><boxGeometry args={[7.4, 1.25, 0.16]} /><meshStandardMaterial color="#14302a" roughness={0.55} /></mesh>
      <mesh position={[0, 0, -0.02]}><boxGeometry args={[7.6, 1.42, 0.1]} /><meshStandardMaterial color="#0c1f1b" roughness={0.6} /></mesh>
      <group scale={1.95} position={[14.65, -7.08, -0.26]}><primitive object={letters} /></group>
    </Rig>
  );
}

const kit: { name: string; p: [number, number, number]; r: [number, number, number]; s: number; d: number }[] = [
  { name: "kit_box", p: [0.05, -2.95, 0.2], r: [0.12, -0.42, 0], s: 1.75, d: 0 },
  { name: "kit_bag", p: [2.35, -2.95, -0.7], r: [0.05, -0.32, 0], s: 1.5, d: 0.04 },
  { name: "kit_mug", p: [1.5, -2.75, 1.2], r: [0.12, -0.7, 0], s: 1.35, d: 0.07 },
  { name: "kit_vase", p: [-1.55, -2.9, -0.4], r: [0.08, 0, 0], s: 1.45, d: 0.02 },
  { name: "kit_card_a", p: [-2.5, -2.05, 1.5], r: [-0.5, 0.4, 0.16], s: 1.7, d: 0.09 },
  { name: "kit_card_b", p: [-2.15, -2.5, 1.9], r: [-0.55, 0.35, -0.05], s: 1.7, d: 0.1 },
  { name: "kit_letter", p: [-3.7, -0.9, -1.2], r: [-0.06, 0.42, 0.03], s: 1.7, d: 0.06 },
  { name: "kit_book", p: [3.55, -0.62, -0.6], r: [0.02, -0.42, -0.04], s: 1.35, d: 0.05 },
  { name: "kit_tag", p: [3.35, -2.0, 0.9], r: [0, -0.35, 0.2], s: 1.05, d: 0.11 },
];

function Branding() {
  // everything gathers into the mark, and the mark flies on to become the profile picture in the search result
  const gather = (t: number) => step(t, 2.88, 2.985);
  return (
    <group {...near(Z.brand)}>
      <OldSign />
      <Rig range={[2.14, 3]} at={(t, o) => {
        const k = step(t, 2.42, 2.54), g = gather(t);
        pose(o, mix(0, -1.75, k), mix(0.15, 1.05, k), mix(0, -0.6, k) - g * 2, 0, mix(0, 0.16, k), 0, mix(1, 0.56, k));
      }}>
        <Hole id="logo" w={7.2} range={[2.14, 3]} open={(t) => step(t, 2.16, 2.27) * (1 - gather(t))} />
      </Rig>
      <Rig range={[2.26, 3.02]} at={(t, o) => {
        const k = step(t, 2.42, 2.54), g = gather(t), z = g * g;
        pose(o, mix(mix(0, -1.75, k), 0, g), mix(mix(0.15, 1.05, k), 0.2, g), mix(mix(0.45, 0, k), -14, z), 0, mix(mix(0, 0.16, k), Math.PI * 2, g), 0, mix(mix(3.2, 1.79, k), 1.5, g) * step(t, 2.27, 2.33));
      }}>
        <Rig range={[2.2, 3.1]} at={(t, o) => pose(o, 0, mix(-1.2, 0, step(t, 2.28, 2.42)), 0, 0, mix(-1.4, 0, step(t, 2.28, 2.44)))}><Prop name="mark_bowl" /></Rig>
        <Rig range={[2.2, 3.1]} at={(t, o) => pose(o, 0, mix(1.9, 0.21, step(t, 2.34, 2.46)), 0, mix(3, 0, step(t, 2.34, 2.48)))}><Prop name="mark_sun" /></Rig>
      </Rig>
      <Rig range={[2.4, 3]} idle={0.04} at={(t, o) => pose(o, mix(1.75, 0, gather(t)), 1.4, mix(0, -3, gather(t)), 0, -0.2)}>
        <Hole id="type" w={2.55} range={[2.4, 3]} open={(t) => step(t, 2.42, 2.52) * (1 - gather(t))} />
      </Rig>
      {[0, 1, 2, 3].map((i) => (
        <Rig key={i} range={[2.46, 3]} idle={0.03} at={(t, o) => {
          const k = step(t, 2.48 + i * 0.03, 2.6 + i * 0.03), g = gather(t);
          pose(o, mix(0.72 + i * 0.66, 0, g), mix(mix(4, -0.34, k), 0, g), mix(0.2, -3, g), 0, mix(2.6, -0.2, k), 0, mix(1.05, 0.05, g));
        }}><Prop name={`kit_chip_${i}`} /></Rig>
      ))}
      {kit.map((c) => (
        <Rig key={c.name} range={[2.55, 3]} idle={0.035} at={(t, o) => {
          const k = step(t, 2.58 + c.d, 2.72 + c.d), g = gather(t);
          pose(o, mix(c.p[0] * mix(2.2, 1, k), 0, g), mix(mix(-7, c.p[1], k), 0, g), mix(c.p[2] + mix(4, 0, k), -3, g), c.r[0] + (1 - k) * 1.2, c.r[1] + (1 - k) * 2 + g * 2, c.r[2], c.s * mix(1, 0.05, g));
        }}><Prop name={c.name} /></Rig>
      ))}
    </group>
  );
}

/* ---------- 4 Local visibility ---------- */
const ROADS = ["M0 .38H1", "M.3 0V1", "M0 .8 1 .62", "M.72 0 .6 1"];
function MiniMap() {
  const { blocks, roads } = useMemo(() => {
    let r = 11;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    const list: THREE.Matrix4[] = [], m = new THREE.Matrix4();
    for (let i = 0; i < 17; i++) for (let j = 0; j < 9; j++) {
      const x = -3.2 + i * 0.4 + 0.03, z = -1.6 + j * 0.4;
      const u = (x + 3.4) / 6.8, v = (z + 1.8) / 3.6;
      const gap = Math.min(Math.abs(v - 0.38) * 3.6, Math.abs(u - 0.3) * 6.8, Math.abs(v - 0.8 + 0.18 * u) * 3.6, Math.abs(u - 0.72 + 0.12 * v) * 6.8);
      if (gap < 0.27 || rnd() < 0.12) continue;
      const h = 0.06 + rnd() * rnd() * 0.42;
      list.push(m.clone().compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(0.24 + rnd() * 0.1, h, 0.24 + rnd() * 0.1)));
    }
    const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#2c2a40", roughness: 0.6, metalness: 0.1 }), list.length);
    list.forEach((x, i) => blocks.setMatrixAt(i, x));
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 542;
    const g = c.getContext("2d")!;
    g.fillStyle = "#14131f"; g.fillRect(0, 0, 1024, 542);
    g.scale(1024, 542); g.strokeStyle = "#3b3759"; g.lineWidth = 0.055;
    ROADS.forEach((d) => g.stroke(new Path2D(d)));
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    return { blocks, roads: tx };
  }, []);
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const k = (clock.elapsedTime * 0.55) % 1, on = step(journey.t, 3.66, 3.7);
    ring.current!.scale.setScalar(0.2 + k * 1.5 * on);
    (ring.current!.material as THREE.MeshBasicMaterial).color.setRGB(0.93, 0.35, 0.17).multiplyScalar((1 - k) * 1.6 * on);
  });
  return (
    <>
      <mesh position-y={-0.06}><boxGeometry args={[6.9, 0.12, 3.7]} /><meshStandardMaterial color="#1b1a2a" roughness={0.4} metalness={0.4} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.003}><planeGeometry args={[6.8, 3.6]} /><meshStandardMaterial map={roads} roughness={0.7} /></mesh>
      <primitive object={blocks} />
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0.35, 0.02, -0.02]}><ringGeometry args={[0.86, 1, 48]} /><meshBasicMaterial {...glow} /></mesh>
      <Rig range={[3.5, 4.2]} at={(t, o) => {
        const k = ramp(t, 3.6, 3.72), drop = k < 0.6 ? 1 - (k / 0.6) ** 2 : 0.12 * Math.sin(((k - 0.6) / 0.4) * Math.PI);
        pose(o, 0.35, drop * 5.5, -0.02, 0, mix(4, 0, step(t, 3.6, 3.74)), 0, 0.92 * step(t, 3.58, 3.62));
      }}><Prop name="pin" /></Rig>
    </>
  );
}

function Local() {
  return (
    <>
      <group {...near(Z.bar)}>
        <Rig range={[2.9, 3.38]} idle={0.04} at={(t, o) => pose(o, 0, 0, 0)}>
          <Hole id="bar" w={8.1} range={[2.9, 3.36]} open={(t) => step(t, 2.93, 3.01) * (1 - step(t, 3.33, 3.36))} />
        </Rig>
      </group>
      <group {...near(Z.local)}>
        <Rig range={[3.28, 4.05]} at={(t, o) => pose(o, 0, mix(0.1, 0.62, step(t, 3.56, 3.66)), mix(0, -0.6, step(t, 3.56, 3.66)), mix(0, -0.03, step(t, 3.56, 3.66)))}>
          <Hole id="local" w={7.7} range={[3.28, 4.04]} open={(t) => step(t, 3.3, 3.4) * (1 - step(t, 3.96, 4.03))} />
        </Rig>
        <Rig range={[3.5, 4.05]} idle={0.03} at={(t, o) => pose(o, mix(-0.6, -0.9, step(t, 3.6, 3.9)), mix(-6, -2.85, step(t, 3.52, 3.64)), 2.3, 0.4, mix(0.5, 0.16, step(t, 3.52, 3.9)), 0, 0.92 * (1 - step(t, 3.97, 4.04)))}><MiniMap /></Rig>
      </group>
    </>
  );
}

/* ---------- 5 SEO ---------- */
const cards: [number, number][] = [[2.42, 2.0], [2.55, 0.72], [2.55, -0.42], [2.42, -1.56]];
function Seo() {
  const out = (t: number) => 1 - step(t, 4.945, 4.985);
  return (
    <group {...near(Z.seo)}>
      <Rig range={[3.96, 5.1]} at={(t, o) => pose(o, -1.62, -0.1, 0, 0, mix(0.1, 0.04, step(t, 4.1, 4.8)))}>
        <Hole id="seo" w={5.1} range={[3.96, 5.08]} open={(t) => step(t, 3.98, 4.06) * out(t)} />
      </Rig>
      {cards.map(([x, y], i) => (
        <Rig key={i} range={[4, 5.08]} idle={0.035} at={(t, o) => pose(o, mix(8, x, step(t, 4.05 + i * 0.16, 4.15 + i * 0.16)), y, mix(3, 0.7, step(t, 4.05 + i * 0.16, 4.15 + i * 0.16)), 0, -0.2)}>
          <Hole id={`signal${i}`} w={2.2} range={[4, 4.86]} open={(t) => step(t, 4.05 + i * 0.16, 4.12 + i * 0.16) * (1 - step(t, 4.74 + i * 0.015, 4.8 + i * 0.015))} />
        </Rig>
      ))}
      {cards.map(([x, y], i) => <Beam key={i} from={[x - 1.08, y, 0.75]} to={[0.86, 1.5 - i * 0.1, 0.25]} range={[4, 4.86]} draw={(t) => step(t, 4.12 + i * 0.15, 4.24 + i * 0.15) * (1 - step(t, 4.76, 4.84))} width={0.035} bend={0.4} color={i % 2 ? "#3f8cff" : "#7b4dff"} />)}
      <Rig range={[4.75, 5.0]} idle={0.04} at={(t, o) => {
        const k = step(t, 4.76, 4.86);
        pose(o, 2.55, mix(-0.4, 1.05, k), 0.9, 0, mix(-2.4, -0.22, k), 0, 1.3 * k * out(t));
      }}><Prop name="rank_one" /></Rig>
      <Rig range={[4.83, 5.0]} at={(t, o) => {
        const k = step(t, 4.84, 4.91), press = bell(t, 4.912, 4.922, 4.928, 4.94);
        pose(o, mix(3, -1.0, k), mix(-3, 1.4, k), 0.8 - press * 0.25, 0, 0, 0, mix(2.1, 1.75, press) * out(t));
      }}><Prop name="cursor" /></Rig>
    </group>
  );
}

/* ---------- 6 Website ---------- */
function Website() {
  const open = (t: number) => step(t, 5.04, 5.13);
  const flat = (t: number) => step(t, 5.42, 5.56); // exploded layers close onto the page
  const dev = (t: number) => step(t, 5.6, 5.72);
  const gone = (t: number) => 1 - step(t, 5.95, 6.03);
  return (
    <group {...near(Z.site)}>
      <Rig range={[5.02, 5.8]} at={(t, o) => pose(o, 0, mix(0, 0.62, dev(t)), mix(0, 0.1, dev(t)), 0, 0, 0, mix(1, 0.77, dev(t)))}>
        <Hole id="site" w={8.2} range={[5.02, 5.7]} open={(t) => open(t) * (t > 5.695 ? 0 : 1)} />
        <Rig range={[5.15, 5.58]} at={(t, o) => pose(o, 0, -0.17, mix(3.4, 0.05, flat(t)))}><Hole id="wire" w={8.2} range={[5.16, 5.55]} open={(t) => step(t, 5.17, 5.2) * (1 - step(t, 5.51, 5.55))} /></Rig>
        <Rig range={[5.2, 5.58]} at={(t, o) => pose(o, 0, -0.17, mix(1.8, 0.05, flat(t)))}><Hole id="ui" w={8.2} range={[5.24, 5.56]} open={(t) => step(t, 5.25, 5.28) * (1 - step(t, 5.51, 5.55))} /></Rig>
      </Rig>
      <Rig range={[5.58, 6.05]} at={(t, o) => pose(o, 0, mix(-7, -1.55, dev(t)), 0, 0, 0, 0, 2 * gone(t))}>
        <Prop name="laptop_base" />
        <Rig range={[5.58, 6.05]} at={(t, o) => pose(o, 0, 0, 0, mix(1.5, -0.13, step(t, 5.6, 5.715)))}>
          <Prop name="laptop_lid" />
          <Hole id="laptop" w={3.14} position={[0, 1.085, 0.036]} range={[5.695, 6.05]} />
        </Rig>
      </Rig>
      <Rig range={[5.64, 6.05]} at={(t, o) => pose(o, mix(9, 2.62, step(t, 5.68, 5.8)), -1.45, 2.3, -0.08, mix(-1.4, -0.32, step(t, 5.68, 5.84)), 0, 0.98 * gone(t))}>
        <Prop name="tablet" /><Hole id="tablet" w={2.14} position={[0, 0, 0.042]} range={[5.64, 6.05]} />
      </Rig>
      <Rig range={[5.68, 6.05]} at={(t, o) => pose(o, mix(-1, -3.1, step(t, 5.74, 5.86)), mix(-6, -1.15, step(t, 5.74, 5.86)), 3.3, -0.06, mix(1.6, 0.26, step(t, 5.74, 5.88)), 0, 1.75 * gone(t))}>
        <Prop name="phone" /><Hole id="mobile" w={0.72} position={[0, 0, 0.0445]} range={[5.68, 6.05]} />
      </Rig>
    </group>
  );
}

/* ---------- 7 Content ---------- */
function Studio() {
  return (
    <group {...near(Z.studio)}>
      <Rig range={[5.94, 7.04]} at={(t, o) => pose(o, 0.4, FLOOR, -1.6, 0, 0.18, 0, 1.12 * step(t, 5.95, 6.02))}>
        <Prop name="set_sweep" />
        <Prop name="softbox" position={[-3.6, 3.7, 1.6]} rotation={[0.12, 0.95, 0]} />
        <Prop name="softbox" position={[3.9, 3.7, 0.8]} rotation={[0.12, -1.0, 0]} />
      </Rig>
      <Rig range={[5.94, 7.04]} at={(t, o) => pose(o, mix(-3.6, -2.7, step(t, 5.96, 6.2)), FLOOR + 3.12, 3.6, 0, mix(2.5, 2.68, step(t, 6, 6.3)), 0, 1 * step(t, 5.95, 6.02))}><Prop name="cam_body" /></Rig>
      <Rig range={[6.06, 7]} idle={0.03} at={(t, o) => pose(o, 1.1, 1.0, 2.0, 0, -0.1)}>
        <Hole id="grade" w={4.7} range={[6.06, 6.6]} open={(t) => step(t, 6.09, 6.16) * (1 - step(t, 6.52, 6.58))} />
      </Rig>
      <Rig range={[6.3, 7.04]} at={(t, o) => pose(o, 9.35, 0.72, 0)}><Hole id="video" w={6.4} range={[6.3, 7.03]} open={(t) => step(t, 6.33, 6.42) * (1 - step(t, 6.95, 7.02))} /></Rig>
      <Rig range={[6.4, 7.04]} idle={0.03} at={(t, o) => pose(o, 12.3, 1.7, 0.7, 0, -0.22)}><Hole id="copy" w={2.6} range={[6.4, 7.03]} open={(t) => step(t, 6.46, 6.54) * (1 - step(t, 6.95, 7.02))} /></Rig>
      <Rig range={[6.4, 7.04]} idle={0.03} at={(t, o) => pose(o, 11.7, -1.05, 2.1, 0, -0.16)}><Hole id="calendar" w={3.5} range={[6.4, 7.03]} open={(t) => step(t, 6.54, 6.62) * (1 - step(t, 6.95, 7.02))} /></Rig>
    </group>
  );
}

/* ---------- 8 and 9 Social ---------- */
const phones = ["ig", "fb", "li", "yt", "tt"];
const wrap = (k: number) => THREE.MathUtils.euclideanModulo(k + 2.5, 5) - 2.5;
function Phones() {
  return (
    <group {...near(Z.phones)}>
      <Rig range={[6.94, 7.5]} at={(t, o) => pose(o, 0, mix(0, 3.6, step(t, 7.27, 7.42)), mix(0, -3, step(t, 7.27, 7.42)))}>
        <Hole id="footer" w={7.9} range={[6.95, 7.46]} open={(t) => step(t, 6.97, 7.04) * (1 - step(t, 7.38, 7.45))} />
      </Rig>
      {phones.map((id, i) => (
        <Rig key={id} range={[7.18, i ? 8.14 : 8.98]} idle={0.03} at={(t, o) => {
          // the row turns once, so every platform gets its moment in front
          const turn = step(t, 7.5, 7.93) * 5, k = wrap(i - turn), a = Math.abs(k);
          const born = step(t, 7.2 + i * 0.025, 7.36 + i * 0.025), edge = 1 - ramp(a, 2.05, 2.45);
          const x = k * 2.35 * (1 - a * 0.07), z = -a * a * 0.9, ry = -k * 0.3;
          const lone = i ? 1 - step(t, 8.0, 8.1) : 1, grow = i ? 0 : step(t, 8.0, 8.14);
          pose(o, mix(mix(-3 + i * 1.35, x, born), -1.75, grow), mix(-1.05, mix(0, 0.12, grow), born), mix(0.2, z, born), 0, mix(ry, 0.2, grow), 0, mix(0.12, mix(3.05, 3.35, grow), born) * mix(1, edge, born) * lone * (1 - step(t, 8.93, 8.98)));
        }}>
          <Prop name="phone" />
          <Hole id={id} w={0.72} position={[0, 0, 0.0445]} range={[7.18, i ? 8.12 : 8.12]} />
          {i === 0 && <Hole id="reel" w={0.72} position={[0, 0, 0.0445]} range={[8.12, 8.98]} />}
        </Rig>
      ))}
    </group>
  );
}

const PEOPLE = 420;
/** the community: rings of people around the phone that light up as the content reaches them */
function Community() {
  const mesh = useMemo(() => {
    // shoulders, waist, hem: reads as a person rather than a pill
    const g = new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.056, 0.03], [0.05, 0.16], [0.07, 0.27], [0.082, 0.33], [0.07, 0.365], [0.03, 0.385], [0, 0.39]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
    g.scale(1.12, 1, 0.8);
    const head = new THREE.SphereGeometry(0.052, 12, 8);
    head.translate(0, 0.445, 0);
    const merged = new THREE.BufferGeometry();
    const parts = [g.toNonIndexed(), head.toNonIndexed()];
    for (const n of ["position", "normal"]) merged.setAttribute(n, new THREE.Float32BufferAttribute(parts.flatMap((p) => Array.from(p.getAttribute(n).array)), 3));
    const m = new THREE.InstancedMesh(merged, new THREE.MeshStandardMaterial({ color: "#3a3850", roughness: 0.4, metalness: 0.1 }), PEOPLE);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PEOPLE * 3).fill(1), 3);
    (m.material as THREE.MeshStandardMaterial).onBeforeCompile = (s) => {
      // lit people glow: instance colour drives emission
      s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#ifdef USE_INSTANCING_COLOR\n totalEmissiveRadiance += max(vColor.rgb - 1.0, 0.0);\n#elif defined( USE_COLOR )\n totalEmissiveRadiance += max(vColor.rgb - 1.0, 0.0);\n#endif").replace("#include <color_fragment>", "");
    };
    m.frustumCulled = false;
    return m;
  }, []);
  const seats = useMemo(() => {
    let r = 5;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    // four audience groups for the advertising scene, taken from the same crowd
    const groups: [number, number][] = [[-3.1, -1.4], [-0.6, -3.4], [2.1, -3.4], [4.6, -1.4]];
    return Array.from({ length: PEOPLE }, (_, i) => {
      const ring = 1.3 + Math.sqrt(i / PEOPLE) * 7.6, a = i * 2.39996;
      const [gx, gz] = groups[i % 4], ga = rnd() * 6.283, gr = Math.sqrt(rnd()) * 1.05;
      return { x: -1.75 + Math.cos(a) * ring, z: Math.sin(a) * ring * 0.8, ring, gx: gx + Math.cos(ga) * gr, gz: gz + Math.sin(ga) * gr * 0.75, h: 0.85 + rnd() * 0.35, late: rnd(), warm: rnd() < 0.3, group: i % 4 };
    });
  }, []);
  const m = useMemo(() => new THREE.Matrix4(), []), c = useMemo(() => new THREE.Color(), []);
  useFrame(({ clock }) => {
    const t = journey.t;
    mesh.visible = t > 8.02 && t < 9.99;
    if (!mesh.visible) return;
    const ads = t > 8.97, z = ads ? Z.ads : Z.growth, now = clock.elapsedTime;
    const rise = ads ? step(t, 9.0, 9.1) * (1 - step(t, 9.5, 9.6)) : step(t, 8.04, 8.16) * (1 - step(t, 8.93, 8.98));
    const reach = ramp(t, 8.12, 8.82) * 10;
    seats.forEach((s, i) => {
      const x = ads ? s.gx : s.x, zz = ads ? s.gz - 1.2 : s.z;
      const lit = ads ? step(t, 9.3 + s.group * 0.03, 9.4 + s.group * 0.03) * (s.late < 0.82 ? 1 : 0.15) : step(reach, s.ring + s.late * 1.2, s.ring + s.late * 1.2 + 0.9);
      const hop = lit * Math.max(0, Math.sin(now * 2.4 + s.late * 20)) * 0.07;
      const k = Math.max(rise, 1e-3) * s.h * (ads ? 1.15 : 1);
      m.makeScale(k, k, k).setPosition(x, FLOOR + hop, z + zz);
      mesh.setMatrixAt(i, m);
      if (s.warm) c.setRGB(1 + lit * 1.7, 1 + lit * 0.42, 1 + lit * 0.12); else c.setRGB(1 + lit * 0.8, 1 + lit * 0.42, 1 + lit * 2.2);
      mesh.setColorAt(i, c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }, -4);
  return <primitive object={mesh} />;
}

const chipAt: [number, number, number, number][] = [[0.75, 2.7, 1.6, 8.28], [-4.15, 1.2, 1.3, 8.42], [0.95, -1.9, 2.1, 8.56], [-3.9, -1.5, 1.8, 8.68]];
function Growth() {
  return (
    <group {...near(Z.growth)}>
      <Rig range={[8.24, 9.02]} at={(t, o) => pose(o, 2.75, 0.3, 0.2, 0, -0.18)}><Hole id="audience" w={3.35} range={[8.24, 9]} open={(t) => step(t, 8.28, 8.38) * (1 - step(t, 8.92, 8.98))} /></Rig>
      {chipAt.map(([x, y, z, at], i) => (
        <Rig key={i} range={[at, 8.98]} idle={0.05} at={(t, o) => pose(o, x, y + step(t, at, at + 0.4) * 0.25, z, 0, 0, 0, step(t, at, at + 0.05) * (1 - step(t, 8.9, 8.95)))}>
          <Hole id={`chip${i}`} w={i === 0 || i === 3 ? 1.75 : 2.05} range={[at, 8.98]} />
        </Rig>
      ))}
    </group>
  );
}

/* ---------- 10 Performance marketing ---------- */
const adList: { id: string; w: number; x: number; y: number; g: [number, number] }[] = [
  { id: "feed", w: 2.5, x: -3.0, y: 0.75, g: [-3.1, -1.4] },
  { id: "searchad", w: 3.0, x: 0.0, y: 1.95, g: [-0.6, -3.4] },
  { id: "videoad", w: 3.0, x: 0.0, y: 0.1, g: [2.1, -3.4] },
  { id: "display", w: 2.2, x: 2.9, y: 0.85, g: [4.6, -1.4] },
];
function Ads() {
  return (
    <group {...near(Z.ads)}>
      {adList.map((a, i) => (
        <Rig key={a.id} range={[8.96, 9.62]} idle={0.03} at={(t, o) => {
          // one post, multiplied into four formats, each sent to the people it was made for
          const split = i ? step(t, 9.12 + i * 0.015, 9.22 + i * 0.015) : step(t, 9.12, 9.22), go = step(t, 9.36 + i * 0.02, 9.5 + i * 0.02);
          const x = mix(mix(i ? -0.4 : 0, a.x, split), a.g[0], go), y = mix(mix(0.2, a.y, split), -1.35, go), z = mix(mix(i ? -0.3 : 0, 0.3, split), a.g[1] - 1.2, go);
          pose(o, x, y, z, 0, mix(0, -a.g[0] * 0.05, go), 0, mix(i ? mix(0.2, 1, split) : mix(1.5, 1, split), 0.42, go));
        }}>
          <Hole id={a.id} w={a.w} range={[8.96, 9.6]} open={(t) => (i ? step(t, 9.12 + i * 0.015, 9.18 + i * 0.015) : step(t, 8.99, 9.06)) * (1 - step(t, 9.52, 9.58))} />
        </Rig>
      ))}
      {adList.map((a, i) => (
        <Rig key={a.id} range={[9.3, 9.6]} at={(t, o) => pose(o, a.g[0], FLOOR + 1.0, a.g[1] + 0.2, 0, 0, 0, step(t, 9.34 + i * 0.02, 9.4 + i * 0.02) * (1 - step(t, 9.5, 9.55)))}>
          <Hole id={`seg${i}`} w={2.7} range={[9.3, 9.6]} />
        </Rig>
      ))}
      <Rig range={[9.46, 10.03]} at={(t, o) => pose(o, 0, mix(-0.6, 0.1, step(t, 9.48, 9.6)), 0.4, mix(-0.3, 0, step(t, 9.48, 9.6)))}>
        <Hole id="campaign" w={7.9} range={[9.46, 10.02]} open={(t) => step(t, 9.49, 9.58) * (1 - step(t, 9.95, 10.01))} />
      </Rig>
    </group>
  );
}

/* ---------- 11 Remarketing and CRO ---------- */
const VISITORS = 64;
function Visitors() {
  // people arrive, most drift away, and the reminder brings a few back around the loop
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), VISITORS);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(VISITORS * 3), 3);
    m.frustumCulled = false;
    return m;
  }, []);
  const m = useMemo(() => new THREE.Matrix4(), []), c = useMemo(() => new THREE.Color(), []);
  const inn = useMemo(() => new THREE.CatmullRomCurve3([[-9, -3.1, 5], [-5, -3.0, 3.4], [-1.6, -2.95, 2.4], [0.6, -2.9, 1.9]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), []);
  const away = useMemo(() => new THREE.CatmullRomCurve3([[0.6, -2.9, 1.9], [3.6, -3.0, 2.6], [7, -3.1, 1], [9, -3.1, -4]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), []);
  const back = useMemo(() => new THREE.CatmullRomCurve3([[9, -3.1, -4], [5, 3.6, -3.5], [0, 4.1, -2.6], [-3.2, 3, -0.6], [-2.6, 0.4, 0.9], [0.7, -1.4, 1]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const t = journey.t;
    mesh.visible = t > 10 && t < 11;
    if (!mesh.visible) return;
    const on = step(t, 10.04, 10.12) * (1 - step(t, 10.94, 10.99)), returning = step(t, 10.55, 10.66), now = clock.elapsedTime * 0.09 + t * 1.2;
    for (let i = 0; i < VISITORS; i++) {
      const u = THREE.MathUtils.euclideanModulo(now + i / VISITORS, 1), comes = i % 4 === 0;
      let s = 1;
      if (u < 0.4) { inn.getPoint(u / 0.4, p); c.setRGB(0.9, 0.85, 1.3); }
      else if (u < 0.66) { away.getPoint((u - 0.4) / 0.26, p); c.setRGB(0.45, 0.42, 0.6); }
      else if (comes) { back.getPoint((u - 0.66) / 0.34, p); c.setRGB(1.6, 0.8, 6); s = returning * 1.3; }
      else s = 0;
      p.y += Math.sin(i * 7.3) * 0.12; p.z += Math.cos(i * 5.1) * 0.3;
      s *= on;
      m.makeScale(s || 1e-4, s || 1e-4, s || 1e-4).setPosition(p.x, p.y, p.z + Z.cro);
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }, -4);
  return <primitive object={mesh} />;
}
function Cro() {
  const shift = (t: number) => step(t, 10.5, 10.62), out = (t: number) => 1 - step(t, 10.95, 11.02);
  return (
    <group {...near(Z.cro)}>
      <Rig range={[9.98, 10.66]} at={(t, o) => pose(o, mix(-1.9, -6.5, shift(t)), 0.15, mix(0, -5, shift(t)), 0, 0.14)}><Hole id="landA" w={3.35} range={[9.98, 10.64]} open={(t) => step(t, 10.0, 10.08) * (1 - step(t, 10.56, 10.62))} /></Rig>
      <Rig range={[9.98, 11.04]} at={(t, o) => pose(o, mix(1.9, -0.55, shift(t)), 0.15, 0, 0, mix(-0.14, 0, shift(t)))}><Hole id="landB" w={3.35} range={[9.98, 11.03]} open={(t) => step(t, 10.03, 10.11) * out(t)} /></Rig>
      <Rig range={[10.46, 11.04]} idle={0.03} at={(t, o) => pose(o, mix(-7, -3.3, step(t, 10.48, 10.6)), 0.1, 0.9, 0, 0.26, 0, 2.95 * out(t))}><Prop name="phone" /><Hole id="reminder" w={0.72} position={[0, 0, 0.0445]} range={[10.46, 11.03]} /></Rig>
      <Rig range={[10.4, 11.04]} idle={0.03} at={(t, o) => pose(o, 2.72, 0.6, 0.9, 0, -0.14)}><Hole id="tracking" w={2.8} range={[10.4, 11.03]} open={(t) => step(t, 10.6, 10.68) * out(t)} /></Rig>
    </group>
  );
}

/* ---------- 12 Lead generation ---------- */
const travel = new THREE.CatmullRomCurve3([[0, 0.1, Z.form], [0.2, 0.9, Z.form - 5], [0.6, 0.2, Z.form - 14], [-0.5, 0.5, Z.form - 24], [-2.4, 1.6, Z.crm + 6], [-3.3, 2.4, Z.crm + 0.3]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
const gates = Array.from({ length: 7 }, (_, i) => Z.form - 6 - i * 4.6);
function Lead() {
  const glow = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#7b4dff").multiplyScalar(3), toneMapped: false }), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  return (
    <>
      <group {...near(Z.form)}>
        <Rig range={[10.96, 11.66]} at={(t, o) => { const k = step(t, 11.5, 11.6); pose(o, 0, 0, 0, 0, mix(0.06, 0, k), 0, mix(1, 0.5, k)); }}>
          <Hole id="form" w={4.75} range={[10.96, 11.64]} open={(t) => step(t, 10.98, 11.06) * (1 - step(t, 11.52, 11.59))} />
        </Rig>
      </group>
      <Rig range={[11.52, 12.12]} at={(t, o) => {
        travel.getPoint(ease(ramp(t, 11.6, 12.06)), p);
        const k = step(t, 11.54, 11.62);
        pose(o, p.x, p.y, p.z, 0, Math.sin(ramp(t, 11.6, 12.0) * Math.PI) * -0.35, 0, mix(0.7, 1, k) * mix(1, 0.44, step(t, 11.98, 12.08)) * (1 - step(t, 12.08, 12.11)));
      }}>
        <mesh position-z={-0.05}><boxGeometry args={[3.78, 2.32, 0.07]} /><primitive object={glow} attach="material" /></mesh>
        <Hole id="lead" w={3.7} range={[11.52, 12.12]} open={(t) => step(t, 11.54, 11.61)} />
      </Rig>
      {gates.map((z, i) => (
        <Rig key={z} range={[11.5, 12.1]} at={(t, o) => pose(o, 0, 0.3, z, 0, 0, 0, step(t, 11.52 + i * 0.02, 11.64 + i * 0.02))}>
          <mesh><torusGeometry args={[3.5, 0.018, 8, 96]} /><meshBasicMaterial color={new THREE.Color(i % 2 ? "#3f6cff" : "#7b4dff").multiplyScalar(2.2)} toneMapped={false} /></mesh>
        </Rig>
      ))}
    </>
  );
}

/* ---------- 13 CRM ---------- */
function Crm() {
  const out = (t: number) => 1 - step(t, 12.95, 13.01);
  return (
    <group {...near(Z.crm)}>
      <Rig range={[11.9, 13.03]} at={(t, o) => pose(o, 0, 1.38, 0)}><Hole id="crm" w={8.5} range={[11.9, 13.02]} open={(t) => step(t, 11.94, 12.03) * out(t)} /></Rig>
      <Rig range={[12.04, 13.03]} at={(t, o) => pose(o, 0, -1.55, 0.3)}><Hole id="flow" w={8.5} range={[12.06, 13]} open={(t) => step(t, 12.08, 12.14) * out(t)} /></Rig>
      <Rig range={[12.12, 12.62]} idle={0.04} at={(t, o) => pose(o, mix(-2.6, -2.75, step(t, 12.2, 12.5)), mix(-4, -1.1, step(t, 12.16, 12.24)), 2.6, 0, 0.16, 0, 1 - step(t, 12.4, 12.46))}><Hole id="email" w={2.95} range={[12.14, 12.5]} /></Rig>
      <Rig range={[12.26, 12.86]} idle={0.03} at={(t, o) => pose(o, mix(6.5, 2.1, step(t, 12.28, 12.38)), -0.75, 2.6, 0, -0.26, 0, 2.55 * (1 - step(t, 12.72, 12.8)))}>
        <group scale-y={0.84}><Prop name="phone" /></group><Hole id="whatsapp" w={0.72} position={[0, 0, 0.0445]} range={[12.26, 12.86]} />
      </Rig>
      <Rig range={[12.82, 13.03]} idle={0.03} at={(t, o) => pose(o, 1.9, -0.1, 2.2, 0, -0.08, 0, step(t, 12.83, 12.88) * out(t))}><Hole id="converted" w={3.6} range={[12.82, 13.02]} /></Rig>
    </group>
  );
}

/* ---------- 14 Analytics ---------- */
const src: [number, number, number][] = [[-3.4, 3.2, -1.5], [-1.1, 3.75, -2], [1.5, 3.75, -2], [3.9, 3.1, -1.5], [-3.9, -2.75, 0.8], [-0.1, -3.0, 1.2], [3.6, -2.75, 0.8]];
function Data() {
  return (
    <group {...near(Z.data)}>
      <Rig range={[12.96, 14]} at={(t, o) => pose(o, 0, 0.1, 0)}><Hole id="revenue" w={6.3} range={[12.96, 14]} open={(t) => step(t, 13.04, 13.13) * (1 - bell(t, 13.4, 13.47, 13.8, 13.87))} /></Rig>
      {src.map((p, i) => (
        <group key={i}>
          <Rig range={[12.98, 13.5]} idle={0.04} at={(t, o) => pose(o, ...p, 0, 0, 0, step(t, 13.0 + i * 0.012, 13.06 + i * 0.012) * (1 - step(t, 13.4, 13.46)))}><Hole id={`src${i}`} w={2.15} range={[12.98, 13.5]} /></Rig>
          <Beam from={p} to={[p[0] * 0.55, p[1] > 0 ? 2.1 : -1.95, 0.05]} range={[13, 13.45]} draw={(t) => step(t, 13.06 + i * 0.015, 13.16 + i * 0.015) * (1 - step(t, 13.38, 13.44))} color={i % 2 ? "#3f8cff" : "#7b4dff"} bend={0.5} width={0.04} />
        </group>
      ))}
      <Rig range={[13.2, 14]} at={(t, o) => pose(o, 5.75, 0.1, 0.2, 0, 0.05)}><Hole id="funnel" w={3.6} range={[13.2, 13.99]} open={(t) => step(t, 13.36, 13.44)} /></Rig>
      <Rig range={[13.2, 14]} at={(t, o) => pose(o, 9.95, 0.1, 0.5, 0, -0.1)}><Hole id="attribution" w={4.0} range={[13.2, 13.99]} open={(t) => step(t, 13.4, 13.48)} /></Rig>
    </group>
  );
}

/* ---------- 15 Back on the street ---------- */
const pops: [number, number, number, number][] = [[-4.0, 2.55, 2.6, 14.3], [-7.1, 2.75, 1.4, 14.38], [-10.2, 2.6, 2.4, 14.46]];
function Finale() {
  const ring = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color("#6f52ff").multiplyScalar(2.2), transparent: true, toneMapped: false }), []);
  const show = (t: number) => step(t, 14.62, 14.82);
  return (
    <>
      {pops.map(([x, y, z, at], i) => (
        <Rig key={i} range={[at, 16]} idle={0.04} at={(t, o) => pose(o, x, y, z, 0, 0, 0, step(t, at, at + 0.05) * (1 - step(t, 14.66, 14.74)))}><Hole id={`pop${i}`} w={i === 1 ? 1.5 : 1.35} range={[at, 14.76]} /></Rig>
      ))}
      <Rig range={[14.58, 16]} at={(t, o) => pose(o, 1.2, 13.4, 1, 0.4, 0, 0, show(t))}>
        <mesh rotation-x={Math.PI / 2} material={ring}><torusGeometry args={[1, 0.0016, 6, 160]} /></mesh>
        <group scale={[14.8, 1, 5.3]}><mesh rotation-x={Math.PI / 2} material={ring}><torusGeometry args={[1, 0.0022, 6, 200]} /></mesh></group>
      </Rig>
      {Array.from({ length: 9 }, (_, i) => (
        <Rig key={i} range={[14.58, 16]} at={(t, o, now) => {
          const a = (i / 9) * Math.PI * 2 + now * 0.05 + (1 - show(t)) * 1.2;
          pose(o, 1.2 + Math.cos(a) * 14.8, 13.4 - Math.sin(a) * 2.06, 1 + Math.sin(a) * 4.9, 0, 0, 0, show(t) * (0.9 + Math.sin(a) * 0.12));
        }}><Hole id={`orbit${i}`} w={4.1} range={[14.58, 16]} /></Rig>
      ))}
    </>
  );
}

export function Stations() {
  const hall = useRef<THREE.Group>(null);
  useFrame(() => void (hall.current!.visible = !onStreet(journey.t)), -5);
  return (
    <>
      <group ref={hall}>
        <Branding /><Local /><Seo /><Website /><Studio /><Phones /><Community /><Growth /><Ads /><Visitors /><Cro /><Lead /><Crm /><Data />
      </group>
      <Finale />
    </>
  );
}
