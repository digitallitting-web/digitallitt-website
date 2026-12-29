"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { clamp, journey, step } from "./clock";
import { deck } from "./deck";
import { elements, projectPanels } from "./panels";
import { screens } from "./screens";
import { stops } from "./scroll";
import { Mirror, mirrorUniforms } from "./world/baked";
import { CUT_IN, CUT_OUT, driveCamera, onStreet } from "./world/camera";
import { FLOOR, Hall, hallEnvironment } from "./world/Hall";
import { Cast, Lights, Owner } from "./world/People";
import { Post } from "./world/post";
import { holeUniforms } from "./world/Rig";
import { Stations } from "./world/Stations";
import { Street } from "./world/Street";

/** 2: reflections, 4x antialiasing. 1: reflections, 2x. 0: neither. Chosen automatically; force it with ?quality=0..2 */
type Tier = 0 | 1 | 2;
const MAX_DPR = [1, 1.25, 1.75];
export const forcedTier = () => {
  const q = new URLSearchParams(location.search).get("quality");
  return q === "0" || q === "1" || q === "2" ? (Number(q) as Tier) : null;
};

function Director({ tier, onSlow, onFail }: { tier: Tier; onSlow: () => void; onFail: () => void }) {
  const { gl, scene, camera, size, viewport } = useThree();
  const post = useMemo(() => new Post(tier === 2 ? 4 : tier === 1 ? 2 : 0), [tier]);
  const mirror = useMemo(() => (tier ? new Mirror() : null), [tier]);
  const hallEnv = useMemo(() => hallEnvironment(gl), [gl]);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const slow = useRef({ time: 0, frames: 0, last: 0, z: 0 });
  const next = useRef(0);

  useEffect(() => {
    camera.layers.enable(1);
    const move = (e: PointerEvent) => { pointer.current.tx = (e.clientX / innerWidth) * 2 - 1; pointer.current.ty = (e.clientY / innerHeight) * 2 - 1; };
    if (matchMedia("(pointer: fine)").matches) addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, [camera]);
  useEffect(() => () => post.dispose(), [post]);
  useEffect(() => {
    mirrorUniforms.uMirrorK.value = mirror ? 1 : 0;
    if (mirror) mirrorUniforms.tMirror.value = mirror.rt.texture;
    return () => mirror?.dispose();
  }, [mirror]);

  useFrame((_, dt) => {
    next.current = deck.aim(dt);
    if (deck.live < 0) deck.move(next.current, gl.domElement);
    journey.tick(Math.min(dt, 0.1));
    const p = pointer.current, k = 1 - Math.exp(-dt * 3);
    p.x += (p.tx - p.x) * k;
    p.y += (p.ty - p.y) * k;
    driveCamera(camera as THREE.PerspectiveCamera, journey.t, size.width, size.height, p.x, p.y);
    if (!onStreet(journey.t)) { scene.environment = hallEnv; scene.environmentIntensity = 1.25; }
  }, -10);

  useFrame(({ clock }, dt) => {
    const t = journey.t, street = onStreet(t), cam = camera as THREE.PerspectiveCamera;
    scene.fog = street ? null : fog;
    if (mirror) {
      holeUniforms.uMirrorPass.value = 1;
      mirror.render(gl, scene, cam, street ? (cam.position.z < 1.5 && t < 5 ? 0.012 : -0.06) : FLOOR);
      holeUniforms.uMirrorPass.value = 0;
    }
    post.setSize(Math.round(size.width * viewport.dpr), Math.round(size.height * viewport.dpr));
    const u = post.final.uniforms, s = slow.current;
    u.exposure.value = street ? 1.45 : 1.12;
    u.bloom.value = street ? 0.4 : 0.7;
    u.time.value = clock.elapsedTime % 7;
    // a touch of radial motion blur while the camera is really travelling
    const v = Math.abs(cam.position.z - s.z) / Math.max(dt, 0.004);
    s.z = cam.position.z;
    u.speed.value += (clamp((v - 26) * 0.0011, 0, 0.055) - u.speed.value) * 0.25;
    if (v > 900) u.speed.value = 0;
    // both cuts happen in the dark: the interfaces close, the light goes, the next place appears
    u.fade.value = 1 - Math.max(step(t, CUT_IN - 0.022, CUT_IN - 0.002) * (1 - step(t, CUT_IN, CUT_IN + 0.045)), 0) * 0.94;
    post.render(gl, scene, cam);
    projectPanels(cam, size.width, size.height);
    if (next.current !== deck.live) deck.move(next.current, gl.domElement);

    s.time += dt; s.frames++;
    if (s.frames >= 80) {
      const ms = (s.time / s.frames) * 1000;
      s.time = s.frames = 0;
      if (ms > 26 && !document.hidden) { s.last++; if (tier === 0 && ms > 70 && s.last > 2) onFail(); else if (s.last > 1) { s.last = 0; onSlow(); } } else s.last = 0;
    }
  }, 1);
  return null;
}
const fog = new THREE.FogExp2("#04040a", 0.021);

/** compiles every shader before the curtain goes up, so scrolling never waits for the GPU */
function Warm({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let live = true;
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    gl.setRenderTarget(rt);
    const done = () => { rt.dispose(); if (live) onReady(); };
    const p = gl.compileAsync(scene, camera);
    gl.setRenderTarget(null);
    p.then(done, done);
    return () => { live = false; };
  }, [gl, scene, camera, onReady]);
  return null;
}

