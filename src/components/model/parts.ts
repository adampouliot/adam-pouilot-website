import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { l2RocketExtras } from "@/projects/l2-rocket-extras";
import type { Motion, Model } from "./types";

/* The line-drawn parts every 3D view is made of: the walkthroughs
   (ExhibitScene) and the home page's drawing (Drawing). */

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

export type Part = {
  name: string;
  center: THREE.Vector3;
  box: THREE.Box3;
  group: THREE.Group;
  fill: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  hull: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  lines: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  focus: number;
  accent: number;
  /** Where the part's offset has eased to so far. */
  shift: THREE.Vector3;
  /** Set when the part belongs to the project's moving mechanism (viewer frame). */
  turn?: { pivot: THREE.Vector3; axis: THREE.Vector3; angle: number };
};

/** CAD frame to viewer frame for a project. */
const toViewOf = (p: Model) => {
  const [a, b, c] = p.axes;
  return new THREE.Matrix4().set(...a, 0, ...b, 0, ...c, 0, 0, 0, 0, 1);
};

export function cssColor(name: string, fallback: string) {
  const value =
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return new THREE.Color(fallback);
  ctx.fillStyle = value;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

const hullMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      color: { value: new THREE.Color() },
      opacity: { value: 1 },
      thickness: { value: 1.25 },
      resolution: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: /* glsl */ `
      uniform float thickness;
      uniform vec2 resolution;
      void main() {
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vec2 dir = (projectionMatrix * vec4(n, 0.0)).xy;
        float len = length(dir);
        if (len > 0.0) clip.xy += dir / len * thickness * clip.w * 2.0 / resolution;
        gl_Position = clip;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float opacity;
      void main() { gl_FragColor = vec4(color, opacity); }`,
  });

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

/** A part's shape, which the home page and its walkthrough share. */
type Shape = { name: string; geom: THREE.BufferGeometry; edges: THREE.BufferGeometry };

function makePart({ name, geom, edges }: Shape, fillColor: THREE.Color): Part {
  const box = geom.boundingBox!.clone();
  const fill = new THREE.Mesh(
    geom,
    new THREE.MeshBasicMaterial({
      color: fillColor,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    }),
  );
  fill.userData.part = name;
  const hull = new THREE.Mesh(geom, hullMaterial());
  hull.raycast = () => {};
  hull.renderOrder = 1;
  const lines: Part["lines"] = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }),
  );
  lines.raycast = () => {};
  lines.renderOrder = 2;
  const group = new THREE.Group();
  group.add(fill, hull, lines);
  return {
    name,
    center: box.getCenter(new THREE.Vector3()),
    box,
    group,
    fill,
    hull,
    lines,
    focus: 1,
    accent: 0,
    shift: new THREE.Vector3(),
  };
}

/** Shapes by model: working them out takes long enough to notice, so only do it once. */
const cache = new Map<string, Shape[]>();

function shapesOf(model: Model, scene: THREE.Object3D): Shape[] {
  const known = cache.get(model.slug);
  if (known) return known;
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
  const shapes = [...cad, ...(EXTRAS[model.slug]?.(cad, TO_VIEW) ?? [])].map(([name, geom]) => {
    geom.computeVertexNormals();
    geom.computeBoundingBox();
    return { name, geom, edges: new THREE.EdgesGeometry(geom, 30) };
  });
  cache.set(model.slug, shapes);
  return shapes;
}

export function useParts(model: Model, fillColor: THREE.Color) {
  const gltf = useGLTF(model.modelUrl);
  return useMemo(() => {
    const TO_VIEW = toViewOf(model);
    const parts = shapesOf(model, gltf.scene).map((shape) => makePart(shape, fillColor));
    for (const m of model.motion?.parts ?? []) {
      const part = parts.find((p) => p.name === m.name);
      if (!part) continue;
      part.turn = {
        pivot: new THREE.Vector3(...m.pivot).applyMatrix4(TO_VIEW),
        axis: new THREE.Vector3(...m.axis).transformDirection(TO_VIEW),
        angle: THREE.MathUtils.degToRad(m.angle),
      };
    }
    return parts;
  }, [gltf, fillColor, model]);
}

/** How far open a mechanism is at a time in seconds (0 closed, 1 open): move out, hold, move back, hold. */
export function openingAt(motion: Motion, seconds: number) {
  const t = (seconds / motion.period) % 1;
  const ease = (x: number) => x * x * (3 - 2 * x);
  const tr = motion.travel;
  if (t < tr) return ease(t / tr);
  if (t < 0.5) return 1;
  if (t < 0.5 + tr) return 1 - ease((t - 0.5) / tr);
  return 0;
}

const tq = new THREE.Quaternion();
const tv = new THREE.Vector3();
const tw = new THREE.Vector3();

/** Turn a part about its own pivot: rotate, then move the pivot back where it was. */
export function turnPart(p: Part, opening: number) {
  if (!p.turn) return;
  tq.setFromAxisAngle(p.turn.axis, p.turn.angle * opening);
  p.group.quaternion.copy(tq);
  p.group.position.add(tv.copy(p.turn.pivot).sub(tw.copy(p.turn.pivot).applyQuaternion(tq)));
}

export type Ink = { fill: THREE.Color; line: THREE.Color; green: THREE.Color };

export const readInk = (): Ink => ({
  fill: cssColor("--background", "#111"),
  line: cssColor("--foreground", "#eee"),
  green: cssColor("--primary", "#5c9"),
});

/**
 * Colour a part for this frame from its `focus` (0 leaves only faint edges) and
 * `accent` (1 fills it green). `shown` fades it in and out. Fills stay solid
 * while it does, or the outlines behind them would show through.
 */
export function paintPart(p: Part, ink: Ink, shown: number, width: number, height: number) {
  p.group.visible = shown > 0.02;
  p.fill.visible = p.hull.visible = p.focus > 0.02;
  p.fill.material.color.copy(ink.fill).lerp(ink.green, p.accent * shown);
  p.fill.material.opacity = p.focus;
  p.fill.material.depthWrite = p.focus > 0.5;
  p.lines.material.color.copy(ink.line).lerp(ink.fill, p.accent);
  p.lines.material.opacity = (0.14 + 0.66 * p.focus) * shown;
  const u = p.hull.material.uniforms;
  u.color.value.copy(ink.line).lerp(ink.green, p.accent);
  u.opacity.value = 0.9 * p.focus * shown;
  u.resolution.value.set(width, height);
}
