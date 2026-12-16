/**
 * Convert a STEP assembly (e.g. exported from Fusion 360) into a small GLB
 * for the website's 3D viewer. Every solid becomes its own named node, so the
 * viewer can pull parts apart.
 *
 *   bun scripts/step-to-glb.ts "<input.step>" public/models/<name>.glb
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
import { MeshoptEncoder } from "meshoptimizer";

const [input, output] = process.argv.slice(2);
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

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene("Assembly");
meshes.forEach((m, i) => {
  const position = doc
    .createAccessor()
    .setType("VEC3")
    .setArray(new Float32Array(m.attributes.position.array))
    .setBuffer(buffer);
  const indices = doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(m.index.array)).setBuffer(buffer);
  const material = doc
    .createMaterial(names[i])
    .setBaseColorFactor([...(m.color ?? [0.6, 0.6, 0.6]), 1] as [number, number, number, number]);
  const prim = doc.createPrimitive().setAttribute("POSITION", position).setIndices(indices).setMaterial(material);
  const mesh = doc.createMesh(names[i]).addPrimitive(prim);
  // three.js rewrites node names (spaces become underscores), so keep the real name in extras.
  scene.addChild(doc.createNode(names[i]).setMesh(mesh).setExtras({ part: names[i] }));
});

await MeshoptEncoder.ready;
await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: "medium" }));

fs.mkdirSync(output.replace(/\/[^/]+$/, ""), { recursive: true });
await new NodeIO()
  .registerExtensions([KHRMeshQuantization, EXTMeshoptCompression])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder })
  .write(output, doc);
const tris = meshes.reduce((s, m) => s + m.index.array.length / 3, 0);
console.log(`Wrote ${output}: ${meshes.length} parts, ${tris} triangles, ${(fs.statSync(output).size / 1024).toFixed(0)} KB`);
console.log(names.join("\n"));