class Boundary extends Component<{ onError: (e: Error) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: Error) { this.props.onError(e); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** HTML interfaces, mounted a little before they are needed and removed after */
function Screens({ over }: { over: boolean }) {
  const [slot, setSlot] = useState(0);
  const [ahead, setAhead] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => journey.subscribe((t) => setSlot(Math.round(t * 4))), []);
  useEffect(() => {
    const id = setInterval(() => {
      // while the camera moves the browser may scale a cached picture of each interface; at rest it redraws them sharp
      root.current?.toggleAttribute("data-moving", journey.speed > 0.012);
      // towards the end of a section, the next one gets its interfaces ready
      setAhead(journey.played > 0.6 && deck.live < stops.length - 1 ? deck.live + 1 : -1);
    }, 160);
    return () => clearInterval(id);
  }, []);
  const near = ([a, b]: [number, number], t: number) => t >= a - 0.5 && t <= b + 0.3;
  return (
    <div ref={root} className="j-screens absolute inset-0 overflow-hidden" aria-hidden inert>
      {Object.entries(screens).filter(([, s]) => !!s.over === over && (near(s.range, slot / 4) || (ahead >= 0 && near(s.range, stops[ahead].from)))).map(([id, s]) => (
        <div key={id} ref={(el) => { if (el) elements.set(id, el); return () => void elements.delete(id); }} className="absolute left-0 top-0 origin-top-left overflow-hidden" style={{ width: s.px, height: s.py, borderRadius: s.radius ?? (over ? 0 : 14), visibility: "hidden", overflow: over ? "visible" : "hidden" }}>
          {s.node}
        </div>
      ))}
    </div>
  );
}

export default function Stage({ active, onReady, onProgress, onFail }: { active: boolean; onReady: () => void; onProgress: (p: number) => void; onFail: (why: string) => void }) {
  const forced = useMemo(() => forcedTier(), []);
  const [tier, setTier] = useState<Tier>(() => forced ?? (navigator.hardwareConcurrency >= 8 ? 2 : 1));
  const [set, setSet] = useState(false); // the street is standing: load everything behind it
  const [warm, setWarm] = useState(false);

  useEffect(() => {
    const m = THREE.DefaultLoadingManager;
    m.onProgress = (_, a, b) => onProgress(a / Math.max(b, 24));
    return () => { m.onProgress = () => {}; };
  }, [onProgress]);
  const error = useCallback((e: Error) => { console.error("The 3D journey could not start:", e); onFail(e.message); }, [onFail]);
  const slow = useCallback(() => { if (forced === null) setTier((v) => Math.max(0, v - 1) as Tier); }, [forced]);
  const fail = useCallback(() => { if (forced === null) onFail("slow"); }, [forced, onFail]);
  const ready = useCallback(() => setSet(true), []);
  const compiled = useCallback(() => { setWarm(true); deck.ready = true; onReady(); }, [onReady]);
  useEffect(() => {
    addEventListener("resize", deck.forget);
    return () => { removeEventListener("resize", deck.forget); deck.reset(); };
  }, []);

  return (
    <Boundary onError={error}>
      <Screens over={false} />
      <Canvas
        className="!absolute inset-0"
        style={{ pointerEvents: "none" }}
        dpr={[1, MAX_DPR[tier]]}
        frameloop={active ? "always" : "never"}
        gl={{ alpha: true, antialias: false, stencil: false, powerPreference: "high-performance" }}
        camera={{ fov: 36, near: 0.3, far: 220, position: [1.2, 3, 27] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NoToneMapping;
          gl.setClearColor(0x000000, 1);
          gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); onFail("context lost"); });
        }}
      >
        <Lights />
        <Suspense fallback={null}>
          <Street onReady={ready} />
          <Owner />
          {set && !warm && <Warm onReady={compiled} />}
        </Suspense>
        {set && <Suspense fallback={null}><Cast /></Suspense>}
        <Hall />
        {set && <Suspense fallback={null}><Stations /></Suspense>}
        <Director tier={tier} onSlow={slow} onFail={fail} />
      </Canvas>
      <Screens over />
    </Boundary>
  );
}
