import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { chapters, MODEL_URL, MOTOR, MOTOR_PART, type Vec3 } from "./rocket-data";
import { ALL_SCREWS, ALL_SHAPES, BAY_MIRROR_Z, MIRRORED, type ScrewSpec, type ShapeSpec } from "./hardware";

/* Line-drawing renderer for the rocket: every part gets a flat fill in the page
   colour (so it hides what is behind it), a screen-space outline for its
   silhouette, and its hard CAD edges. Dimmed parts keep only faint edges. */

export type Overlay = {
  markers: (HTMLElement | null)[];
  path: SVGPolylineElement | null;
};

type Props = {
  chapter: number;
  /** Highlight the parts of this list item (index into the chapter's items). */
  hoverItem?: number | null;
  onHoverPart?: (name: string | null) => void;
  onReady?: () => void;
  overlay?: MutableRefObject<Overlay>;
  /** Small autoplaying version for the home page. */
  preview?: boolean;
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
};

const BASE = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.42, 0.42, 0.13, "ZYX"));
const FOV = 26;
// Fusion/STEP frame (z = rocket axis) to the viewer frame (x = rocket axis, nose +x).
const TO_VIEW = new THREE.Matrix4().set(0, 0, 1, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1);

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

function motorGeometry() {
  // A simple lathe of a 38 mm DMS motor: nozzle at the aft end, a plain case
  // with two shallow grooves, and the forward closure.
  const r = MOTOR.diameter / 2;
  const L = MOTOR.length;
  const g2 = r - 0.8;
  const profile = [
    [0, -6],
    [5, -6],
    [9, -16],
    [12.5, -16],
    [14, -4],
    [r - 2, -4],
    [r, 0],
    [r, 60],
    [g2, 61],
    [g2, 64],
    [r, 65],
    [r, L - 60],
    [g2, L - 59],
    [g2, L - 56],
    [r, L - 55],
    [r, L],
    [r - 3, L],
    [r - 3, L + 4],
    [7, L + 4],
    [7, L + 9],
    [0, L + 9],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(profile, 48);
  g.rotateZ(-Math.PI / 2);
  g.translate(MOTOR.aftX, 0, 0);
  return g;
}

const Y_UP = new THREE.Vector3(0, 1, 0);

function screwGeometry(sc: ScrewSpec) {
  const r = sc.d / 2;
  const hr = sc.head / 2;
  const h = sc.headH;
  const profile = [
    [0, -h],
    [hr * 0.75, -h],
    [hr, -h * 0.45],
    [hr, 0],
    [r, 0],
    [r, sc.len - 0.6],
    [r * 0.7, sc.len],
    [0, sc.len],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(profile, 18);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y_UP, new THREE.Vector3(...sc.dir).normalize()));
  g.translate(...sc.at);
  return g;
}

function shapeGeometry(sh: ShapeSpec) {
  if (sh.kind === "box") {
    const g = new THREE.BoxGeometry(...sh.size);
    g.translate(...sh.center);
    return g;
  }
  if (sh.kind === "cyl") {
    const a = new THREE.Vector3(...sh.from);
    const b = new THREE.Vector3(...sh.to);
    const g = new THREE.CylinderGeometry(sh.r, sh.r, a.distanceTo(b), 40);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y_UP, b.clone().sub(a).normalize()));
    g.translate(...a.add(b).multiplyScalar(0.5).toArray());
    return g;
  }
  const profile = [
    [sh.rIn, sh.z0],
    [sh.rOut, sh.z0],
    [sh.rOut, sh.z1],
    [sh.rIn, sh.z1],
    [sh.rIn, sh.z0],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(profile, 72);
  g.rotateX(Math.PI / 2);
  return g;
}

/** Built geometries arrive with split vertices; merge them so outlines and normals are smooth. */
function cadFrame(g: THREE.BufferGeometry) {
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  const merged = mergeVertices(g, 1e-3);
  merged.applyMatrix4(TO_VIEW);
  return merged;
}

function mirrored(src: THREE.BufferGeometry) {
  // Mirror across the bay (viewer x = CAD z), then flip the winding so faces still point out.
  const g = src.clone();
  g.applyMatrix4(new THREE.Matrix4().makeTranslation(BAY_MIRROR_Z, 0, 0).multiply(new THREE.Matrix4().makeScale(-1, 1, 1)));
  const idx = g.index!;
  for (let i = 0; i < idx.count; i += 3) {
    const b = idx.getX(i + 1);
    idx.setX(i + 1, idx.getX(i + 2));
    idx.setX(i + 2, b);
  }
  return g;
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
  return { name, center: box.getCenter(new THREE.Vector3()), box, group, fill, hull, lines, focus: 1, accent: 0 };
}

