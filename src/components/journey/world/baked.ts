import * as THREE from "three";

/**
 * Baked lighting. Cycles light is stored in lightmaps (UV1) for the architecture and in vertex colours for small detail,
 * so the street looks path traced but costs one texture read. Real lights are ignored by baked materials; they only light people.
 */
export const lightMix = { value: 0 }; // 0 = the street before, 1 = after
const STREET = 3 * Math.PI; // SCALE in pipeline/lightmaps.py, times pi because Cycles stores irradiance / pi
const OFFICE = 5 * Math.PI;

const BEGIN = THREE.ShaderChunk.lights_fragment_begin.replace(/\n#if \( NUM_POINT_LIGHTS > 0 \)[\s\S]*?(?=\n#if defined\( RE_IndirectDiffuse \))/, "\n") + "\nirradiance = vec3( 0.0 );\n";
const IBL = `
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  float bakedLum = dot( irradiance, vec3( .2126, .7152, .0722 ) );
  // reflections fade where the bake says no light arrives, which stands in for reflection occlusion
  radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * clamp( .12 + bakedLum * 1.6, 0.0, 1.0 );
#endif
`;
const MIRROR = `
  vec2 muv = vMirror.xy / vMirror.w;
  vec2 ripple = ( inverseTransformDirection( normal, viewMatrix ).xz ) * uRipple;
  float lod = clamp( material.roughness * uMirrorBlur, 0.0, 6.0 );
  vec3 refl = ( textureLod( tMirror, muv + ripple, lod ).rgb + textureLod( tMirror, muv + ripple + vec2( .0025, .001 ) * lod, lod ).rgb + textureLod( tMirror, muv + ripple - vec2( .0025, -.001 ) * lod, lod ).rgb ) / 3.0;
  radiance = mix( radiance, refl, uMirrorK );
`;

export const mirrorUniforms = {
  tMirror: { value: null as THREE.Texture | null },
  uMirrorM: { value: new THREE.Matrix4() },
  uMirrorK: { value: 0 },
};

type Mode = "map" | "office" | "vertex";
const hook = (m: THREE.MeshStandardMaterial, key: string, fn: (s: THREE.WebGLProgramParametersWithUniforms) => void) => {
  m.onBeforeCompile = fn;
  m.customProgramCacheKey = () => key;
  m.needsUpdate = true;
};

function reflective(s: THREE.WebGLProgramParametersWithUniforms, blur: number, ripple: number) {
  Object.assign(s.uniforms, mirrorUniforms, { uMirrorBlur: { value: blur }, uRipple: { value: ripple } });
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uMirrorM; varying vec4 vMirror;").replace("#include <project_vertex>", "#include <project_vertex>\nvMirror = uMirrorM * modelMatrix * vec4( transformed, 1.0 );");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D tMirror; uniform float uMirrorK, uMirrorBlur, uRipple; varying vec4 vMirror;");
}

export function bakeMaterial(src: THREE.Material, mode: Mode, maps: { a: THREE.Texture; b: THREE.Texture; office: THREE.Texture }) {
  const m = (src as THREE.MeshStandardMaterial).clone();
  const ground = m.name === "asphalt" || m.name === "paving" || m.name === "concrete_floor" || m.name === "line";
  if (m.name === "asphalt") m.roughness = 0.62;
  if (m.name === "line") m.roughness = 0.5;
  if (m.name === "paving") m.roughness = 0.78;
  if (mode !== "vertex") {
    m.lightMap = mode === "office" ? maps.office : maps.a;
    m.lightMap.channel = 1;
    m.lightMapIntensity = mode === "office" ? OFFICE : STREET;
  }
  hook(m, `baked-${mode}-${ground}`, (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_begin>", BEGIN);
    let light: string;
    if (mode === "vertex") {
      s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "");
      light = "#ifdef USE_COLOR\n irradiance += vColor.rgb * 12.566;\n#elif defined( USE_COLOR_ALPHA )\n irradiance += vColor.rgb * 12.566;\n#endif\n";
    } else if (mode === "office") {
      light = "irradiance += texture2D( lightMap, vLightMapUv ).rgb * lightMapIntensity;\n";
    } else {
      s.uniforms.lightMapB = { value: maps.b };
      s.uniforms.uLightMix = lightMix;
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D lightMapB; uniform float uLightMix;");
      light = "irradiance += mix( texture2D( lightMap, vLightMapUv ).rgb, texture2D( lightMapB, vLightMapUv ).rgb, uLightMix ) * lightMapIntensity;\n";
    }
    if (ground) reflective(s, m.name === "concrete_floor" ? 5 : 5.5, m.name === "asphalt" ? 0.05 : 0.025);
    s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_maps>", light + IBL + (ground ? MIRROR : ""));
  });
  return { material: m, ground };
}

/** glossy black floor of the void, reflecting everything that stands on it */
export function voidFloor() {
  const m = new THREE.MeshStandardMaterial({ color: "#08080d", roughness: 0.34, metalness: 0.2 });
  hook(m, "void-floor", (s) => {
    reflective(s, 7, 0.02);
    s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n" + MIRROR + "\n radiance *= 1.6;\n");
  });
  return m;
}

export const GROUND_LAYER = 1;

/** renders the world upside down into a small texture that the ground materials read with roughness-based blur */
export class Mirror {
  rt = new THREE.WebGLRenderTarget(640, 360, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 0 });
  cam = new THREE.PerspectiveCamera();
  private clip = new THREE.Vector4();
  private q = new THREE.Vector4();
  private plane = new THREE.Plane();
  constructor() {
    this.cam.layers.set(0);
    this.cam.matrixAutoUpdate = false;
    mirrorUniforms.tMirror.value = this.rt.texture;
  }
  render(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, y: number) {
    // reflect the camera across the horizontal plane y
    const M = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);
    const flip = new THREE.Matrix4().makeScale(1, -1, 1);
    const w = M.multiply(camera.matrixWorld).multiply(flip);
    this.cam.matrix.copy(w);
    this.cam.matrixWorld.copy(w);
    this.cam.matrixWorldInverse.copy(w).invert();
    this.cam.projectionMatrix.copy(camera.projectionMatrix);
    // mirrored view offset: the flip above already undoes the handedness change
    const p = this.cam.projectionMatrix.elements;
    p[9] *= -1;
    mirrorUniforms.uMirrorM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(this.cam.projectionMatrix).multiply(this.cam.matrixWorldInverse);
    // oblique near plane so nothing below the ground leaks into the reflection
    this.plane.set(new THREE.Vector3(0, 1, 0), -(y - 0.02)).applyMatrix4(this.cam.matrixWorldInverse);
    this.clip.set(this.plane.normal.x, this.plane.normal.y, this.plane.normal.z, this.plane.constant);
    this.q.set((Math.sign(this.clip.x) + p[8]) / p[0], (Math.sign(this.clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
    this.clip.multiplyScalar(2 / this.clip.dot(this.q));
    p[2] = this.clip.x; p[6] = this.clip.y; p[10] = this.clip.z + 1; p[14] = this.clip.w;
    this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert();
    gl.setRenderTarget(this.rt);
    gl.clear();
    gl.render(scene, this.cam);
    gl.setRenderTarget(null);
  }
  dispose() { this.rt.dispose(); }
}
