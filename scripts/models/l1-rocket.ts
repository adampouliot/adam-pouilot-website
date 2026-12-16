/**
 * Builds public/models/l1-rocket.glb by stitching the L1 rocket's Fusion 360
 * parts (the 3D-printed nose cone, bulkhead brace, RunCam hood and tail cone)
 * into an airframe made here from the OpenRocket design (L1_3in_Rocket.ork).
 * Sizes are millimetres, z along the rocket's axis with z = 0 at the aft end of
 * the airframe and the nose up. The eye bolt, motor retainer, parachute and the
 * battery and board on the brace aren't in either; they are sized from photos.
 *
 * The CAD parts in scripts/models/l1-rocket/ were converted from STEP with
 *   bun scripts/step-to-glb.ts "<part>.step" scripts/models/l1-rocket/<part>.glb
 * then this builds the model:
 *   bun scripts/models/l1-rocket.ts
 */
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import * as THREE from "three";

const OUT = "public/models/l1-rocket.glb";

// From the .ork
const R = 38.1; // body tube outer radius (3 in)
const WALL = 0.9;
const RI = R - WALL;
const LOWER = [0, 457.2];
const UPPER = [457.2, 914.4];
const NOSE_BASE = 914.4;
const COUPLER = { z: [381, 533.4], r: [RI - 1.7, RI] };
const RING_T = 5.08;
const MOTOR_TUBE = { r: [14.5, 15], z: [0, 190] };
// Fin outline, (distance aft of the root leading edge, span) from the .ork's freeform points.
const FIN_POINTS: [number, number][] = [
  [0, 0],
  [90, 49.8],
  [89.6, 50],
  [126.09, 50],
  [138.8, 0],
];
const FIN_T = 6.35;

type Part = { name: string; geom: THREE.BufferGeometry };
const parts: Part[] = [];
const add = (name: string, geom: THREE.BufferGeometry) => parts.push({ name, geom });

/** Revolve a closed (r, z) outline, given counter-clockwise, about the rocket's axis. */
function lathe(outline: [number, number][], segments = 72) {
  const pts = [...outline, outline[0]].map(([r, z]) => new THREE.Vector2(Math.max(r, 0), z));
  // LatheGeometry spins about y; turn y into the rocket's z.
  return new THREE.LatheGeometry(pts, segments).rotateX(Math.PI / 2);
}
const tube = (r0: number, r1: number, z0: number, z1: number, segments?: number) =>
  lathe(
    [
      [r1, z0],
      [r1, z1],
      [r0, z1],
      [r0, z0],
    ],
    segments,
  );

/** Place a geometry built with x along the rocket, y outward and z sideways at angle `deg` around it. */
function onBody(geom: THREE.BufferGeometry, deg: number, radius = 0) {
  const a = THREE.MathUtils.degToRad(deg);
  const radial = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
  const side = new THREE.Vector3(0, 0, 1).cross(radial);
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), radial, side);
  m.setPosition(radial.clone().multiplyScalar(radius));
  return geom.applyMatrix4(m);
}

// ---- Parts from Fusion 360
await MeshoptDecoder.ready;
const reader = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
/** One body of a converted CAD file as a geometry in that file's own frame. */
async function cad(file: string, body: string) {
  const doc = await reader.read(`scripts/models/l1-rocket/${file}.glb`);
  const node = doc.getRoot().listNodes().find((n) => (n.getExtras() as { part?: string }).part === body);
  if (!node) throw new Error(`${body} not in ${file}`);
  const prim = node.getMesh()!.listPrimitives()[0];
  const p = prim.getAttribute("POSITION")!;
  const pos = new Float32Array(p.getCount() * 3);
  const v: number[] = [];
  for (let i = 0; i < p.getCount(); i++) pos.set(p.getElement(i, v), i * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(Array.from(prim.getIndices()!.getArray()!));
  return g.applyMatrix4(new THREE.Matrix4().fromArray(node.getWorldMatrix()));
}

// Nose cone (Fusion: z up, shoulder from z 15 to 50) with its separate tip; the
// shoulder's top sits at the top of the upper tube, putting the tip at 1114.4 mm
// like the .ork.
const NOSE_SHIFT = NOSE_BASE - 50;
const SHOULDER_BASE = NOSE_SHIFT + 15;
add("Nose cone", (await cad("nose-cone", "Body1")).translate(0, 0, NOSE_SHIFT));
add("Nose tip", (await cad("nose-cone", "Body2")).translate(0, 0, NOSE_SHIFT));

// Bulkhead brace: its bulkhead sits at the base of the nose shoulder and the
// plate (3.5 mm, in the x-z plane) reaches up into the nose. The file's half
// nose cone is only a fitting reference, and its flat plates are laid out for
// printing, so neither is used.
add("Bulkhead brace", (await cad("bulkhead-brace", "Body1")).translate(0, 0, SHOULDER_BASE));
{
  const z = SHOULDER_BASE;
  add("Battery", new THREE.BoxGeometry(26.5, 17.5, 48.5).translate(0, 1.75 + 8.75, z + 35 + 24.25));
  const board = new THREE.BoxGeometry(22, 1.6, 52).translate(0, -1.75 - 0.8, z + 70);
  add("Electronics board", mergeAll([board, new THREE.BoxGeometry(10, 7, 7).translate(5, -6.05, z + 52), new THREE.BoxGeometry(8, 4, 14).translate(-5, -4.55, z + 85)]));
}

// RunCam hood (Fusion: z up, hood facing +x, the camera looking aft) on the
// side of the upper tube, below the nose. The file's two airframe tubes are
// fitting references.
const HOOD_Z = 700;
const HOOD_DEG = 0;
const hood = new THREE.Matrix4().makeRotationZ(THREE.MathUtils.degToRad(HOOD_DEG)).setPosition(0, 0, HOOD_Z);
add("Camera hood", (await cad("runcam-mount-hood", "Camera Hood")).applyMatrix4(hood));
add("RunCam", (await cad("runcam-mount-hood", "RunCam")).applyMatrix4(hood));
add("Camera mount", (await cad("runcam-mount-hood", "RunCam Airframe Mount")).applyMatrix4(hood));

// Tail cone (Fusion: its wide face at z 0, tapering toward +z): flip it so the
// wide face meets the aft end of the airframe and it tapers aft.
add("Tail cone", (await cad("tail-cone", "Tail Cone 1")).applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI)));

