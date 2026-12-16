import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { cssColor, openingAt, turnPart, useParts } from "./parts";
import type { Project, Vec3 } from "./types";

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
  /** Zoom on top of the chapter's framing (1 = fit). */
  zoom?: number;
  /** Part the camera flies to and centres on. */
  selected?: string | null;
  onSelect?: (name: string | null) => void;
  /** Pinch or ctrl+wheel: multiply the zoom by this factor. */
  onZoomBy?: (factor: number) => void;
};

const FOV = 26;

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
  zoom = 1,
  selected = null,
  onSelect,
  onZoomBy,
  missedRef,
}: Props & { missedRef: MutableRefObject<() => void> }) {
  const { camera, size, gl } = useThree();
  const colors = useMemo(
    () => ({
      fill: cssColor("--background", "#111"),
      line: cssColor("--foreground", "#eee"),
      accent: cssColor("--primary", "#5c9"),
    }),
    [],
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
    const pad = sel ? 1.9 : 1.22;
    const dist = Math.max(ext.y / t, ext.x / (t * aspect)) * pad + ext.z;
    return { center, dist };
  }, [parts, chapter, size.width, size.height, selected, project, BASE, middle]);

  useEffect(() => {
    state.current.resetting = true;
  }, [chapter]);

  // Drag to spin, pinch or ctrl+wheel to zoom .
  const zoomBy = useRef(onZoomBy);
  zoomBy.current = onZoomBy;
  useEffect(() => {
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
  }, [gl]);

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
    const idle = chapter === 0;
    if (idle) s.roll += dt * 0.25;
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

    let opening = 0;
    const motion = project.motion;
    if (motion && !reduceMotion && (!motion.chapters || motion.chapters.includes(chapters[chapter].id))) {
      opening = openingAt(motion, clock.elapsedTime);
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
      turnPart(p, opening);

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
            onPointerMove={onOver}
            onPointerOut={onOut}
            onClick={onClick}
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
      flat
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 10, far: 60000, position: [0, 0, 4000] }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: "pan-y", cursor: "grab" }}
    >
      <Suspense fallback={null}>
        <Model key={props.project.slug} {...props} missedRef={missed} />
      </Suspense>
    </Canvas>
  );
}
