import { useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

let ktx: KTX2Loader | null = null;

export function useModel(name: string) {
  const gl = useThree((s) => s.gl);
  return useLoader(GLTFLoader, `/models/${name}.glb`, (l) => {
    ktx ??= new KTX2Loader().setTranscoderPath("/basis/").detectSupport(gl);
    (l as GLTFLoader).setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
  });
}

export function lightTexture(url: string, onLoad?: () => void) {
  const t = new THREE.TextureLoader().load(url, onLoad);
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.channel = 1;
  t.anisotropy = 4;
  return t;
}

/** a top-level node of a model, by the name it has in the pipeline scripts */
export function part(root: THREE.Object3D, name: string) {
  const o = root.getObjectByName(name);
  if (!o) throw new Error(`Missing model part: ${name}`);
  return o;
}

let blobTex: THREE.Texture | null = null;
/** soft contact shadow under people and objects */
export function blob() {
  if (!blobTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,.85)");
    g.addColorStop(0.35, "rgba(0,0,0,.45)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    blobTex = new THREE.CanvasTexture(c);
  }
  return blobTex;
}
