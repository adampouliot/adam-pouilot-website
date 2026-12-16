/**
 * Builds public/models/college-park.glb, a line-drawing version of the 3D map
 * on Kato's Explore page: Kato's own low-poly models of the apartment buildings
 * it lists, the UMD campus and its landmarks, placed where they stand, on
 * College Park's streets from OpenStreetMap.
 *
 * The models come from a checkout of the Kato repo (KATO, default ~/kato):
 * their .glb files under src/assets/models and their [lng, lat] anchors from
 * the generated lists in src/lib/map/landmarks. Each model is north-aligned
 * (glTF +X east, +Y up, -Z north, metres) with its origin on its anchor. Glass
 * is dropped and the rest simplified, so the drawing shows the buildings'
 * shapes rather than every window.
 *
 * Streets are scripts/models/college-park/osm.json, the Overpass answer to
 * query.overpassql beside it.
 *
 * Output frame: metres, x east, y north, z up, origin at the middle of the
 * models.
 *
 *   bun scripts/models/college-park.ts
 */
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import draco3d from "draco3dgltf";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import * as THREE from "three";

const OUT = "public/models/college-park.glb";
const KATO = process.env.KATO ?? `${homedir()}/kato`;
const LISTS = `${KATO}/src/lib/map/landmarks`;
const ASSETS = `${KATO}/src/assets/models`;

type Model = { id: string; name: string; url: string; anchor: [number, number] };

/** The models in one generated list (one JSON object per line, or the single-landmark files' fields). */
function list(file: string): Model[] {
  const text = readFileSync(`${LISTS}/${file}`, "utf8");
  const out: Model[] = [];
  for (const m of text.matchAll(/"id":\s*"([^"]+)",\s*"name":\s*"([^"]+)",\s*"modelUrl":\s*"([^"]+)",\s*"anchor":\s*\[(-?[\d.]+),\s*(-?[\d.]+)\]/g))
    out.push({ id: m[1], name: m[2], url: m[3], anchor: [Number(m[4]), Number(m[5])] });
  return out;
}
const apartments = list("apartmentModels.generated.ts");
const campus = list("campusBuildings.generated.ts");
const landmarks = [
  ...list("mckeldinLibrary.generated.ts"),
  ...list("memorialChapel.generated.ts"),
  ...list("campusLandmarks.generated.ts"),
];
{
  // SECU Stadium's file holds its anchor on its own.
  const m = readFileSync(`${LISTS}/secuStadium.generated.ts`, "utf8").match(/anchor:\s*\[(-?[\d.]+),\s*(-?[\d.]+)\]/);
  if (!m) throw new Error("No anchor for SECU Stadium");
  landmarks.unshift({ id: "secu-stadium", name: "SECU Stadium", url: "/models/secu-stadium.glb", anchor: [Number(m[1]), Number(m[2])] });
}
const all = [...apartments, ...campus, ...landmarks];
if (apartments.length === 0 || campus.length === 0) throw new Error(`No models found under ${LISTS}`);

// ---- Longitude and latitude to metres around the middle of the models.
const lngs = all.map((m) => m.anchor[0]);
const lats = all.map((m) => m.anchor[1]);
const LNG0 = (Math.min(...lngs) + Math.max(...lngs)) / 2;
const LAT0 = (Math.min(...lats) + Math.max(...lats)) / 2;
const M_PER_LNG = 111320 * Math.cos((LAT0 * Math.PI) / 180);
const M_PER_LAT = 110574;
const toXY = (lng: number, lat: number) => [(lng - LNG0) * M_PER_LNG, (lat - LAT0) * M_PER_LAT] as const;

type Part = { name: string; geom: THREE.BufferGeometry };
const parts: Part[] = [];
const add = (name: string, geom: THREE.BufferGeometry) => parts.push({ name, geom });

