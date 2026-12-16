/**
 * Convert a STEP assembly (e.g. exported from Fusion 360) into a small GLB
 * for the website's 3D viewer. Every solid becomes its own named node, so the
 * viewer can pull parts apart.
 *
 *   bun scripts/step-to-glb.ts "<input.step>" public/models/<name>.glb [config.json]
 *
 * The optional config (see scripts/models/) tames heavy assemblies:
 *   drop          name patterns to leave out
 *   groups        merge every part matching `match` into one part called `name`;
 *                 with `anchor`, one merged part per anchor ("Arduino Nano", "Arduino Nano 2")
 *   absorbBelow   parts smaller than this (bounding-box diagonal, mm) join the
 *                 smallest kept part around them; merged groups and names
 *                 matching `keep` are never absorbed
 *   maxTriangles  simplify any part above this many triangles
 *
 * Units stay in millimetres. Normals are dropped (the viewer draws lines and
 * flat fills), and the meshes are quantized and meshopt-compressed to keep the
 * file small.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

const [input, output, configPath] = process.argv.slice(2);
type Config = {
  drop?: string[];
  groups?: { name: string; match: string; anchor?: string }[];
  absorbBelow?: number;
  keep?: string[];
  maxTriangles?: number;
};
const config: Config = configPath ? JSON.parse(fs.readFileSync(configPath, "utf8")) : {};
if (!input || !output) {
  console.error('Usage: bun scripts/step-to-glb.ts "<input.step>" <output.glb>');
  process.exit(1);
}

type OcctMesh = {
  name?: string;
  color?: [number, number, number];
  attributes: { position: { array: number[] } };
  index: { array: number[] };
};

const require = createRequire(import.meta.url);
const occt = await require("occt-import-js")();
const bytes = new Uint8Array(fs.readFileSync(input));
const result = occt.ReadStepFile(bytes, {
  linearUnit: "millimeter",
  linearDeflectionType: "bounding_box_ratio",
  linearDeflection: 0.002,
  angularDeflection: 0.2,
});
if (!result.success) throw new Error("Could not read the STEP file");
const meshes: OcctMesh[] = result.meshes;

// Solids inside a compound come out unnamed. Recover their names from the STEP
// text: each shape representation lists its solids in the same order OCCT emits them.
const text = new TextDecoder().decode(bytes);
const entities = new Map<number, string>();
for (const m of text.matchAll(/#(\d+)=([^;]*);/g)) entities.set(Number(m[1]), m[2]);
const solidName = new Map<number, string>();
for (const [id, body] of entities) {
  const m = body.match(/^(?:MANIFOLD_SOLID_BREP|BREP_WITH_VOIDS)\('([^']*)'/);
  if (m) solidName.set(id, m[1]);
}
const orderedNames: string[] = [];
for (const body of entities.values()) {
  if (!body.startsWith("ADVANCED_BREP_SHAPE_REPRESENTATION")) continue;
  for (const ref of body.matchAll(/#(\d+)/g)) {
    const name = solidName.get(Number(ref[1]));
    if (name !== undefined) orderedNames.push(name);
  }
}
const useOrdered = orderedNames.length === meshes.length;
if (!useOrdered) console.warn(`Name recovery skipped (${orderedNames.length} names for ${meshes.length} meshes)`);

// Make names unique ("Fin Can", "Fin Can 2", ...).
const seen = new Map<string, number>();
const names = meshes.map((m, i) => {
  const base = (useOrdered ? orderedNames[i] : m.name) || m.name || `Part ${i + 1}`;
  const n = (seen.get(base) ?? 0) + 1;
  seen.set(base, n);
  return n === 1 ? base : `${base} ${n}`;
});

/* ---------- optional clean-up: drop, group, absorb, simplify ---------- */

type Raw = { name: string; pos: Float32Array; idx: Uint32Array; min: number[]; max: number[] };
const bounds = (pos: Float32Array) => {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3)
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], pos[i + k]);
      max[k] = Math.max(max[k], pos[i + k]);
    }
  return { min, max };
};
const center = (r: Raw) => r.min.map((v, k) => (v + r.max[k]) / 2);
const diagonal = (r: Raw) => Math.hypot(...r.min.map((v, k) => r.max[k] - v));
const volume = (r: Raw) => r.min.reduce((acc, v, k) => acc * Math.max(r.max[k] - v, 0.1), 1);
const contains = (r: Raw, p: number[], pad = 1) => p.every((v, k) => v >= r.min[k] - pad && v <= r.max[k] + pad);
const distance = (r: Raw, p: number[]) =>
  Math.hypot(...p.map((v, k) => Math.max(r.min[k] - v, 0, v - r.max[k])));
const merge = (name: string, list: Raw[]): Raw => {
  const pos = new Float32Array(list.reduce((n, r) => n + r.pos.length, 0));
  const idx = new Uint32Array(list.reduce((n, r) => n + r.idx.length, 0));
  let p = 0;
  let q = 0;
  for (const r of list) {
    pos.set(r.pos, p);
    for (let i = 0; i < r.idx.length; i++) idx[q + i] = r.idx[i] + p / 3;
    p += r.pos.length;
    q += r.idx.length;
  }
  return { name, pos, idx, ...bounds(pos) };
};
// Match on the name without the " 2" / " (1)" copies suffix.
const re = (pattern: string) => new RegExp(pattern, "i");

