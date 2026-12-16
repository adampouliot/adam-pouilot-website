/**
 * Builds public/models/tarc-2023.glb: the 2023 TARC rocket, with the airbrake
 * system (its real Fusion 360 parts, from public/models/abs.glb) inside it.
 * There is no CAD for the airframe, so it is sized from build photos against
 * the 66 mm body tube. Millimetres, z along the rocket's axis with z = 0 at the
 * aft end of the airframe and the nose up.
 *
 *   bun scripts/models/tarc-2023.ts
 */
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import * as THREE from "three";

const OUT = "public/models/tarc-2023.glb";

const R = 33; // 66 mm body tube
const RI = 32.7; // the airbrake's 65.4 mm plates fill it
const AFT_TUBE = [0, 460];
const FWD_TUBE = [460, 900];
const NOSE = { base: 900, length: 105, shoulder: 40 };
// Red coupler at the joint, holding the electronics; it shows through a window in the aft tube.
const COUPLER = { z: [380, 480], r: [RI - 1.8, RI] };
const WINDOW = { z: [384, 452], half: 55 }; // degrees either side of +x
// The airbrake's flaps (its z 0) sit about 50 mm above the joint, the servo hanging just over the coupler.
const ABS_Z = 510;
const FIN = { root: 110, tip: 50, span: 60, t: 3.2 };
const FIN_DEG = [60, 180, 300];
const BUTTON_DEG = 240;
const MOTOR_TUBE = { r: [14.7, 15.3], z: [0, 180] };
const FLAP_OPEN = 65; // degrees, as in the airbrake's own walkthrough

type Part = { name: string; geom: THREE.BufferGeometry };
const parts: Part[] = [];
const add = (name: string, geom: THREE.BufferGeometry) => parts.push({ name, geom });

/** Revolve a closed (r, z) outline, given counter-clockwise, about the rocket's axis, from angle a0 to a1 (degrees from +x). */
function lathe(outline: [number, number][], segments = 72, a0 = 0, a1 = 360) {
  const pts = [...outline, outline[0]].map(([r, z]) => new THREE.Vector2(Math.max(r, 0), z));
  // LatheGeometry spins about y from +z; after turning y into the rocket's z, its angle phi sits at phi - 90 degrees from +x.
  const rad = THREE.MathUtils.degToRad;
  const n = Math.max(2, Math.round((segments * (a1 - a0)) / 360));
  return new THREE.LatheGeometry(pts, n, rad(a0 + 90), rad(a1 - a0)).rotateX(Math.PI / 2);
}
const ring = (r0: number, r1: number, z0: number, z1: number, a0?: number, a1?: number) =>
  lathe(
    [
      [r1, z0],
      [r1, z1],
      [r0, z1],
      [r0, z0],
    ],
    72,
    a0,
    a1,
  );
/** A tube band with gaps cut out (each [from, to] in degrees from +x, within -180..180). */
function cut(r0: number, r1: number, z0: number, z1: number, gaps: [number, number][]) {
  const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
  const arcs: THREE.BufferGeometry[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const from = sorted[i][1];
    const to = i + 1 < sorted.length ? sorted[i + 1][0] : sorted[0][0] + 360;
    arcs.push(ring(r0, r1, z0, z1, from, to));
  }
  return mergeAll(arcs);
}

// ---- The airbrake, from its own CAD (its z is the rocket's axis, flaps at z 0, servo below).
await MeshoptDecoder.ready;
const abs = await new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder })
  .read("public/models/abs.glb");
