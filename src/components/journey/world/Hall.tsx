"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { journey, ramp } from "../clock";
import { GROUND_LAYER, voidFloor } from "./baked";
import { onStreet, Z } from "./camera";
import { glow } from "./glow";

export const FLOOR = -3.3;
const END = Z.data - 70;

const dome = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  vertexShader: `varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  // almost black, with one band of light far down the hall where the line is heading
  fragmentShader: `varying vec3 d; void main(){ vec3 n = normalize(d); float y = n.y; float ahead = pow(max(-n.z,0.0), 3.0);
    vec3 c = vec3(.0022,.0022,.0036) + vec3(.030,.014,.080)*exp(-abs(y+.015)*22.0)*ahead + vec3(.0035,.0042,.0125)*exp(-abs(y-.02)*5.0)*ahead;
    gl_FragColor = vec4(c, 1.0); }`,
});

/** the line of light: starts at the shop door, ends at the dashboard, and is only lit as far as the story has got */
export const lineCurve = new THREE.CatmullRomCurve3(
  ([[0, 14], [0, Z.brand + 5], [1.6, Z.brand - 8], [-1.2, Z.bar + 6], [0, Z.bar - 8], [1.8, Z.local + 6], [-1.4, Z.seo + 12], [0, Z.seo], [2.2, Z.site + 14], [0, Z.site], [-2, Z.studio + 14], [4, Z.studio], [0, Z.phones + 12], [0, Z.phones], [1.6, Z.ads + 14], [0, Z.ads], [-1.8, Z.cro + 14], [0, Z.cro], [0, Z.form + 8], [0, Z.form - 12], [0, Z.crm + 10], [1, Z.crm - 8], [0, Z.data + 6], [0, END]] as [number, number][])
    .map(([x, z]) => new THREE.Vector3(x, FLOOR + 0.03, z)),
  false, "centripetal",
);
const lineMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
  uniforms: { head: { value: 0 }, time: { value: 0 }, eye: { value: 0 } },
  vertexShader: `varying vec2 vUv; varying float wz; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.0); wz = w.z; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float head, time, eye; varying vec2 vUv; varying float wz;
    void main(){ float x = abs(vUv.y-.5)*2.0; float core = smoothstep(.34,.14,x); float halo = pow(1.0-x, 3.0);
      float lit = smoothstep(head-6.0, head, wz); float pulse = .75 + .6*pow(.5+.5*sin(wz*.35 + time*2.2), 12.0);
      vec3 c = mix(vec3(.36,.16,1.0), vec3(.12,.34,1.0), .5+.5*sin(wz*.03));
      float far = exp(-abs(wz-eye)*.022);
      vec3 o = c*(core*5.0*pulse + halo*.55)*lit*far + c*core*.12*(1.0-lit)*far;
      gl_FragColor = vec4(o, clamp(core+halo*.5,0.0,1.0)*far*mix(.4,1.0,lit)); }`,
});

/** flat ribbon that follows a curve lying on the floor */
export function ribbon(curve: THREE.Curve<THREE.Vector3>, n: number, width: number) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3(), t = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    curve.getPointAt(i / n, p);
    curve.getTangentAt(i / n, t);
    const nx = -t.z, nz = t.x;
    for (const s of [-1, 1]) { pos.push(p.x + nx * s * width, p.y, p.z + nz * s * width); uv.push(i / n, s * 0.5 + 0.5); }
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

const DUST = 460;
const dustMat = new THREE.ShaderMaterial({
  ...glow,
  uniforms: { eye: { value: new THREE.Vector3() }, time: { value: 0 }, rush: { value: 0 } },
  // each mote is a thin quad that stretches along the direction of travel: motion blur for free
  vertexShader: `attribute vec3 seed; uniform vec3 eye; uniform float time, rush; varying float a; varying vec2 q;
    void main(){ vec3 box = vec3(26.0, 13.0, 60.0); vec3 p = seed*box; p.y += sin(time*.16 + seed.x*40.0)*.5; p.x += time*.08*(seed.y-.5);
      vec3 rel = mod(p - eye*vec3(1.0,1.0,1.0) + box*.5, box) - box*.5; vec3 w = eye + rel; w.z -= 26.0;
      float s = .016 + .024*fract(seed.z*17.0)*fract(seed.x*13.0); float len = s + abs(rush)*.9; q = uv*2.0-1.0;
      vec3 v = w + vec3(position.x*s, position.y*s*step(abs(position.x),1.0), position.z*len); a = smoothstep(${(FLOOR + 0.1).toFixed(2)}, ${(FLOOR + 1.2).toFixed(2)}, w.y) * (.35+.65*fract(seed.x*31.0)) / (1.0+abs(rush)*2.2);
      vec4 m = viewMatrix*vec4(v,1.0); a *= smoothstep(-1.0,-5.0,m.z)*smoothstep(-58.0,-30.0,m.z); gl_Position = projectionMatrix*m; }`,
  fragmentShader: `varying float a; varying vec2 q; void main(){ float g = exp(-dot(q,q)*3.2) - .04; if(g < 0.0) discard; gl_FragColor = vec4(vec3(.66,.60,1.0)*a*g*.7, 1.0); }`,
});

export function Hall() {
  const root = useRef<THREE.Group>(null);
  const floor = useMemo(() => voidFloor(), []);
  const line = useMemo(() => ribbon(lineCurve, 900, 0.17), []);
  const { fins, edges, count } = useMemo(() => {
    const list: [number, number, number][] = [];
    for (let z = 20; z > END; z -= 7) for (const s of [-1, 1]) {
      // the camera travels sideways in the studio and along the dashboards: keep the pillars out of its way
      const wide = s > 0 && ((z < Z.studio + 18 && z > Z.studio - 16) || (z < Z.data + 18 && z > Z.data - 16)) ? 12 : 0;
      list.push([s * (12.5 + wide + 2.2 * Math.sin(z * 0.11 + s)), z, s]);
    }
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 60, 2.2), new THREE.MeshStandardMaterial({ color: "#0a0a0f", roughness: 0.5, metalness: 0.2, envMapIntensity: 0.5 }), list.length);
    const edges = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 60, 0.035), new THREE.MeshBasicMaterial({ toneMapped: false }), list.length);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    list.forEach(([x, z, s], i) => {
      m.makeTranslation(x, FLOOR + 30, z);
      fins.setMatrixAt(i, m);
      m.makeTranslation(x - s * 0.16, FLOOR + 30, z + 1.1);
      edges.setMatrixAt(i, m);
      edges.setColorAt(i, c.setRGB(...(i % 6 < 4 ? [0.3, 0.15, 0.95] : [0.12, 0.3, 0.95]) as [number, number, number]).multiplyScalar(i % 8 < 2 ? 1.7 : i % 8 < 4 ? 0.5 : 0.1));
    });
    fins.computeBoundingSphere(); edges.computeBoundingSphere();
    return { fins, edges, count: list.length };
  }, []);
  const dust = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    // two crossed quads: one faces the camera, one lies along z for the streak
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0, -1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
    let r = 7;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    g.setAttribute("seed", new THREE.InstancedBufferAttribute(Float32Array.from({ length: DUST * 3 }, rnd), 3));
    g.instanceCount = DUST;
    return g;
  }, []);
  useEffect(() => () => { fins.dispose(); edges.dispose(); line.dispose(); dust.dispose(); floor.dispose(); }, [fins, edges, line, dust, floor]);

  useFrame(({ camera, clock }) => {
    const t = journey.t, on = !onStreet(t);
    root.current!.visible = on;
    if (!on) return;
    const e = camera.position;
    lineMat.uniforms.head.value = e.z - 11 - 3 * ramp(t, 2, 2.2);
    lineMat.uniforms.eye.value = e.z;
    lineMat.uniforms.time.value = clock.elapsedTime;
    dustMat.uniforms.eye.value.copy(e);
    dustMat.uniforms.time.value = clock.elapsedTime;
    const target = THREE.MathUtils.clamp(journey.speed * 0.8, -1.4, 1.4);
    dustMat.uniforms.rush.value += (target - dustMat.uniforms.rush.value) * 0.15;
    root.current!.children[0].position.copy(e);
  }, -3);

  return (
    <group ref={root}>
      <mesh material={dome} scale={150} renderOrder={-10}><sphereGeometry args={[1, 32, 20]} /></mesh>
      <mesh material={floor} rotation-x={-Math.PI / 2} position={[0, FLOOR, (END + 40) / 2]} layers={GROUND_LAYER}><planeGeometry args={[90, 40 - END + 60]} /></mesh>
      <mesh geometry={line} material={lineMat} layers={GROUND_LAYER} renderOrder={1} />
      <primitive object={fins} key={`f${count}`} />
      <primitive object={edges} />
      <mesh geometry={dust} material={dustMat} frustumCulled={false} layers={GROUND_LAYER} />
    </group>
  );
}

/** studio lighting for reflections on devices, print and ceramics */
export function hallEnvironment(gl: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0.012, 0.012, 0.02);
  const strip = (x: number, y: number, z: number, w: number, h: number, c: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  strip(0, 9, 3, 12, 4, [4.2, 4.0, 3.9]);
  strip(-9, 3, 6, 2.2, 9, [3.2, 3.1, 3.4]);
  strip(10, 2, 2, 1.4, 10, [1.6, 1.0, 3.6]);
  strip(-10, 1, -5, 1.4, 10, [0.7, 1.3, 3.4]);
  strip(5, -1, 10, 6, 1, [0.8, 0.8, 1.1]);
  const pm = new THREE.PMREMGenerator(gl);
  const t = pm.fromScene(s, 0.02).texture;
  pm.dispose();
  return t;
}
