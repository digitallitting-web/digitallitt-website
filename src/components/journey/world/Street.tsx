"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { journey, step, mix } from "../clock";
import { bakeMaterial, GROUND_LAYER, lightMix } from "./baked";
import { CUT_OUT, onStreet, TABLET } from "./camera";
import { lightTexture, part, useModel } from "./load";
import { Hole } from "./Rig";

const sky = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
  vertexShader: `varying vec3 d; void main(){ d = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p; }`,
  // the same dusk gradient that lights the bake (pipeline/street.py, world())
  fragmentShader: `varying vec3 d; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
    void main(){ float y = clamp(normalize(d).y, 0.0, 1.0); vec3 c = vec3(.20,.135,.19);
      c = mix(c, vec3(.23,.15,.22), smoothstep(0.0,.06,y)); c = mix(c, vec3(.115,.10,.215), smoothstep(.06,.18,y)); c = mix(c, vec3(.042,.055,.155), smoothstep(.18,.42,y)); c = mix(c, vec3(.016,.024,.075), smoothstep(.42,1.0,y));
      vec3 g = floor(normalize(d)*190.0); float s = step(.9985, h(g)) * smoothstep(.25,.6,y) * h(g+7.0);
      gl_FragColor = vec4(c*1.5*.62 + s*.35, 1.0); }`,
});

/** window glass: transparent, but its reflections are not */
function glassMaterial(tint: number) {
  const m = new THREE.MeshStandardMaterial({ color: "#000000", roughness: 0.03, metalness: 0, transparent: true, opacity: tint, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.9 });
  m.onBeforeCompile = (s) => void (s.fragmentShader = s.fragmentShader.replace("#include <premultiplied_alpha_fragment>", ""));
  return m;
}