function useParts(fillColor: THREE.Color) {
  const gltf = useGLTF(MODEL_URL);
  return useMemo(() => {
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
    parts.push(makePart(MOTOR_PART, motorGeometry(), fillColor));
    const cad = new Map(parts.map((p) => [p.name, p.fill.geometry]));
    for (const m of MIRRORED) {
      const src = cad.get(m.from);
      if (src) parts.push(makePart(m.name, mirrored(src), fillColor));
    }
    for (const sh of ALL_SHAPES) parts.push(makePart(sh.name, cadFrame(shapeGeometry(sh)), fillColor));
    for (const sc of ALL_SCREWS) parts.push(makePart(sc.name, cadFrame(screwGeometry(sc)), fillColor));
    return parts;
  }, [gltf, fillColor]);
}

const isFocused = (chapterIndex: number, name: string) => {
  const f = chapters[chapterIndex].focus;
  return f === "*" || f.includes(name);
};
const offsetOf = (chapterIndex: number, name: string): Vec3 => chapters[chapterIndex].offsets[name] ?? [0, 0, 0];

function Rocket({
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
  const parts = useParts(colors.fill);
  const byName = useMemo(() => new Map(parts.map((p) => [p.name, p])), [parts]);

  const spin = useRef<THREE.Group>(null);
  const shift = useRef<THREE.Group>(null);
  const roll = useRef<THREE.Group>(null);
  const hovered = useRef<string | null>(null);
  const missed = missedRef;
  const state = useRef({
    userQ: new THREE.Quaternion(),
    vel: new THREE.Vector2(),
    dragging: false,
    resetting: true,
    roll: 0,
    center: new THREE.Vector3(),
    dist: 4000,
    first: true,
    moved: 0,
  });

  useEffect(() => onReady?.(), [onReady]);

  // Frame the focused parts (with their offsets) to fill the canvas.
  const frame = useMemo(() => {
    const box = new THREE.Box3();
    const sel = selected ? parts.find((p) => p.name === selected) : undefined;
    for (const p of sel ? [sel] : parts) {
      if (!sel && !isFocused(chapter, p.name)) continue;
      const o = new THREE.Vector3(...offsetOf(chapter, p.name));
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
  }, [parts, chapter, size.width, size.height, preview, selected]);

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

  useFrame((_, rawDt) => {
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

    // Idle roll around the rocket's long axis on the overview.
    const idle = preview || chapter === 0;
    if (idle) s.roll += dt * (preview ? 0.45 : 0.25);
    else s.roll += (Math.round(s.roll / (Math.PI * 2)) * Math.PI * 2 - s.roll) * k;
    if (roll.current) roll.current.rotation.x = s.roll;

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

    const item = hoverItem != null ? chapters[chapter].items[hoverItem] : undefined;
    for (const p of parts) {
      const focus = isFocused(chapter, p.name) ? 1 : 0;
      const accent =
        (item?.parts.includes(p.name) || hovered.current === p.name || selected === p.name) && focus ? 1 : 0;
      p.focus += (focus - p.focus) * k;
      p.accent += (accent - p.accent) * kFast;
      tmp.set(...offsetOf(chapter, p.name));
      p.group.position.lerp(tmp, k);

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
    if (ov && roll.current) {
      const pts: string[] = [];
      chapters[chapter].items.forEach((it, i) => {
        const el = ov.markers[i];
        if (!el) return;
        // Pin the marker to the item's first part (averaging pairs like the two
        // bulkheads would land it between them, on something else).
        const p = byName.get(it.parts[0]);
        if (!p) return;
        const anchor = new THREE.Vector3().copy(p.center).add(p.group.position);
        roll.current!.localToWorld(anchor).project(camera);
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
            onPointerMove={preview ? undefined : onOver}
            onPointerOut={preview ? undefined : onOut}
            onClick={preview ? undefined : onClick}
          >
            {parts.map((p) => (
              <primitive key={p.name} object={p.group} />
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

export default function RocketScene(props: Props) {
  // Clicks on empty space arrive on the Canvas; the Rocket decides what they mean.
  const missed = useRef<() => void>(() => {});
  return (
    <Canvas
      onPointerMissed={() => missed.current()}
      flat
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 10, far: 60000, position: [0, 0, 4000] }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: props.preview ? "auto" : "pan-y", cursor: props.preview ? "pointer" : "grab" }}
    >
      <Suspense fallback={null}>
        <Rocket {...props} missedRef={missed} />
      </Suspense>
    </Canvas>
  );
}

useGLTF.preload(MODEL_URL);
