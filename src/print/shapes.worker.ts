import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { l2RocketExtras } from "@/projects/l2-rocket-extras";
import { toViewOf, type Raw, type Source } from "./shapes";

/* Works a CAD model out into what the press needs. It takes long enough to make the
   page stutter, so it happens here, away from the page. */

/** Parts a project adds on top of its CAD export, built in the viewer frame. */
const EXTRAS: Record<
  string,
  (
    cad: Map<string, THREE.BufferGeometry>,
    toView: THREE.Matrix4,
  ) => [string, THREE.BufferGeometry][]
> = {
  "l2-rocket": l2RocketExtras,
};

/**
 * Split triangles until no edge is longer than maxLen. CAD tessellation draws a
 * long tube with sliver triangles that run its whole length, and those break up
 * the outline into dashes.
 */
function splitLong(geom: THREE.BufferGeometry, maxLen: number) {
  const pos = geom.getAttribute("position");
  const index = geom.index ? Array.from(geom.index.array) : [...Array(pos.count).keys()];
  const verts: number[] = Array.from(pos.array as Float32Array);
  const mid = new Map<string, number>();
  const v = (i: number) => new THREE.Vector3(verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2]);
  const midpoint = (a: number, b: number) => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    let m = mid.get(key);
    if (m === undefined) {
      const p = v(a).add(v(b)).multiplyScalar(0.5);
      m = verts.length / 3;
      verts.push(p.x, p.y, p.z);
      mid.set(key, m);
    }
    return m;
  };
  let tris = index;
  let changed = true;
  for (let pass = 0; changed && pass < 8; pass++) {
    changed = false;
    const next: number[] = [];
    for (let t = 0; t < tris.length; t += 3) {
      const [a, b, c] = [tris[t], tris[t + 1], tris[t + 2]];
      const ab = v(a).distanceTo(v(b));
      const bc = v(b).distanceTo(v(c));
      const ca = v(c).distanceTo(v(a));
      const longest = Math.max(ab, bc, ca);
      if (longest <= maxLen) {
        next.push(a, b, c);
        continue;
      }
      changed = true;
      // Halve the longest edge (keeps neighbours crack-free, since they split the same edge).
      if (longest === ab) {
        const m = midpoint(a, b);
        next.push(a, m, c, m, b, c);
      } else if (longest === bc) {
        const m = midpoint(b, c);
        next.push(a, b, m, a, m, c);
      } else {
        const m = midpoint(c, a);
        next.push(a, b, m, m, b, c);
      }
    }
    tris = next;
  }
  if (tris === index) return geom;
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  out.setIndex(tris);
  return out;
}

function make(model: Source, scene: THREE.Object3D): Raw[] {
  const TO_VIEW = toViewOf(model);
  scene.updateMatrixWorld(true);
  const all = new THREE.Box3();
  const raw: [string, THREE.BufferGeometry][] = [];
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    // Undo the GLB's position quantization and bake each part into the viewer frame.
    const src = mesh.geometry.getAttribute("position");
    const pos = new Float32Array(src.count * 3);
    for (let i = 0; i < src.count; i++) {
      pos[i * 3] = src.getX(i);
      pos[i * 3 + 1] = src.getY(i);
      pos[i * 3 + 2] = src.getZ(i);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    if (mesh.geometry.index) geom.setIndex(Array.from(mesh.geometry.index.array));
    geom.applyMatrix4(new THREE.Matrix4().multiplyMatrices(TO_VIEW, mesh.matrixWorld));
    geom.computeBoundingBox();
    all.union(geom.boundingBox!);
    raw.push([(mesh.userData.part as string | undefined) ?? mesh.name, geom]);
  });
  // Split sliver triangles, by the size of the whole assembly.
  const maxLen = all.getSize(new THREE.Vector3()).length() / 25;
  const cad = new Map(raw.map(([name, geom]) => [name, splitLong(geom, maxLen)]));
  return [...cad, ...(EXTRAS[model.slug]?.(cad, TO_VIEW) ?? [])].map(([name, skin]) => {
    if (!skin.index) skin.setIndex([...Array(skin.getAttribute("position").count).keys()]);
    skin.computeVertexNormals();
    const solid = toCreasedNormals(skin, 0.6);
    const floats = (g: THREE.BufferGeometry, of: string) =>
      new Float32Array(g.getAttribute(of).array);
    return {
      name,
      solid: [floats(solid, "position"), floats(solid, "normal")],
      skin: [floats(skin, "position"), floats(skin, "normal")],
      index: new Uint32Array(skin.index!.array),
      edges: floats(new THREE.EdgesGeometry(skin, 30), "position"),
    };
  });
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

self.onmessage = async ({ data }: MessageEvent<Source>) => {
  try {
    const gltf = await loader.loadAsync(data.url);
    const raw = make(data, gltf.scene);
    const buffers = raw.flatMap((r) => [...r.solid, ...r.skin, r.index, r.edges]);
    self.postMessage({ slug: data.slug, raw }, { transfer: buffers.map((b) => b.buffer) });
  } catch (error) {
    self.postMessage({ slug: data.slug, error: String(error) });
  }
};