// ---- Airframe
add("Upper tube", tube(RI, R, UPPER[0], UPPER[1]));
add("Lower tube", tube(RI, R, LOWER[0], LOWER[1]));
add("Coupler", tube(COUPLER.r[0], COUPLER.r[1], COUPLER.z[0], COUPLER.z[1]));
add("Bulkhead", tube(0, COUPLER.r[0], 457.2, 469.2));

// ---- Fins: four, through the wall with tabs glued to the motor tube between the rings.
for (let k = 0; k < 4; k++) {
  const root = 138.8;
  const s = new THREE.Shape();
  // In the shape, x is radius and y is height along the rocket.
  const outline: [number, number][] = [
    ...FIN_POINTS.map(([aft, span]) => [R + span, root - aft] as [number, number]),
    [R, 0],
    [R, RING_T],
    [MOTOR_TUBE.r[1], RING_T],
    [MOTOR_TUBE.r[1], 130],
    [R, 130],
  ];
  // Start at the root leading edge and run clockwise in (r, z); reverse to keep the face outward.
  outline.reverse().forEach(([r, z], i) => (i ? s.lineTo(r, z) : s.moveTo(r, z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: FIN_T, bevelEnabled: false }).translate(0, 0, -FIN_T / 2);
  // (r, z, thickness) -> place in the plane at k * 90 degrees.
  const a = THREE.MathUtils.degToRad(45 + k * 90);
  const m = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(Math.cos(a), Math.sin(a), 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(Math.sin(a), -Math.cos(a), 0),
  );
  add(`Fin ${k + 1}`, g.applyMatrix4(m));
}

// ---- Motor mount
add("Motor tube", tube(MOTOR_TUBE.r[0], MOTOR_TUBE.r[1], MOTOR_TUBE.z[0], MOTOR_TUBE.z[1]));
add("Aft centering ring", tube(MOTOR_TUBE.r[1], RI, 0, RING_T));
add("Forward centering ring", tube(MOTOR_TUBE.r[1], RI, 130, 130 + RING_T));
// AeroTech G80, 29 x 124 mm, with its nozzle.
add(
  "Motor",
  lathe([
    [9, -6],
    [14.3, -2],
    [14.3, 118],
    [13, 124],
    [0, 124],
    [0, -6],
  ]),
);
// Aluminium screw-on motor retainer, inside the tail cone.
add("Motor retainer", tube(14.5, 18, -12, 0));
// Eye bolt through the forward ring, for the shock cord.
{
  const x = 26.5;
  const shaft = new THREE.CylinderGeometry(3, 3, 34, 16).rotateX(Math.PI / 2).translate(x, 0, 135 + RING_T - 17 + 10);
  const eye = new THREE.TorusGeometry(7, 1.8, 10, 28).rotateX(Math.PI / 2).translate(x, 0, 160);
  const nut = new THREE.CylinderGeometry(5.5, 5.5, 4, 6).rotateX(Math.PI / 2).translate(x, 0, 135 + RING_T + 2);
  add("Eye bolt", mergeAll([shaft, eye, nut]));
}

// ---- Recovery: the parachute packed above the coupler.
add(
  "Parachute",
  lathe(
    [
      [0, 545],
      [26, 548],
      [31, 560],
      [31, 655],
      [26, 668],
      [0, 671],
    ],
    48,
  ),
);

function mergeAll(gs: THREE.BufferGeometry[]) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (const g of gs) {
    const ng = g.index ? g : g;
    const p = ng.getAttribute("position");
    const off = pos.length / 3;
    for (let i = 0; i < p.count; i++) pos.push(p.getX(i), p.getY(i), p.getZ(i));
    if (ng.index) for (let i = 0; i < ng.index.count; i++) idx.push(ng.index.getX(i) + off);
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
console.log(`Wrote ${OUT}: ${parts.length} parts, ${tris} triangles, ${kb} KB`);
