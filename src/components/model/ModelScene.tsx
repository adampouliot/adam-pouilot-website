import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { l2RocketExtras } from "@/projects/l2-rocket-extras";
import type { Project, Vec3 } from "./types";

/** Parts a project adds on top of its CAD export, built in the viewer frame. */
const EXTRAS: Record<string, (cad: Map<string, THREE.BufferGeometry>, toView: THREE.Matrix4) => [string, THREE.BufferGeometry][]> = {
  "l2-rocket": l2RocketExtras,
};

/* Line-drawing renderer for the project models: every part gets a flat fill in the page
   colour (so it hides what is behind it), a screen-space outline for its
   silhouette, and its hard CAD edges. Dimmed parts keep only faint edges. */

export type Overlay = {
  markers: (HTMLElement | null)[];
  path: SVGPolylineElement | null;
};

type Props = {
  project: Project;
  chapter: number;
  /** Highlight the parts of this list item (index into the chapter's items). */
  hoverItem?: number | null;
  onHoverPart?: (name: string | null) => void;
  onReady?: () => void;
  overlay?: MutableRefObject<Overlay>;
  /** Small autoplaying version for the home page. */
  preview?: boolean;
  /** Stop drawing (the canvas is off screen). */
  paused?: boolean;
  /** CSS colour variable used for the fills (the surface the canvas sits on). */
  surfaceVar?: string;
  /** Zoom on top of the chapter's framing (1 = fit). */
  zoom?: number;
  /** Part the camera flies to and centres on. */
  selected?: string | null;
  onSelect?: (name: string | null) => void;
  /** Pinch or ctrl+wheel: multiply the zoom by this factor. */
  onZoomBy?: (factor: number) => void;
};

type Part = {
  name: string;
  center: THREE.Vector3;
  box: THREE.Box3;
  group: THREE.Group;
  fill: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  hull: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  lines: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  focus: number;
  accent: number;
  /** Where the part's offset has eased to so far. */
  shift: THREE.Vector3;
  /** Set when the part belongs to the project's moving mechanism (viewer frame). */
  turn?: { pivot: THREE.Vector3; axis: THREE.Vector3; angle: number };
};

const FOV = 26;

/** CAD frame to viewer frame for a project. */
const toViewOf = (p: Project) => {
  const [a, b, c] = p.axes;
  return new THREE.Matrix4().set(...a, 0, ...b, 0, ...c, 0, 0, 0, 0, 1);
};