// ---- Kato's models
await MeshoptDecoder.ready;
await MeshoptSimplifier.ready;
const reader = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "draco3d.decoder": await draco3d.createDecoderModule() });
/** glTF (x east, y up, z south) to this frame (x east, y north, z up). */
const GLTF_TO_MAP = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1);

/** One model, without its glass, simplified, placed on its anchor. */
async function model(m: Model, error: number) {
  const doc = await reader.read(`${ASSETS}${m.url.replace(/^\/models/, "")}`);
  const [x, y] = toXY(...m.anchor);
  const place = new THREE.Matrix4().makeTranslation(x, y, 0).multiply(GLTF_TO_MAP);
  const gs: THREE.BufferGeometry[] = [];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const world = place.clone().multiply(new THREE.Matrix4().fromArray(node.getWorldMatrix()));
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial()?.getName() ?? "";
      if (/^(glass|opening)/.test(mat)) continue;
      const p = prim.getAttribute("POSITION")!;
      const pos = new Float32Array(p.getCount() * 3);
      const v: number[] = [];
      for (let i = 0; i < p.getCount(); i++) pos.set(p.getElement(i, v), i * 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const idx = prim.getIndices();
      g.setIndex(idx ? Array.from(idx.getArray()!) : [...Array(p.getCount()).keys()]);
      gs.push(g.applyMatrix4(world));
    }
  }
  return simplify(mergeAll(gs), error);
}

/** Weld and simplify, keeping the error under `error` metres; small loose pieces (balconies, frames) are pruned. */
function simplify(g: THREE.BufferGeometry, error: number) {
  const pos = g.getAttribute("position").array as Float32Array;
  const idx = new Uint32Array(g.index!.array);
  // Weld coincident corners first so the simplifier sees connected surfaces.
  const key = new Map<string, number>();
  const remap = new Uint32Array(pos.length / 3);
  const out: number[] = [];
  for (let i = 0; i < pos.length / 3; i++) {
    const k = `${Math.round(pos[i * 3] * 50)},${Math.round(pos[i * 3 + 1] * 50)},${Math.round(pos[i * 3 + 2] * 50)}`;
    let j = key.get(k);
    if (j === undefined) {
      j = out.length / 3;
      key.set(k, j);
      out.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    }
    remap[i] = j;
  }
  const welded = new Float32Array(out);
  const wIdx = idx.map((i) => remap[i]);
  const [simple] = MeshoptSimplifier.simplify(wIdx, welded, 3, 0, error, ["ErrorAbsolute", "Prune"]);
  const res = new THREE.BufferGeometry();
  res.setAttribute("position", new THREE.BufferAttribute(welded, 3));
  res.setIndex(Array.from(simple));
  return res;
}

for (const m of apartments) add(m.name, await model(m, 1));
for (const m of landmarks) add(m.name, await model(m, 0.4));
{
  const tiles: THREE.BufferGeometry[] = [];
  for (const m of campus) tiles.push(await model(m, 1));
  add("UMD campus", mergeAll(tiles));
}

// ---- Streets and rail from OpenStreetMap, as flat ribbons on the ground.
type Way = { tags: Record<string, string>; geometry: { lat: number; lon: number }[] };
const osm = JSON.parse(readFileSync("scripts/models/college-park/osm.json", "utf8")) as { elements: Way[] };
const WIDTH: Record<string, number> = {
  motorway: 18,
  trunk: 16,
  primary: 16,
  secondary: 12,
  tertiary: 10,
  residential: 6,
  unclassified: 6,
  motorway_link: 6,
  trunk_link: 6,
  primary_link: 6,
  secondary_link: 6,
  tertiary_link: 6,
};
// Keep the streets within the models' area plus a margin.
const xs = all.map((m) => toXY(...m.anchor)[0]);
const ys = all.map((m) => toXY(...m.anchor)[1]);
const MARGIN = 250;
const BOX = { x0: Math.min(...xs) - MARGIN, x1: Math.max(...xs) + MARGIN, y0: Math.min(...ys) - MARGIN, y1: Math.max(...ys) + MARGIN };
const inside = ([x, y]: readonly [number, number]) => x >= BOX.x0 && x <= BOX.x1 && y >= BOX.y0 && y <= BOX.y1;