let parts: Raw[] = meshes.map((m, i) => {
  const pos = new Float32Array(m.attributes.position.array);
  return { name: names[i], pos, idx: new Uint32Array(m.index.array), ...bounds(pos) };
});
const before = parts.length;

if (config.drop) parts = parts.filter((r) => !config.drop!.some((d) => re(d).test(r.name)));

const grouped = new Set<Raw>();
for (const g of config.groups ?? []) {
  const matched = parts.filter((r) => re(g.match).test(r.name));
  if (!matched.length) continue;
  parts = parts.filter((r) => !matched.includes(r));
  const anchors = g.anchor ? matched.filter((r) => re(g.anchor!).test(r.name)) : [];
  if (anchors.length < 2) {
    const m = merge(g.name, matched);
    grouped.add(m);
    parts.push(m);
    continue;
  }
  const buckets = anchors.map(() => [] as Raw[]);
  for (const r of matched) {
    const c = center(r);
    let best = 0;
    anchors.forEach((a, i) => {
      if (distance(a, c) < distance(anchors[best], c)) best = i;
    });
    buckets[best].push(r);
  }
  buckets.forEach((b, i) => {
    const m = merge(i ? `${g.name} ${i + 1}` : g.name, b);
    grouped.add(m);
    parts.push(m);
  });
}

if (config.absorbBelow) {
  const kept = (r: Raw) => grouped.has(r) || (config.keep ?? []).some((k) => re(k).test(r.name));
  const small = parts.filter((r) => diagonal(r) < config.absorbBelow! && !kept(r));
  const keep = parts.filter((r) => !small.includes(r));
  const into = new Map<Raw, Raw[]>(keep.map((k) => [k, [k]]));
  for (const r of small) {
    const c = center(r);
    const around = keep.filter((k) => contains(k, c)).sort((a, b) => volume(a) - volume(b));
    const host = around[0] ?? keep.reduce((a, b) => (distance(a, c) <= distance(b, c) ? a : b));
    into.get(host)!.push(r);
  }
  parts = keep.map((k) => (into.get(k)!.length > 1 ? merge(k.name, into.get(k)!) : k));
}

if (config.maxTriangles) {
  await MeshoptSimplifier.ready;
  parts = parts.map((r) => {
    if (r.idx.length / 3 <= config.maxTriangles!) return r;
    // Weld coincident vertices first so the simplifier sees connected surfaces.
    const key = new Map<string, number>();
    const remap = new Uint32Array(r.pos.length / 3);
    const welded: number[] = [];
    for (let i = 0; i < remap.length; i++) {
      const k = `${Math.round(r.pos[i * 3] * 1e3)},${Math.round(r.pos[i * 3 + 1] * 1e3)},${Math.round(r.pos[i * 3 + 2] * 1e3)}`;
      let j = key.get(k);
      if (j === undefined) {
        j = welded.length / 3;
        key.set(k, j);
        welded.push(r.pos[i * 3], r.pos[i * 3 + 1], r.pos[i * 3 + 2]);
      }
      remap[i] = j;
    }
    const pos = new Float32Array(welded);
    const idx = r.idx.map((i) => remap[i]);
    let out = idx;
    for (const err of [0.002, 0.005, 0.01, 0.02]) {
      [out] = MeshoptSimplifier.simplify(idx, pos, 3, config.maxTriangles! * 3, err);
      if (out.length / 3 <= config.maxTriangles! * 1.2) break;
    }
    return { ...r, pos, idx: out };
  });
}
if (configPath) console.log(`Clean-up: ${before} solids -> ${parts.length} parts`);

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene("Assembly");
for (const r of parts) {
  const position = doc.createAccessor().setType("VEC3").setArray(r.pos).setBuffer(buffer);
  const indices = doc.createAccessor().setType("SCALAR").setArray(r.idx).setBuffer(buffer);
  const material = doc.createMaterial(r.name);
  const prim = doc.createPrimitive().setAttribute("POSITION", position).setIndices(indices).setMaterial(material);
  const mesh = doc.createMesh(r.name).addPrimitive(prim);
  // three.js rewrites node names (spaces become underscores), so keep the real name in extras.
  scene.addChild(doc.createNode(r.name).setMesh(mesh).setExtras({ part: r.name }));
}

await MeshoptEncoder.ready;
await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: "medium" }));

fs.mkdirSync(output.replace(/\/[^/]+$/, ""), { recursive: true });
await new NodeIO()
  .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder })
  .write(output, doc);
const tris = parts.reduce((n, r) => n + r.idx.length / 3, 0);
console.log(`Wrote ${output}: ${parts.length} parts, ${tris} triangles, ${(fs.statSync(output).size / 1024).toFixed(0)} KB`);
console.log(parts.map((r) => r.name).join("\n"));