export function Street({ onReady }: { onReady: () => void }) {
  const model = useModel("street");
  const { gl, scene } = useThree();
  const root = useRef<THREE.Group>(null);
  const envs = useRef<{ street: THREE.Texture; office: THREE.Texture } | null>(null);

  const s = useMemo(() => {
    const g = model.scene;
    const maps = { a: lightTexture("/models/light-street-a.webp"), b: lightTexture("/models/light-street-b.webp"), office: lightTexture("/models/light-office.webp") };
    const cache = new Map<string, { material: THREE.Material; ground: boolean }>();
    const office: THREE.MeshStandardMaterial[] = [];
    const shopLight = new THREE.MeshBasicMaterial();
    const line = new THREE.MeshBasicMaterial({ toneMapped: false }), sign = new THREE.MeshBasicMaterial();
    const glass = glassMaterial(0.16), glassShop = glassMaterial(0.12);
    const top = (o: THREE.Object3D) => { while (o.parent && o.parent !== g) o = o.parent; return o.name; };
    g.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      // React may run this twice on the same cached model, so always start from the material the file came with
      const n = top(mesh), src = (mesh.userData.src ??= mesh.material) as THREE.MeshStandardMaterial;
      if (src.name === "glass") { mesh.material = n === "glass_shop" ? glassShop : glass; mesh.renderOrder = 3; return; }
      if (src.name.startsWith("em_")) {
        // light sources are drawn as plain HDR colour; bloom does the rest
        const k = Math.min(src.emissiveIntensity, src.name === "em_violet" || src.name === "em_blue" ? 7 : 9);
        const key = src.name;
        const m = n === "emit_shop" ? shopLight : n === "after_line" ? line : n === "sign_agency" ? sign : ((cache.get(key)?.material as THREE.MeshBasicMaterial) ?? new THREE.MeshBasicMaterial());
        m.color.copy(src.emissive).multiplyScalar(k);
        if (n !== "emit_shop" && n !== "after_line" && n !== "sign_agency") cache.set(key, { material: m, ground: false });
        mesh.material = m;
        return;
      }
      const mode = n === "street" ? "map" : n.startsWith("office") ? "office" : n.startsWith("detail") || n === "sign_before" ? "vertex" : null;
      if (!mode) return;
      const key = `${mode}${n === "detail_office"}${src.name}`;
      let b = cache.get(key);
      if (!b) {
        b = bakeMaterial(src, mode, maps);
        cache.set(key, b);
        if (n.startsWith("office") || n === "detail_office") office.push(b.material as THREE.MeshStandardMaterial);
      }
      mesh.material = b.material;
      if (b.ground) mesh.layers.set(GROUND_LAYER);
    });
    const P = (n: string) => part(g, n);
    return { g, office, shopLight, shopBase: shopLight.color.clone(), sign, signBase: sign.color.clone(), line, doorL: P("door_l"), doorR: P("door_r"), lx: P("door_l").position.x, rx: P("door_r").position.x, before: [P("sign_before")], after: [P("sign_after"), P("after_festoon"), P("after_line")] };
  }, [model]);

  // reflections: photograph the finished set from the pavement and from inside the office
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const shoot = (x: number, y: number, z: number) => pm.fromScene(scene, 0.01, 0.1, 100, { size: 256, position: new THREE.Vector3(x, y, z) }).texture;
    let alive = true;
    const hidden: THREE.Object3D[] = [];
    scene.traverse((o) => { if (o.userData.noEnv && o.visible) { o.visible = false; hidden.push(o); } });
    const vis = root.current!.visible;
    root.current!.visible = true;
    // ground is on its own layer and the capture camera only sees layer 0, so the lower half stays the dusk sky colour
    envs.current = { street: shoot(1.2, 1.7, 5), office: shoot(8.5, 2, -5.5) };
    s.office.forEach((m) => { m.envMap = envs.current!.office; m.needsUpdate = true; });
    root.current!.visible = vis;
    hidden.forEach((o) => (o.visible = true));
    pm.dispose();
    if (alive) onReady();
    return () => { alive = false; };
  }, [gl, scene, s, onReady]);

  useFrame(() => {
    const t = journey.t, on = onStreet(t), after = t > 5;
    root.current!.visible = on;
    if (!on) return;
    const k = after ? 1 : 0;
    lightMix.value = k;
    s.before.forEach((o) => (o.visible = !after));
    s.after.forEach((o) => (o.visible = after));
    s.shopLight.color.copy(s.shopBase).multiplyScalar(after ? 0.9 : 0.05);
    // up close the sign would burn out, so it dims as the camera comes near
    s.sign.color.copy(s.signBase).multiplyScalar(after ? mix(0.3, 1, step(t, 14.6, 14.85)) : mix(1, 0.2, step(t, 0.62, 1.04)));
    const open = after ? 0.88 : step(t, 1.12, 1.24);
    s.doorL.position.x = s.lx - open * 0.98;
    s.doorR.position.x = s.rx + open * 0.98;
    s.line.color.setRGB(0.36, 0.16, 1).multiplyScalar(mix(1.4, 3.4, step(t, 14.1, 14.5)));
    if (envs.current) {
      const inside = t > 1.33 && t < 3;
      scene.environment = inside ? envs.current.office : envs.current.street;
      scene.environmentIntensity = 1;
    }
  }, -5);

  return (
    <group ref={root}>
      <primitive object={s.g} />
      <mesh material={sky} scale={110} renderOrder={-10}><sphereGeometry args={[1, 32, 24]} /></mesh>
      <Hole id="wall" w={7.3} position={[8.5, 2.2, -12.88]} range={[-1, 1.99]} />
      <TabletInWindow />
    </group>
  );
}

function TabletInWindow() {
  const props = useModel("props");
  const g = useMemo(() => part(props.scene, "tablet").clone(true), [props]);
  return (
    <group position={[TABLET.x, TABLET.y, TABLET.z]} rotation={[TABLET.rx, TABLET.ry, 0]} scale={TABLET.s} userData={{ noEnv: true }}>
      <primitive object={g} />
      <Hole id="tablet-window" w={2.16} position={[0, 0, 0.04]} range={[CUT_OUT, 16]} />
    </group>
  );
}