/** A flat strip `w` wide along a polyline, at height z. */
function ribbon(pts: (readonly [number, number])[], w: number, z: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  const h = w / 2;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    pos.push(pts[i][0] - dy * h, pts[i][1] + dx * h, z, pts[i][0] + dy * h, pts[i][1] - dx * h, z);
    if (i) {
      const k = (i - 1) * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

const groups: Record<string, THREE.BufferGeometry[]> = {};
for (const way of osm.elements) {
  const t = way.tags;
  let group: string;
  let w: number;
  let z = 0;
  if (t.railway) {
    group = t.railway === "light_rail" ? "Purple Line" : "Metro and rail";
    w = 3;
    z = 0.3;
  } else {
    w = WIDTH[t.highway] ?? 6;
    if (t.name === "Baltimore Avenue") group = "Route 1";
    else if (t.name === "University Boulevard East") group = "University Boulevard";
    else if (t.name === "Campus Drive") group = "Campus Drive";
    else if (/^(motorway|trunk|primary|secondary|tertiary)/.test(t.highway)) group = "Main roads";
    else group = "Streets";
  }
  // Split the way wherever it leaves the box.
  let run: (readonly [number, number])[] = [];
  const flush = () => {
    if (run.length > 1) (groups[group] ??= []).push(ribbon(run, w, z));
    run = [];
  };
  for (const g of way.geometry) {
    const p = toXY(g.lon, g.lat);
    if (inside(p)) run.push(p);
    else flush();
  }
  flush();
}
for (const [name, gs] of Object.entries(groups)) add(name, mergeAll(gs));

function mergeAll(gs: THREE.BufferGeometry[]) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (const g of gs) {
    const p = g.getAttribute("position");
    const off = pos.length / 3;
    for (let i = 0; i < p.count; i++) pos.push(p.getX(i), p.getY(i), p.getZ(i));
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(g.index.getX(i) + off);
    else for (let i = 0; i < p.count; i++) idx.push(i + off);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setIndex(idx);
  return out;
}

// ---- Write the GLB, one node per part, with the real name in extras (as scripts/step-to-glb.ts does).
const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene("Assembly");
let tris = 0;
for (const { name, geom } of parts) {
  const g = mergeAll([geom]);
  const pos = new Float32Array(g.getAttribute("position").array);
  const idx = new Uint32Array(g.index!.array);
  if (!idx.length) continue;
  tris += idx.length / 3;
  const position = doc.createAccessor().setType("VEC3").setArray(pos).setBuffer(buffer);
  const indices = doc.createAccessor().setType("SCALAR").setArray(idx).setBuffer(buffer);
  const prim = doc.createPrimitive().setAttribute("POSITION", position).setIndices(indices).setMaterial(doc.createMaterial(name));
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)).setExtras({ part: name }));
}
await MeshoptEncoder.ready;
await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: "medium" }));
await new NodeIO()
  .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder })
  .write(OUT, doc);
const kb = (Bun.file(OUT).size / 1024).toFixed(0);
console.log(`Centre ${LNG0.toFixed(5)}, ${LAT0.toFixed(5)}; ${apartments.length} apartments, ${landmarks.length} landmarks, ${campus.length} campus tiles`);
console.log(`Area ${((BOX.x1 - BOX.x0) / 1000).toFixed(1)} × ${((BOX.y1 - BOX.y0) / 1000).toFixed(1)} km`);
console.log(`Groups: ${Object.entries(groups).map(([k, v]) => `${k} ${v.length}`).join(", ")}`);
console.log(`Wrote ${OUT}: ${parts.length} parts, ${tris} triangles, ${kb} KB`);