function body(name: string) {
  const node = abs.getRoot().listNodes().find((n) => (n.getExtras() as { part?: string }).part === name);
  if (!node) throw new Error(`${name} not in abs.glb`);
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
const absPart = (names: string[]) => mergeAll(names.map(body)).translate(0, 0, ABS_Z);

// Each flap turns on its pin (same pivots as the airbrake's walkthrough). Cut a
// slot in the tube wherever an open flap passes through it.
const PIVOTS: Record<string, [number, number]> = { Flap1: [26.38, 0], Flap2: [-13.19, 22.85], Flap3: [-13.19, -22.85] };
const slots: [number, number][] = [];
for (const [name, [px, py]] of Object.entries(PIVOTS)) {
  const g = body(name);
  const turn = new THREE.Matrix4()
    .makeTranslation(px, py, 0)
    .multiply(new THREE.Matrix4().makeRotationZ(THREE.MathUtils.degToRad(FLAP_OPEN)))
    .multiply(new THREE.Matrix4().makeTranslation(-px, -py, 0));
  g.applyMatrix4(turn);
  const p = g.getAttribute("position");
  const angles: number[] = [];
  for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getY(i)) > RI - 0.5) angles.push(THREE.MathUtils.radToDeg(Math.atan2(p.getY(i), p.getX(i))));
  // Unwrap around the flap's middle so a slot across +-180 stays in one piece.
  const mid = angles[0];
  const un = angles.map((a) => mid + ((((a - mid) % 360) + 540) % 360) - 180);
  slots.push([Math.min(...un) - 2, Math.max(...un) + 2]);
}
const SLOT_Z = [ABS_Z - 5.4, ABS_Z + 5.4];
console.log("Flap slots (deg):", slots.map(([a, b]) => `${a.toFixed(0)}..${b.toFixed(0)}`).join(", "));

add("Flap 1", absPart(["Flap1"]));
add("Flap 2", absPart(["Flap2"]));
add("Flap 3", absPart(["Flap3"]));
add("Centre gear", absPart(["Body1", "Body13"]));
add("Airbrake top plate", absPart(["Upper Disk"]));
add("Airbrake bottom plate", absPart(["Lower Disk"]));
add("Airbrake servo", absPart(["Body12", "Body1 2", "Body8", "Body2", "Body3", "Body4", "Body5", "Body6", "Body7", "Body9", "Body10", "Body11"]));

// ---- Airframe
add("Aft tube", mergeAll([ring(RI, R, AFT_TUBE[0], WINDOW.z[0]), cut(RI, R, WINDOW.z[0], WINDOW.z[1], [[-WINDOW.half, WINDOW.half]]), ring(RI, R, WINDOW.z[1], AFT_TUBE[1])]));
// The stretch of forward tube around the airbrake, with its flap slots, is its own part so the airbrake's chapter can frame it.
const BAND = [ABS_Z - 35, ABS_Z + 25];
add("Forward tube", mergeAll([ring(RI, R, FWD_TUBE[0], BAND[0]), ring(RI, R, BAND[1], FWD_TUBE[1])]));
add("Airbrake band", mergeAll([ring(RI, R, BAND[0], SLOT_Z[0]), cut(RI, R, SLOT_Z[0], SLOT_Z[1], slots), ring(RI, R, SLOT_Z[1], BAND[1])]));
{
  // Rounded (elliptical) nose cone with its shoulder.
  const out: [number, number][] = [
    [0, NOSE.base - NOSE.shoulder],
    [RI - 0.4, NOSE.base - NOSE.shoulder],
    [RI - 0.4, NOSE.base],
  ];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const z = NOSE.length * Math.sin((t * Math.PI) / 2);
    out.push([R * Math.cos((t * Math.PI) / 2), NOSE.base + z]);
  }
  add("Nose cone", lathe(out));
}
add("Coupler", mergeAll([ring(COUPLER.r[0], COUPLER.r[1], COUPLER.z[0], WINDOW.z[0]), cut(COUPLER.r[0], COUPLER.r[1], WINDOW.z[0], WINDOW.z[1], [[-WINDOW.half + 3, WINDOW.half - 3]]), ring(COUPLER.r[0], COUPLER.r[1], WINDOW.z[1], COUPLER.z[1])]));
add("Coupler bulkhead", ring(0, COUPLER.r[0], COUPLER.z[0], COUPLER.z[0] + 3));

