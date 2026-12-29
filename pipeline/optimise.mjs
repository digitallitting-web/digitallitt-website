/**
 * Turns the raw exports from Blender into web assets.
 *   node pipeline/optimise.mjs <work_dir> [models|images|all] [name,name]
 * Geometry: meshopt. Textures: KTX2 (ETC1S), so they stay compressed in GPU memory. Needs `ktx` (KTX-Software 4.4+) on PATH.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, resample, simplify, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [work, what = "all", only] = process.argv.slice(2);
if (!work) throw new Error("usage: node pipeline/optimise.mjs <work_dir> [models|images|all] [name]");
const wanted = (n) => !only || only.split(",").includes(n);
const pub = join(import.meta.dirname, "..", "public");
const kb = (p) => `${basename(p)} ${Math.round(statSync(p).size / 1024)} KB`;

async function model(src, out, { size = 1024, normal = 1024, quality = 220, ratio = 1 } = {}) {
  await MeshoptEncoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
  const doc = await io.read(src);
  // the opacity sheets of the characters carry hair and lashes: keep them crisp
  await doc.transform(
    dedup(), prune({ keepAttributes: true, keepLeaves: true }), resample({ tolerance: 5e-4 }), weld(),
    ...(ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.0008 })] : []),
    textureCompress({ encoder: sharp, targetFormat: "png", resize: [size, size], slots: /^(?!normalTexture)/ }),
    textureCompress({ encoder: sharp, targetFormat: "png", resize: [normal, normal], slots: /^normalTexture$/ }),
  );
  const tmp = join(work, "opt"); mkdirSync(tmp, { recursive: true });
  const a = join(tmp, "a-" + basename(out)), b = join(tmp, "b-" + basename(out));
  await io.write(a, doc);
  // gltf-transform keeps the original texture when ktx fails, so check the result rather than the exit code
  execFileSync("npx", ["gltf-transform", "etc1s", a, b, "--quality", String(quality), "--compression", "2", "--jobs", "4"], { stdio: "ignore" });
  const packed = await io.read(b);
  if (packed.getRoot().listTextures().some((t) => t.getMimeType() !== "image/ktx2")) throw new Error("KTX2 compression failed for " + basename(src));
  await packed.transform(meshopt({ encoder: MeshoptEncoder, level: "medium", quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 10, quantizeColor: 12 }));
  mkdirSync(join(out, ".."), { recursive: true });
  await io.write(out, packed);
  console.log(kb(out));
}

if (what !== "images") {
  const o = join(work, "out"), m = join(pub, "models");
  if (wanted("street")) await model(join(o, "street_raw.glb"), join(m, "street.glb"), { normal: 512 });
  if (wanted("props")) await model(join(o, "props_raw.glb"), join(m, "props.glb"), { size: 1024 });
  for (const f of readdirSync(join(o, "chars")).filter((f) => f.endsWith(".glb") && wanted(basename(f, ".glb"))))
    await model(join(o, "chars", f), join(m, f), f === "owner.glb" ? { size: 1024, normal: 512, quality: 255 } : { size: 512, normal: 512, quality: 200 });
}

if (what !== "models") {
  const src = join(work, "out", "photos"), dst = join(pub, "photos");
  mkdirSync(dst, { recursive: true });
  for (const f of existsSync(src) ? readdirSync(src).filter((f) => f.endsWith(".png") && wanted(basename(f, ".png"))) : []) {
    const n = basename(f, ".png"), img = sharp(join(src, f));
    const { width } = await img.metadata();
    await img.clone().resize({ width: Math.min(width, 1600), withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(join(dst, n + ".webp"));
    await img.clone().resize({ width: 560, withoutEnlargement: true }).webp({ quality: 74, effort: 5 }).toFile(join(dst, n + "-sm.webp"));
    console.log(kb(join(dst, n + ".webp")));
    if (n === "after") await img.clone().resize(1200, 630, { fit: "cover", position: "centre" }).jpeg({ quality: 84 }).toFile(join(pub, "og.jpg"));
  }
}
