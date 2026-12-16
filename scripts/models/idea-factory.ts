/**
 * Builds public/models/idea-factory.glb: the E.A. Fernandez IDEA Factory at the
 * University of Maryland, home of the Startup Shell, modelled from photos.
 *
 * Footprints come from OpenStreetMap's outlines of the building; the white box
 * (22.0 m) and the north wing (27.0 m) heights from Prince George's County's
 * LiDAR, as Kato's campus-landmarks script uses them; everything else (floor
 * heights, the panel rows and slot windows, the window frame, penthouse, fan
 * well, terrace, stair and bridge) is scaled from exterior and aerial photos
 * and the first-floor plan.
 *
 * Frame: metres, x east (along Stadium Drive), y north, z up; origin near the
 * middle of the footprint.
 *
 *   bun scripts/models/idea-factory.ts
 */
import { Document, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import * as THREE from "three";

const OUT = "public/models/idea-factory.glb";

type XY = [number, number];
const parts = new Map<string, THREE.BufferGeometry[]>();
const add = (part: string, g: THREE.BufferGeometry) => {
  if (!parts.has(part)) parts.set(part, []);
  parts.get(part)!.push(g);
};

/** Seeded random numbers, so the panel pattern is the same on every build. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

// ---------------------------------------------------------------- geometry helpers

/** A vertical prism over a plan polygon. */
function prism(poly: XY[], z0: number, z1: number) {
  const shape = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(shape, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0);
}
const rect = (x0: number, y0: number, x1: number, y1: number): XY[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => prism(rect(x0, y0, x1, y1), z0, z1);

/** One flat face from corner points (a quad or triangle fan). */
function face(...pts: [number, number, number][]) {
  const pos: number[] = [];
  for (let i = 1; i < pts.length - 1; i++) pos.push(...pts[0], ...pts[i], ...pts[i + 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return g;
}

/** A face of the building: start corner, unit direction along it, outward normal, length. */
type Wall = { p: XY; d: XY; n: XY; len: number };
const wall = (a: XY, b: XY): Wall => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: XY = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  // Plan polygons run counter-clockwise, so outward is to the right of the direction of travel.
  return { p: a, d, n: [d[1], -d[0]], len };
};
const at = (w: Wall, t: number, out: number): XY => [w.p[0] + w.d[0] * t + w.n[0] * out, w.p[1] + w.d[1] * t + w.n[1] * out];

/** A slab on a wall: t along it, z up it, from `o0` to `o1` out from its surface. */
function slab(w: Wall, t0: number, t1: number, z0: number, z1: number, o0: number, o1: number) {
  return prism([at(w, t0, o0), at(w, t1, o0), at(w, t1, o1), at(w, t0, o1)], z0, z1);
}
/** A thin fin standing out from a wall (a mullion or louver, drawn as one line). */
function fin(w: Wall, t: number, z0: number, z1: number, depth: number) {
  const [a, b] = [at(w, t, 0.01), at(w, t, depth)];
  return face([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]);
}
/** A horizontal band standing out from a wall. */
function band(w: Wall, t0: number, t1: number, z: number, depth: number) {
  const [a, b, c, d] = [at(w, t0, 0.01), at(w, t1, 0.01), at(w, t1, depth), at(w, t0, depth)];
  return face([a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z], [d[0], d[1], z]);
}
/** Mullions every `bay` metres along a wall. */
function mullions(part: string, w: Wall, z0: number, z1: number, bay = 1.6, t0 = 0, t1 = w.len) {
  const n = Math.max(1, Math.round((t1 - t0) / bay));
  for (let i = 1; i < n; i++) add(part, fin(w, t0 + ((t1 - t0) * i) / n, z0, z1, 0.14));
}
function cylinder(cx: number, cy: number, r: number, z0: number, z1: number, seg = 24, open = false) {
  return new THREE.CylinderGeometry(r, r, z1 - z0, seg, 1, open)
    .rotateX(Math.PI / 2)
    .translate(cx, cy, (z0 + z1) / 2);
}

// ---------------------------------------------------------------- the plan
// Levels: glass first floor, recessed glass second floor, then the white box (floors 3–5).
const L1 = 0;
const L2 = 4.8;
const BOX0 = 9.2;
const BOX1 = 22.0; // county LiDAR 22.03
const NORTH1 = 27.0; // county LiDAR 26.95
const ROW = (BOX1 - BOX0) / 3;

// The box's outline: Stadium Drive along the south, a tab at the west end, the
// east block reaching north beside the north wing (counter-clockwise).
const S = -14.1; // south face
const W = -41.3; // west face
const E = 10.0; // east face of the box
const BOXPLAN: XY[] = [
  [W, S],
  [E, S],
  [E, 2.6],
  [3.5, 2.6],
  [3.5, -3.8],
  [-37.7, -3.8],
  [-37.7, 4.1],
  [W, 4.1],
];
const NORTH: XY[] = rect(-37.7, -3.8, 3.5, 6.4);

// The colored window: a flared opening in the box's east face, the glass set 2.6 m back.
const FRAME_Y: [number, number] = [-7.3, 2.6]; // opening at the face
const GLASS_Y: [number, number] = [-5.5, 2.2]; // glass at the back
const XW = E - 2.6;
const SILL = 10.0;
const WIN0 = 10.4;
const SOFFIT = BOX1 - 0.6;
const winTop = (y: number) => 20.2 + ((y - GLASS_Y[0]) / (GLASS_Y[1] - GLASS_Y[0])) * 0.9; // rises to the north

// ---------------------------------------------------------------- first floor
{
  const P = "First floor";
  const south = wall([W, S], [E, S]);
  const west = wall([W, 4.1], [W, S]);
  const east = wall([E, S], [E, 2.6]);
  add(P, prism(BOXPLAN, L1, L2 - 0.6));
  // Grey metal fascia, standing slightly proud, with a glass rail on the ledge above.
  add(P, prism(BOXPLAN, L2 - 0.6, L2));
  add(P, slab(south, 0, south.len, L2 - 0.6, L2, 0, 0.12));
  add(P, slab(south, 0, south.len, L2, L2 + 1.1, -0.1, -0.06));
  // The west end is dark ironspot brick (the ALEx Garage); the rest is glass.
  const brickEnd = 24.6;
  add(P, slab(south, 0, brickEnd, L1, L2 - 0.6, 0, 0.08));
  for (const z of [1.2, 2.4, 3.6]) add(P, band(south, 0, brickEnd, z, 0.1));
  mullions(P, south, L1, L2 - 0.6, 1.6, brickEnd, south.len);
  mullions(P, west, L1, L2 - 0.6, 3.0);
  mullions(P, east, L1, L2 - 0.6, 1.6, 0, 9);
}

// ---------------------------------------------------------------- second floor: glass, set back under the box
{
  const P = "Second floor";
  const IN = 1.5;
  const plan: XY[] = [
    [W + IN, S + IN],
    [E - IN, S + IN],
    [E - IN, 2.6],
    [3.5, 2.6],
    [3.5, -3.8],
    [W + IN, -3.8],
  ];
  add(P, prism(plan, L2, BOX0));
  mullions(P, wall(plan[0], plan[1]), L2, BOX0, 1.5);
  mullions(P, wall(plan[1], plan[2]), L2, BOX0, 1.5);
  mullions(P, wall(plan[5], plan[0]), L2, BOX0, 1.5);
}

// ---------------------------------------------------------------- the box: white precast over the glass
{
  const P = "Precast box";
  const r = rng(104);
  // The core sits 0.3 m behind the panels; slot windows are gaps between panels.
  const IN = 0.3;
  const core: XY[] = [
    [W + IN, S + IN],
    [E - IN, S + IN],
    [E - IN, FRAME_Y[0]],
    [XW, GLASS_Y[0]],
    [XW, 2.6],
    [3.5, 2.6],
    [3.5, -3.8],
    [-37.7, -3.8],
    [-37.7, 4.1 - IN],
    [W + IN, 4.1 - IN],
  ];
  const coreFull: XY[] = [...core.slice(0, 2), [E - IN, 2.6], ...core.slice(5)];
  add(P, prism(coreFull, BOX0, SILL));
  add(P, prism(core, SILL, SOFFIT));
  add(P, prism(coreFull, SOFFIT, BOX1));

  /** Rows of panels with staggered joints and narrow slot windows between some of them. */
  const panels = (w: Wall, t0: number, t1: number) => {
    for (let row = 0; row < 3; row++) {
      const z0 = BOX0 + row * ROW + 0.03;
      const z1 = BOX0 + (row + 1) * ROW - 0.03;
      let t = t0;
      while (t < t1 - 0.5) {
        let width = 3.6 + r() * 3.0;
        if (t1 - (t + width) < 2.4) width = t1 - t;
        // Neighbouring panels stand out by different amounts, so each joint shows as a step.
        const out = 0.01 + r() * 0.06;
        add(P, slab(w, t, t + width, z0, z1, -IN, out));
        t += width;
        // A slot window (lit at night) after about a third of the panels.
        if (t < t1 - 2 && r() < 0.4) {
          const slot = 0.45;
          const top = r() < 0.7 ? z1 : z1 - ROW * 0.35;
          add(P, slab(w, t, t + slot, z0, top, -IN, -IN + 0.05));
          t += slot;
        }
      }
    }
  };
  panels(wall([W, S], [E, S]), 0, E - W);
  panels(wall([E, S], [E, 2.6]), 0, FRAME_Y[0] - S);
  panels(wall([W, 4.1], [W, S]), 0, 4.1 - S);
  panels(wall([-37.7, 4.1], [W, 4.1]), 0, 3.6);
  // Roof parapet.
  add(P, slab(wall([W, S], [E, S]), 0, E - W, BOX1, BOX1 + 0.5, -IN - 0.3, 0.05));
}

// ---------------------------------------------------------------- the colored window and its frame
{
  const P = "Dichroic window";
  const r = rng(1966);
  const [g0, g1] = GLASS_Y;
  // Mullion pattern: rectangles of different sizes, split again and again.
  const cells: [number, number, number, number][] = [];
  const split = (y0: number, y1: number, z0: number, z1: number, depth: number) => {
    const w = y1 - y0;
    const h = z1 - z0;
    if ((w < 2.2 && h < 2.2) || depth > 6) return void cells.push([y0, y1, z0, z1]);
    if (h >= w * (0.8 + r() * 0.6) && h >= 2.2) {
      const c = z0 + h * (0.3 + r() * 0.4);
      split(y0, y1, z0, c, depth + 1);
      split(y0, y1, c, z1, depth + 1);
    } else if (w >= 2.2) {
      const c = y0 + w * (0.3 + r() * 0.4);
      split(y0, c, z0, z1, depth + 1);
      split(c, y1, z0, z1, depth + 1);
    } else cells.push([y0, y1, z0, z1]);
  };
  const transom = WIN0 + (winTop(g0) - WIN0) * 0.3;
  split(g0, g1, WIN0, transom, 0);
  split(g0, g1, transom + 0.35, 21.2, 0);
  const x = XW + 0.02;
  for (const [y0, y1, z0, z1] of cells) {
    const ta = Math.min(z1, winTop(y0)) - 0.05;
    const tb = Math.min(z1, winTop(y1)) - 0.05;
    if (ta <= z0 + 0.2) continue;
    add(P, face([x, y0 + 0.05, z0 + 0.05], [x, y1 - 0.05, z0 + 0.05], [x, y1 - 0.05, tb], [x, y0 + 0.05, ta]));
  }
  // The heavy transom across the window.
  add(P, box(XW, g0, transom, XW + 0.12, g1, transom + 0.35));

  const F = "Window frame";
  const [f0, f1] = FRAME_Y;
  // Jambs flaring out from the glass to the face, the soffit over them and the sill under them.
  add(F, face([XW, g0, SILL], [E, f0, SILL], [E, f0, SOFFIT], [XW, g0, SOFFIT]));
  add(F, face([XW, g1, SILL], [E, f1, SILL], [E, f1, SOFFIT], [XW, g1, SOFFIT]));
  add(F, face([XW, g0, SOFFIT], [E, f0, SOFFIT], [E, f1, SOFFIT], [XW, g1, SOFFIT]));
  add(F, face([XW, g0, SILL], [XW, g1, SILL], [E, f1, SILL], [E, f0, SILL]));
  // The frame stands out from the face at the top and the north side, flaring, with a ledge under it.
  const LIP = 2.2;
  add(F, prism([[E, f0 - 0.4], [E + LIP * 0.8, f0 - 0.6], [E + LIP, f1 + 0.8], [E, f1 + 0.3]], SOFFIT - 0.3, BOX1));
  add(F, prism([[E, f1], [E + LIP, f1 + 0.45], [E + LIP, f1 + 0.8], [E, f1 + 0.4]], SILL, SOFFIT - 0.3));
  add(F, prism(rect(E, f0 - 0.4, E + 1.1, f1 + 0.4), SILL - 0.5, SILL));
}

// ---------------------------------------------------------------- brick pier beside the window
add("Brick pier", box(6.5, 2.6, L2, E, 5.9, BOX1));
for (let z = L2 + 1.5; z < BOX1; z += 1.5) add("Brick pier", band(wall([E, 2.6], [E, 5.9]), 0, 3.3, z, 0.05));

// ---------------------------------------------------------------- north wing: dark ironspot brick toward the Kim Building
{
  const P = "North wing";
  add(P, prism(NORTH, L1, BOX1));
  // Punched windows, a row per floor, on the north face.
  const north = wall([3.5, 6.4], [-37.7, 6.4]);
  for (const [z0, z1] of [[1.2, 3.4], [5.6, 7.8], [10.2, 12.4], [14.5, 16.7], [18.8, 21.0]]) {
    for (let t = 2.2; t < north.len - 2; t += 4.6) add(P, slab(north, t, t + 1.0, z0, z1, -0.05, 0.03));
  }
  // A dark brick tower at its east end, beside the box.
  add(P, box(-1.0, 1.9, L1, 3.5, 6.4, NORTH1 + 0.8));
}

// ---------------------------------------------------------------- penthouse: louvered mechanical floor over the north wing
{
  const P = "Penthouse";
  const plan: XY[] = rect(-37.1, -3.2, -1.0, 5.8);
  add(P, prism(plan, BOX1, NORTH1));
  for (let i = 0; i < 4; i++) {
    const w = wall(plan[i], plan[(i + 1) % 4]);
    for (let z = BOX1 + 0.5; z < NORTH1 - 0.3; z += 0.5) add(P, band(w, 0, w.len, z, 0.12));
  }
}

// ---------------------------------------------------------------- fan well over the window
{
  const P = "Fan well";
  const [x0, y0, x1, y1] = [3.5, -3.6, E, 5.9];
  const H = BOX1 + 2.6;
  for (const g of [
    box(x0, y0, BOX1, x1, y0 + 0.3, H),
    box(x0, y1 - 0.3, BOX1, x1, y1, H),
    box(x1 - 0.3, y0, BOX1, x1, y1, H),
    box(x0, y0, BOX1, x0 + 0.3, y1, H),
  ])
    add(P, g);
  // Two big condenser fans.
  for (const cy of [-0.6, 3.0]) {
    add(P, box(5.3, cy - 1.4, BOX1, 8.1, cy + 1.4, BOX1 + 2.0));
    add(P, cylinder(6.7, cy, 1.1, BOX1 + 2.0, BOX1 + 2.4, 24, true));
  }
}

// ---------------------------------------------------------------- the one-story glass pavilion at the east end: the Startup Shell
{
  const P = "Startup Shell";
  const plan: XY[] = rect(E, S, 29.6, 1.0);
  const H = 5.25;
  add(P, prism(plan, L1, H - 0.6));
  add(P, prism(plan, H - 0.6, H));
  for (const [a, b, glass] of [
    [plan[0], plan[1], true],
    [plan[1], plan[2], true],
    [plan[2], plan[3], false],
  ] as [XY, XY, boolean][]) {
    const w = wall(a, b);
    add(P, slab(w, 0, w.len, H - 0.6, H, 0, 0.1));
    if (glass) mullions(P, w, L1, H - 0.6, 1.6);
    else for (const z of [1.2, 2.4, 3.6]) add(P, band(w, 0, w.len, z, 0.08)); // brick end on the stair
  }

  // Roof terrace on top: a lawn, a round planter in a curved bench, and a glass rail.
  const T = "Roof terrace";
  add(T, box(17.0, -12.4, H, 28.2, -1.4, H + 0.35));
  add(T, cylinder(21.5, -6.4, 1.3, H + 0.35, H + 0.85));
  const bench = new THREE.Shape();
  bench.absarc(0, 0, 3.4, 0.6, Math.PI * 1.75, false);
  bench.absarc(0, 0, 2.9, Math.PI * 1.75, 0.6, true);
  add(T, new THREE.ExtrudeGeometry(bench, { depth: 0.45, bevelEnabled: false, curveSegments: 24 }).translate(21.5, -6.4, H + 0.35));
  for (const [a, b] of [
    [plan[0], plan[1]],
    [plan[1], plan[2]],
    [plan[2], [15.2, 1.0]],
  ] as [XY, XY][]) {
    const w = wall(a, b);
    add(T, slab(w, 0, w.len, H, H + 1.1, -0.12, -0.08));
  }
}

// ---------------------------------------------------------------- grand stair up from the east lawn to the second floor
{
  const P = "Grand stair";
  const [y0, y1] = [1.0, 3.8];
  const top = 15.2;
  const N = 28;
  const run = 0.3;
  // Landing at the top, against the building.
  add(P, box(E, y0, L1, top, y1, L2));
  for (let i = 0; i < N; i++) {
    const x = top + i * run;
    add(P, box(x, y0, L1, x + run, y1, L2 * (1 - i / N)));
  }
  // A dark brick wall along the north side, sloping down with the stair.
  const bottom = top + N * run;
  const wallG = new THREE.Shape([
    new THREE.Vector2(E, 0),
    new THREE.Vector2(bottom + 0.6, 0),
    new THREE.Vector2(bottom + 0.6, 1.0),
    new THREE.Vector2(top, L2 + 1.2),
    new THREE.Vector2(E, L2 + 1.2),
  ]);
  add(P, new THREE.ExtrudeGeometry(wallG, { depth: 0.7, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1 + 0.7, 0));
}

// ---------------------------------------------------------------- Innovation Bridge to the Kim Building
{
  const P = "Innovation Bridge";
  const plan: XY[] = rect(3.2, 6.4, 6.5, 15.2);
  add(P, prism(plan, L2, 8.6));
  add(P, prism(plan, 7.9, 8.6));
  mullions(P, wall(plan[1], plan[2]), L2, 7.9, 1.5);
  mullions(P, wall(plan[3], plan[0]), L2, 7.9, 1.5);
  for (const x of [3.6, 6.1]) add(P, box(x - 0.2, 14.2, L1, x + 0.2, 14.6, L2));
}

// ---------------------------------------------------------------- below grade: the Quantum Technology Center
{
  const all: XY[] = rect(W, S, E, 6.4);
  add("Basement", prism(all, -5.4, -0.4));
  // 3.5-foot (1.07 m) mat slab under it, poured thick to keep vibration out of the experiments.
  add("Mat slab", prism(all, -6.47, -5.4));
}

// ---------------------------------------------------------------- write the GLB, one node per part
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
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene("Assembly");
let tris = 0;
for (const [name, gs] of parts) {
  const { pos, idx } = mergeAll(gs);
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
console.log(`Wrote ${OUT}: ${parts.size} parts (${[...parts.keys()].join(", ")}), ${tris} triangles, ${(Bun.file(OUT).size / 1024).toFixed(0)} KB`);