// ---- Electronics on a sled in the coupler, facing the window (+x).
{
  const z0 = WINDOW.z[0] + 2;
  const len = WINDOW.z[1] - WINDOW.z[0] - 4;
  add("Electronics sled", new THREE.BoxGeometry(3, 52, len + 20).translate(0, 0, z0 + len / 2 + 6));
  // Arduino Nano, 18 x 45 mm, with its USB socket and the chip on top.
  const nano = new THREE.BoxGeometry(1.6, 18, 45).translate(4, 4, z0 + 30);
  const usb = new THREE.BoxGeometry(4, 8, 9).translate(6.6, 4, z0 + 30 + 20);
  const chip = new THREE.BoxGeometry(1.4, 7, 7).translate(5.5, 4, z0 + 26);
  add("Arduino Nano", mergeAll([nano, usb, chip]));
  add("Battery", new THREE.BoxGeometry(17.5, 26.5, 48.5).translate(-11, 0, z0 + len / 2 + 6));
}

// ---- Payload: one raw egg, riding in the forward tube above the airbrake.
{
  const pts: [number, number][] = [];
  const L = 57;
  const z0 = 640;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const z = (L / 2) * -Math.cos(t * Math.PI);
    // Fuller at the bottom than the top.
    const r = 22 * Math.sin(t * Math.PI) * (1 - 0.12 * (z / (L / 2)));
    pts.push([r, z0 + L / 2 + z]);
  }
  add("Egg", lathe(pts.reverse(), 48));
}

// ---- Recovery: parachute packed in the aft tube above the motor mount.
add(
  "Parachute",
  lathe(
    [
      [0, 215],
      [22, 218],
      [27, 232],
      [27, 330],
      [22, 344],
      [0, 347],
    ],
    48,
  ),
);

// ---- Fins: three, glued to the outside of the aft tube, trailing edges flush with the aft end.
for (const [k, deg] of FIN_DEG.entries()) {
  const s = new THREE.Shape();
  // In the shape, x is radius and y is height along the rocket.
  const outline: [number, number][] = [
    [R, 0],
    [R + FIN.span, 0],
    [R + FIN.span, FIN.tip],
    [R, FIN.root],
  ];
  outline.forEach(([r, z], i) => (i ? s.lineTo(r, z) : s.moveTo(r, z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: FIN.t, bevelEnabled: false }).translate(0, 0, -FIN.t / 2);
  const a = THREE.MathUtils.degToRad(deg);
  const m = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(Math.cos(a), Math.sin(a), 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(Math.sin(a), -Math.cos(a), 0),
  );
  add(`Fin ${k + 1}`, g.applyMatrix4(m));
}

// ---- Motor mount
add("Motor tube", ring(MOTOR_TUBE.r[0], MOTOR_TUBE.r[1], MOTOR_TUBE.z[0], MOTOR_TUBE.z[1]));
add("Aft centering ring", ring(MOTOR_TUBE.r[1], RI, 6, 9));
add("Forward centering ring", ring(MOTOR_TUBE.r[1], RI, 168, 171));
add(
  "Motor",
  lathe([
    [8, -4],
    [14.3, 0],
    [14.3, 118],
    [13, 124],
    [0, 124],
    [0, -4],
  ]),
);

// ---- Rail buttons, between two fins.
for (const [k, z] of [150, 620].entries()) {
  const a = THREE.MathUtils.degToRad(BUTTON_DEG);
  const radial = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
  const geom = mergeAll([
    new THREE.CylinderGeometry(5.7, 5.7, 1.6, 24).translate(0, 0.8, 0),
    new THREE.CylinderGeometry(3.2, 3.2, 3.4, 24).translate(0, 3.3, 0),
    new THREE.CylinderGeometry(5.7, 5.7, 2.2, 24).translate(0, 6.1, 0),
  ]);
  // Cylinder axis (y) points outward from the tube.
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), radial);
  geom.applyQuaternion(q).translate(radial.x * R, radial.y * R, z);
  add(`Rail button ${k + 1}`, geom);
}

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