function cssColor(name: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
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

function makePart(name: string, geom: THREE.BufferGeometry, fillColor: THREE.Color): Part {
  geom.computeVertexNormals();
  geom.computeBoundingBox();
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
  const lines = new THREE.LineSegments(
    new THREE.EdgesGeometry(geom, 30),
    new THREE.LineBasicMaterial({ transparent: true, depthWrite: false }),
  );
  lines.raycast = () => {};
  lines.renderOrder = 2;
  const group = new THREE.Group();
  group.add(fill, hull, lines);
  return { name, center: box.getCenter(new THREE.Vector3()), box, group, fill, hull, lines, focus: 1, accent: 0, shift: new THREE.Vector3() };
}

function useParts(project: Project, fillColor: THREE.Color) {
  const gltf = useGLTF(project.modelUrl);
  return useMemo(() => {
    const TO_VIEW = toViewOf(project);
    gltf.scene.updateMatrixWorld(true);
    const parts: Part[] = [];
    gltf.scene.traverse((o) => {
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
      parts.push(makePart((mesh.userData.part as string | undefined) ?? mesh.name, geom, fillColor));
    });
    // Size of the whole assembly, for splitting sliver triangles.
    const all = new THREE.Box3();
    for (const p of parts) all.union(p.box);
    const maxLen = all.getSize(new THREE.Vector3()).length() / 25;
    parts.forEach((p, i) => {
      const geom = splitLong(p.fill.geometry, maxLen);
      if (geom !== p.fill.geometry) parts[i] = makePart(p.name, geom, fillColor);
    });
    const cad = new Map(parts.map((p) => [p.name, p.fill.geometry]));
    for (const [name, geom] of EXTRAS[project.slug]?.(cad, TO_VIEW) ?? []) parts.push(makePart(name, geom, fillColor));
    for (const m of project.motion?.parts ?? []) {
      const part = parts.find((p) => p.name === m.name);
      if (!part) continue;
      part.turn = {
        pivot: new THREE.Vector3(...m.pivot).applyMatrix4(TO_VIEW),
        axis: new THREE.Vector3(...m.axis).transformDirection(TO_VIEW),
        angle: THREE.MathUtils.degToRad(m.angle),
      };
    }
    return parts;
  }, [gltf, fillColor, project]);
}

const isFocused = (project: Project, chapterIndex: number, name: string) => {
  const f = project.chapters[chapterIndex].focus;
  return f === "*" || f.includes(name);
};
/** Where a part sits in a chapter: its set offset, or its automatic explode, plus the chapter's lift. */
const offsetOf = (project: Project, chapterIndex: number, part: { name: string; center: THREE.Vector3 }, middle: THREE.Vector3): Vec3 => {
  const ch = project.chapters[chapterIndex];
  const focused = ch.focus === "*" || ch.focus.includes(part.name);
  const set = ch.offsets[part.name];
  let o: Vec3 = [0, 0, 0];
  if (set) o = set;
  else if (ch.explode && focused) {
    const e = typeof ch.explode === "number" ? [ch.explode, ch.explode, ch.explode] : ch.explode;
    o = [(part.center.x - middle.x) * e[0], (part.center.y - middle.y) * e[1], (part.center.z - middle.z) * e[2]];
  }
  if (ch.lift && focused) o = [o[0] + ch.lift[0], o[1] + ch.lift[1], o[2] + ch.lift[2]];
  return o;
};

function Model({
  project,
  chapter,
  hoverItem,
  onHoverPart,
  onReady,
  overlay,
  preview,
  surfaceVar = "--background",
  zoom = 1,
  selected = null,
  onSelect,
  onZoomBy,
  missedRef,
}: Props & { missedRef: MutableRefObject<() => void> }) {
  const { camera, size, gl } = useThree();
  const colors = useMemo(
    () => ({
      fill: cssColor(surfaceVar, "#111"),
      line: cssColor("--foreground", "#eee"),
      accent: cssColor("--primary", "#5c9"),
    }),
    [surfaceVar],
  );
  const parts = useParts(project, colors.fill);
  const BASE = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(...project.base, "ZYX")), [project]);
  const { chapters } = project;
  const byName = useMemo(() => new Map(parts.map((p) => [p.name, p])), [parts]);

  const spin = useRef<THREE.Group>(null);
  const shift = useRef<THREE.Group>(null);
  const roll = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  // The idle motion turns the model about the middle of the whole assembly.
  const pivot = useMemo(() => {
    const box = new THREE.Box3();
    for (const p of parts) box.union(p.box);
    return box.getCenter(new THREE.Vector3());
  }, [parts]);
  const hovered = useRef<string | null>(null);
  const missed = missedRef;
  const state = useRef({
    userQ: new THREE.Quaternion(),
    vel: new THREE.Vector2(),
    dragging: false,
    resetting: true,
    roll: 0,
    opening: 0,
    center: new THREE.Vector3(),
    dist: 4000,
    first: true,
    moved: 0,
  });

  useEffect(() => onReady?.(), [onReady]);

  // Frame the focused parts (with their offsets) to fill the canvas.
  // Middle of the chapter's focused parts, which its automatic explode pushes away from.
  const middle = useMemo(() => {
    const box = new THREE.Box3();
    for (const p of parts) if (isFocused(project, chapter, p.name)) box.union(p.box);
    return box.isEmpty() ? pivot.clone() : box.getCenter(new THREE.Vector3());
  }, [parts, project, chapter, pivot]);

  const frame = useMemo(() => {
    const box = new THREE.Box3();
    const sel = selected ? parts.find((p) => p.name === selected) : undefined;
    const only = project.chapters[chapter].frame;
    for (const p of sel ? [sel] : parts) {
      if (!sel && !(only ? only.includes(p.name) : isFocused(project, chapter, p.name))) continue;
      const o = new THREE.Vector3(...offsetOf(project, chapter, p, middle));
      box.union(p.box.clone().translate(o));
    }
    // Don't fly so close to a tiny screw that it fills the screen.
    if (sel) box.expandByVector(new THREE.Vector3(1, 1, 1).multiplyScalar(Math.max(0, 22 - box.getSize(new THREE.Vector3()).length() / 2)));
    const center = box.getCenter(new THREE.Vector3());
    const ext = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
        .sub(center)
        .applyQuaternion(BASE);
      ext.set(Math.max(ext.x, Math.abs(v.x)), Math.max(ext.y, Math.abs(v.y)), Math.max(ext.z, Math.abs(v.z)));
    }
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const aspect = size.width / Math.max(size.height, 1);
    const pad = preview ? 1.08 : sel ? 1.9 : 1.22;
    const dist = Math.max(ext.y / t, ext.x / (t * aspect)) * pad + ext.z;
    return { center, dist };
  }, [parts, chapter, size.width, size.height, preview, selected, project, BASE, middle]);

  useEffect(() => {
    state.current.resetting = true;
  }, [chapter]);

  // Drag to spin, pinch or ctrl+wheel to zoom (full viewer only).
  const zoomBy = useRef(onZoomBy);
  zoomBy.current = onZoomBy;
  useEffect(() => {
    if (preview) return;
    const el = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const spread = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const down = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      state.current.moved = 0;
      if (pointers.size === 2) pinch = spread();
      state.current.dragging = true;
      state.current.resetting = false;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const last = pointers.get(e.pointerId);
      if (!last) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      state.current.moved += Math.abs(dx) + Math.abs(dy);
      if (pointers.size === 2) {
        const d = spread();
        if (pinch > 0 && d > 0) zoomBy.current?.(d / pinch);
        pinch = d;
        return;
      }
      const ry = e.pointerType === "touch" ? 0 : dy;
      state.current.vel.set(dx, ry);
      rotateBy(dx, ry);
    };
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      pinch = 0;
      if (pointers.size === 0) state.current.dragging = false;
    };
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return; // plain scrolling walks through the chapters
      e.preventDefault();
      zoomBy.current?.(Math.exp(-e.deltaY * 0.01));
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [gl, preview]);

  const qa = useMemo(() => new THREE.Quaternion(), []);
  const qb = useMemo(() => new THREE.Quaternion(), []);
  function rotateBy(dx: number, dy: number) {
    const s = state.current;
    qa.setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.008);
    qb.setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.008);
    s.userQ.premultiply(qb).premultiply(qa).normalize();
  }

  const tmp = useMemo(() => new THREE.Vector3(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  const tq = useMemo(() => new THREE.Quaternion(), []);
  const tv = useMemo(() => new THREE.Vector3(), []);
  const tw = useMemo(() => new THREE.Vector3(), []);
  const reduceMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = state.current;
    const k = s.first ? 1 : 1 - Math.exp(-dt * 5);
    const kFast = s.first ? 1 : 1 - Math.exp(-dt * 9);
    s.first = false;

    // Spin: inertia after a drag, then ease back when the chapter changes.
    if (!s.dragging && s.vel.lengthSq() > 0.01) {
      rotateBy(s.vel.x, s.vel.y);
      s.vel.multiplyScalar(Math.exp(-dt * 4));
    }
    if (s.resetting && !s.dragging) s.userQ.slerp(qa.identity(), k);
    spin.current?.quaternion.copy(s.userQ);

    // Idle motion on the overview: rockets roll about their long axis, everything else turns like a turntable.
    const idle = preview || chapter === 0;
    if (idle) s.roll += dt * (preview ? 0.45 : 0.25);
    else s.roll += (Math.round(s.roll / (Math.PI * 2)) * Math.PI * 2 - s.roll) * k;
    if (roll.current) {
      if (project.idle === "roll") roll.current.rotation.set(s.roll, 0, 0);
      else roll.current.rotation.set(0, s.roll, 0);
    }

    s.center.lerp(frame.center, k);
    s.dist += (frame.dist / zoom - s.dist) * k;
    shift.current?.position.copy(s.center).negate();
    camera.position.set(0, 0, s.dist);
    camera.lookAt(0, 0, 0);
    // A tight depth range keeps fills reliably in front of the outlines behind them.
    const cam = camera as THREE.PerspectiveCamera;
    cam.near = Math.max(5, s.dist * 0.1);
    cam.far = s.dist * 3 + 3000;
    cam.updateProjectionMatrix();

    // How far open the mechanism is (0 closed, 1 open): move out, hold, move back, hold.
    let opening = 0;
    const motion = project.motion;
    if (motion && !reduceMotion && (!motion.chapters || motion.chapters.includes(chapters[chapter].id))) {
      const t = (clock.elapsedTime / motion.period) % 1;
      const ease = (x: number) => x * x * (3 - 2 * x);
      const tr = motion.travel;
      if (t < tr) opening = ease(t / tr);
      else if (t < 0.5) opening = 1;
      else if (t < 0.5 + tr) opening = 1 - ease((t - 0.5) / tr);
    }
    // Ease into and out of chapters where the mechanism rests closed.
    if (motion?.chapters) opening = s.opening += (opening - s.opening) * kFast;

    const item = hoverItem != null ? chapters[chapter].items[hoverItem] : undefined;
    for (const p of parts) {
      const focus = isFocused(project, chapter, p.name) ? 1 : 0;
      const accent =
        (item?.parts.includes(p.name) || hovered.current === p.name || selected === p.name) && focus ? 1 : 0;
      p.focus += (focus - p.focus) * k;
      p.accent += (accent - p.accent) * kFast;
      tmp.set(...offsetOf(project, chapter, p, middle));
      p.shift.lerp(tmp, k);
      p.group.position.copy(p.shift);
      if (p.turn) {
        // Turn about the part's own pivot: rotate, then move the pivot back where it was.
        tq.setFromAxisAngle(p.turn.axis, p.turn.angle * opening);
        p.group.quaternion.copy(tq);
        p.group.position.add(tv.copy(p.turn.pivot).sub(tw.copy(p.turn.pivot).applyQuaternion(tq)));
      }

      p.fill.material.opacity = p.focus;
      p.fill.material.depthWrite = p.focus > 0.5;
      p.fill.visible = p.focus > 0.02;
      tmpColor.copy(colors.line).lerp(colors.accent, p.accent);
      p.lines.material.color.copy(tmpColor);
      p.lines.material.opacity = 0.13 + 0.82 * p.focus;
      const u = p.hull.material.uniforms;
      u.color.value.copy(tmpColor);
      u.opacity.value = 0.9 * p.focus;
      u.resolution.value.set(size.width, size.height);
      p.hull.visible = p.focus > 0.02;
    }

    // Numbered markers and the line joining them, projected onto the canvas.
    const ov = overlay?.current;
    if (ov && inner.current) {
      const pts: string[] = [];
      chapters[chapter].items.forEach((it, i) => {
        const el = ov.markers[i];
        if (!el) return;
        // Pin the marker to the item's first part (averaging pairs like the two
        // bulkheads would land it between them, on something else).
        const p = byName.get(it.parts[0]);
        if (!p) return;
        const anchor = new THREE.Vector3().copy(p.center).add(p.group.position);
        inner.current!.localToWorld(anchor).project(camera);
        const x = (anchor.x * 0.5 + 0.5) * size.width;
        const y = (-anchor.y * 0.5 + 0.5) * size.height;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      });
      ov.path?.setAttribute("points", pts.join(" "));
    }
  });

  const onOver = (e: ThreeEvent<PointerEvent>) => {
    const name = e.object.userData.part as string | undefined;
    if (!name) return;
    e.stopPropagation();
    if (hovered.current !== name) {
      hovered.current = name;
      onHoverPart?.(name);
    }
  };
  const onOut = () => {
    hovered.current = null;
    onHoverPart?.(null);
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    const name = e.object.userData.part as string | undefined;
    if (!name || state.current.moved > 6) return;
    e.stopPropagation();
    onSelect?.(name === selected ? null : name);
  };
  missed.current = () => {
    if (state.current.moved <= 6) onSelect?.(null);
  };

  return (
    <group ref={spin}>
      <group quaternion={BASE}>
        <group ref={shift}>
          <group
            ref={roll}
            position={pivot}
            onPointerMove={preview ? undefined : onOver}
            onPointerOut={preview ? undefined : onOut}
            onClick={preview ? undefined : onClick}
          >
            <group ref={inner} position={pivot.clone().negate()}>
              {parts.map((p) => (
                <primitive key={p.name} object={p.group} />
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function ModelScene(props: Props) {
  // Clicks on empty space arrive on the Canvas; the Model decides what they mean.
  const missed = useRef<() => void>(() => {});
  return (
    <Canvas
      onPointerMissed={() => missed.current()}
      frameloop={props.paused ? "never" : "always"}
      flat
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 10, far: 60000, position: [0, 0, 4000] }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: props.preview ? "auto" : "pan-y", cursor: props.preview ? "pointer" : "grab" }}
    >
      <Suspense fallback={null}>
        <Model key={props.project.slug} {...props} missedRef={missed} />
      </Suspense>
    </Canvas>
  );
}
