import * as THREE from "three";

const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const pass = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
  new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false });

/**
 * One HDR frame, a small bloom chain and a final pass. The final pass keeps the alpha channel, so the windows cut for
 * HTML interfaces stay transparent, and bloom is added on top of them like light on glass.
 */
export class Post {
  private hdr: THREE.WebGLRenderTarget;
  private chain: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget][] = [];
  private scene = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private down = pass(
    `uniform sampler2D t; uniform vec2 px; uniform float bright; varying vec2 vUv;
     void main(){ vec3 c = vec3(0.0); for(int x=0;x<2;x++) for(int y=0;y<2;y++) c += min(texture2D(t, vUv + (vec2(x,y)*2.0-1.0)*px).rgb, vec3(24.0));
     c *= .25; if(bright>0.0){ float l = max(c.r,max(c.g,c.b)); c *= smoothstep(bright, bright*3.0, l); } gl_FragColor = vec4(c,1.0); }`,
    { t: { value: null }, px: { value: new THREE.Vector2() }, bright: { value: 0 } },
  );
  private blur = pass(
    `uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
     void main(){ vec3 c = texture2D(t,vUv).rgb*.227; c += (texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; c += (texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.0703; gl_FragColor = vec4(c,1.0); }`,
    { t: { value: null }, d: { value: new THREE.Vector2() } },
  );
  final = pass(
    `uniform sampler2D t,b0,b1,b2; uniform float exposure, bloom, speed, fade, time; uniform vec2 centre; varying vec2 vUv;
     vec3 agxC(vec3 x){ vec3 x2=x*x, x4=x2*x2; return 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + .4298*x2 + .1191*x - .00232; }
     vec3 agx(vec3 c){
       const mat3 a = mat3(.8424790622,.0423282423,.0423756950,.0784335999,.8784686364,.0784336100,.0792237477,.0791661200,.8791429737);
       const mat3 o = mat3(1.1968790051,-.0528968517,-.0529716355,-.0980208811,1.1519031299,-.0980434501,-.0990297421,-.0989611769,1.1510736726);
       c = a*max(c,1e-10); c = clamp((log2(c)+12.47393)/(4.026069+12.47393),0.0,1.0); c = agxC(c);
       // medium high contrast look
       c = pow(c, vec3(1.16)); float l = dot(c, vec3(.2126,.7152,.0722)); c = l + 1.22*(c-l);
       return pow(max(o*c, 0.0), vec3(2.2)); }
     float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
     void main(){
       vec4 s = texture2D(t, vUv);
       if(speed > .001){ vec2 dir = (vUv - centre) * speed; vec4 a = s; for(int i=1;i<6;i++) a += texture2D(t, vUv - dir*float(i)/5.0); s = a/6.0; }
       vec3 glow = texture2D(b0,vUv).rgb*.42 + texture2D(b1,vUv).rgb*.34 + texture2D(b2,vUv).rgb*.24;
       float v = 1.0 - .3*smoothstep(.45,1.05,length((vUv-.5)*vec2(1.15,1.0)));
       // the interface windows have alpha 0: they receive only the glow
       vec3 c = agx((s.rgb/max(s.a,1e-3)) * exposure * v)*s.a + (1.0-exp(-glow*bloom*exposure))*mix(.55,.9,s.a);
       c = mix(vec3(.0021,.0021,.0037)*s.a, c, fade);
       c = mix(c*12.92, 1.055*pow(max(c,0.0),vec3(1.0/2.4))-.055, step(.0031308,c));
       // just enough grain to stop the dusk sky from banding
       gl_FragColor = vec4(c + (h(vUv*vec2(1613.0,977.0)+fract(time))-.5)*.011*s.a, s.a);
     }`,
    { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, exposure: { value: 1 }, bloom: { value: 0.6 }, speed: { value: 0 }, fade: { value: 1 }, time: { value: 0 }, centre: { value: new THREE.Vector2(0.5, 0.5) } },
  );

  constructor(samples: number) {
    this.hdr = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples });
    for (let i = 0; i < 3; i++) this.chain.push([new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }), new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })]);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.final);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }
  setSize(w: number, h: number) {
    if (this.hdr.width === w && this.hdr.height === h) return;
    this.hdr.setSize(w, h);
    this.chain.forEach((pair, i) => pair.forEach((r) => r.setSize(Math.max(2, Math.round(w / 2 ** (i + 2))), Math.max(2, Math.round(h / 2 ** (i + 2))))));
  }
  private draw(gl: THREE.WebGLRenderer, m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.quad.material = m;
    gl.setRenderTarget(to);
    gl.render(this.scene, this.cam);
  }
  render(gl: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) {
    gl.setRenderTarget(this.hdr);
    gl.clear();
    gl.render(scene, camera);
    let src: THREE.WebGLRenderTarget = this.hdr;
    this.chain.forEach(([a, b], i) => {
      const d = this.down.uniforms;
      d.t.value = src.texture;
      d.px.value.set(0.5 / src.width, 0.5 / src.height).multiplyScalar(i ? 1 : 2);
      d.bright.value = i ? 0 : 0.85;
      this.draw(gl, this.down, a);
      for (let k = 0; k < 2; k++) {
        const s = 1 + k * 1.2, u = this.blur.uniforms;
        u.t.value = a.texture; u.d.value.set(s / a.width, 0);
        this.draw(gl, this.blur, b);
        u.t.value = b.texture; u.d.value.set(0, s / a.height);
        this.draw(gl, this.blur, a);
      }
      src = a;
    });
    const f = this.final.uniforms;
    f.t.value = this.hdr.texture;
    [f.b0, f.b1, f.b2].forEach((u, i) => (u.value = this.chain[i][0].texture));
    this.draw(gl, this.final, null);
  }
  dispose() {
    this.hdr.dispose();
    this.chain.flat().forEach((r) => r.dispose());
    [this.down, this.blur, this.final].forEach((m) => m.dispose());
  }
}
