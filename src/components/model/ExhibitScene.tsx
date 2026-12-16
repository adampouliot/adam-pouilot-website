import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { prefersStill, type Story } from "@/components/Story";
import { openingAt, paintPart, readInk, turnPart, useParts } from "./parts";
import { partLabel, type Project, type Scene } from "./types";

/* One project's model, taken apart by the page's scroll. Between two scenes
   every part is part of the way from its place in one to its place in the next. */

type Props = {
  project: Project;
  story: RefObject<Story>;
  /** Name tag that follows the pointer. */
  tag: RefObject<HTMLElement | null>;
  /** Part the camera has gone to. */
  selected: string | null;
  onSelect: (name: string | null) => void;
  onReady: () => void;
};

const FOV = 26;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The part of the screen the model is fitted to, clear of the text and the word. */
const windowOf = (width: number) =>
  width >= 1024 ? { y: 0.52, w: 0.9, h: 0.6 } : { y: 0.44, w: 0.92, h: 0.34 };

type Placed = {
  name: string;
  box: THREE.Box3;
  center: THREE.Vector3;
};

const inFocus = (scene: Scene, name: string) => !scene.focus || scene.focus.includes(name);

/** Where every part goes in a scene. */
function layOut(scene: Scene, parts: Placed[]) {
  const box = new THREE.Box3();
  for (const p of parts) if (inFocus(scene, p.name)) box.union(p.box);
  const middle = box.getCenter(new THREE.Vector3());
  return parts.map((p) => {
    const at = new THREE.Vector3();
    const set = scene.offsets?.[p.name];
    if (set) at.set(...set);
    else if (scene.explode && inFocus(scene, p.name))
      at.copy(p.center)
        .sub(middle)
        .multiply(new THREE.Vector3(...scene.explode));
    if (scene.lift?.includes(p.name)) at.add(new THREE.Vector3(...(scene.liftBy ?? [0, 0, 0])));
    return at;
  });
}

function Model({ project, story, tag, selected, onSelect, onReady }: Props) {
  const { camera, size, gl } = useThree();
  const ink = useMemo(readInk, []);
  const parts = useParts(project, ink.fill);
  const still = useMemo(prefersStill, []);
  const base = useMemo(
    () => new THREE.Quaternion().setFromEuler(new THREE.Euler(...project.base, "ZYX")),
    [project],
  );

  const spin = useRef<THREE.Group>(null);
  const shift = useRef<THREE.Group>(null);
  const idle = useRef<THREE.Group>(null);
  const state = useRef({
    turned: new THREE.Quaternion(),
    speed: new THREE.Vector2(),
    dragging: false,
    moved: 0,
    idle: 0,
    center: new THREE.Vector3(),
    distance: 0,
    selectedAt: 0,
    hovered: null as string | null,
  });

  useEffect(() => onReady(), [onReady]);

  // The idle motion turns the model about the middle of the whole assembly.
  const pivot = useMemo(() => {
    const box = new THREE.Box3();
    for (const p of parts) box.union(p.box);
    return box.getCenter(new THREE.Vector3());
  }, [parts]);

  /** Centre and distance that fit a box, as it lies at rest, to the window. */
  const fit = useMemo(() => {
    const win = windowOf(size.width);
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const aspect = size.width / Math.max(size.height, 1);
    return (box: THREE.Box3) => {
      const center = box.getCenter(new THREE.Vector3());
      const reach = new THREE.Vector3();
      const v = new THREE.Vector3();
      for (let i = 0; i < 8; i++) {
        v.set(
          i & 1 ? box.max.x : box.min.x,
          i & 2 ? box.max.y : box.min.y,
          i & 4 ? box.max.z : box.min.z,
        )
          .sub(center)
          .applyQuaternion(base);
        reach.max(v.set(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)));
      }
      const distance =
        Math.max(reach.y / (half * win.h), reach.x / (half * aspect * win.w)) + reach.z;
      return { center, distance };
    };
  }, [size.width, size.height, base]);

  const scenes = useMemo(
    () =>
      project.scenes.map((scene) => {
        const places = layOut(scene, parts);
        const box = new THREE.Box3();
        parts.forEach((p, i) => {
          if (scene.frame ? scene.frame.includes(p.name) : inFocus(scene, p.name))
            box.union(p.box.clone().translate(places[i]));
        });
        return { scene, places, ...fit(box) };
      }),
    [project, parts, fit],
  );

  useEffect(() => {
    state.current.selectedAt = story.current.at;
  }, [selected, story]);

  // Drag to spin. Up and down only with a mouse: on touch that is scrolling.
  useEffect(() => {
    const el = gl.domElement;
    const s = state.current;
    let last: { x: number; y: number } | null = null;
    const qx = new THREE.Quaternion();
    const qy = new THREE.Quaternion();
    const turn = (dx: number, dy: number) => {
      qy.setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.008);
      qx.setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.008);
      s.turned.premultiply(qx).premultiply(qy).normalize();
    };
    const down = (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
      s.moved = 0;
      s.dragging = true;
    };
    const move = (e: PointerEvent) => {
      if (!last) return;
      const dx = e.clientX - last.x;
      const dy = e.pointerType === "touch" ? 0 : e.clientY - last.y;
      last = { x: e.clientX, y: e.clientY };
      s.moved += Math.abs(dx) + Math.abs(dy);
      s.speed.set(dx, dy);
      turn(dx, dy);
    };
    const up = () => {
      last = null;
      s.dragging = false;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  const rest = useMemo(() => new THREE.Quaternion(), []);
  const want = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = state.current;
    const at = Math.min(story.current.at, scenes.length - 1);
    const first = s.distance === 0;
    const k = first || still ? 1 : 1 - Math.exp(-dt * 6);

    const i = Math.min(Math.floor(at), Math.max(0, scenes.length - 2));
    const a = scenes[i];
    const b = scenes[Math.min(i + 1, scenes.length - 1)];
    const t = at - i;

    // Scrolling on lets go of a part.
    if (selected && Math.abs(at - s.selectedAt) > 0.08) onSelect(null);

    // A spin coasts, then eases out on the way to the next scene.
    if (!s.dragging && s.speed.lengthSq() > 0.01) {
      rest.setFromAxisAngle(want.set(0, 1, 0), s.speed.x * 0.008);
      s.turned.premultiply(rest);
      rest.setFromAxisAngle(want.set(1, 0, 0), s.speed.y * 0.008);
      s.turned.premultiply(rest).normalize();
      s.speed.multiplyScalar(Math.exp(-dt * 4));
    }
    const between = Math.min(t, 1 - t) * 2;
    if (!s.dragging && between > 0)
      s.turned.slerp(rest.identity(), 1 - Math.exp(-dt * 10 * between));
    spin.current?.quaternion.copy(s.turned);

    // At rest in the first scene it turns; after that it settles to the nearest whole turn.
    if (!still && !selected && at < 0.05) s.idle += dt * 0.25;
    else s.idle += (Math.round(s.idle / (Math.PI * 2)) * Math.PI * 2 - s.idle) * k;
    if (project.idle === "roll") idle.current?.rotation.set(s.idle, 0, 0);
    else idle.current?.rotation.set(0, s.idle, 0);

    const part = selected ? parts.find((p) => p.name === selected) : undefined;
    let distance = Math.exp(mix(Math.log(a.distance), Math.log(b.distance), t));
    want.copy(a.center).lerp(b.center, t);
    if (part) {
      const box = part.box.clone().translate(part.shift);
      // Don't fly so close to a tiny screw that it fills the screen.
      const reach = box.getSize(new THREE.Vector3()).length() / 2;
      box.expandByScalar(Math.max(reach * 0.25, 18 - reach));
      const f = fit(box);
      want.copy(f.center);
      distance = f.distance;
    }
    s.center.lerp(want, k);
    s.distance = first ? distance : s.distance + (distance - s.distance) * k;
    shift.current?.position.copy(s.center).negate();

    const win = windowOf(size.width);
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(0, 0, s.distance);
    // A tight depth range keeps fills reliably in front of the outlines behind them.
    cam.near = Math.max(s.distance * 0.1, 1);
    cam.far = s.distance * 3 + 3000;
    cam.setViewOffset(
      size.width,
      size.height,
      0,
      (0.5 - win.y) * size.height,
      size.width,
      size.height,
    );

    const motion = project.motion;
    const runs = motion && !still && (!motion.scenes || motion.scenes.includes(Math.round(at)));
    const opening = runs ? openingAt(motion, clock.elapsedTime) : 0;

    parts.forEach((p, n) => {
      const green = (x: Scene) => (x.green?.includes(p.name) ? 1 : 0);
      const bright = (x: Scene) => (inFocus(x, p.name) ? 1 : 0);
      let accent = mix(green(a.scene), green(b.scene), t);
      let focus = mix(bright(a.scene), bright(b.scene), t);
      if (selected) accent = focus = selected === p.name ? 1 : 0;
      else if (s.hovered) accent = s.hovered === p.name ? 1 : 0;
      p.accent += (accent - p.accent) * k;
      p.focus += (focus - p.focus) * k;
      p.shift.copy(a.places[n]).lerp(b.places[n], t);
      p.group.position.copy(p.shift);
      turnPart(p, opening);
      paintPart(p, ink, 1, size.width, size.height);
    });
  });

  const showTag = (name: string | null, e?: ThreeEvent<PointerEvent>) => {
    state.current.hovered = name;
    gl.domElement.style.cursor = name ? "pointer" : "grab";
    const el = tag.current;
    if (!el) return;
    el.style.opacity = name && !selected ? "1" : "0";
    if (name && e) {
      el.textContent = partLabel(project, name);
      el.style.transform = `translate(${e.nativeEvent.clientX + 14}px, ${e.nativeEvent.clientY + 16}px)`;
    }
  };

  return (
    <group ref={spin}>
      <group quaternion={base}>
        <group ref={shift}>
          <group
            ref={idle}
            position={pivot}
            onPointerMove={(e) => {
              const name = e.object.userData.part as string | undefined;
              if (!name || e.nativeEvent.pointerType === "touch" || state.current.dragging) return;
              e.stopPropagation();
              showTag(name, e);
            }}
            onPointerOut={() => showTag(null)}
            onClick={(e) => {
              const name = e.object.userData.part as string | undefined;
              if (!name || state.current.moved > 6) return;
              e.stopPropagation();
              showTag(null);
              onSelect(name === selected ? null : name);
            }}
          >
            <group position={pivot.clone().negate()}>
              {parts.map((p) => (
                <primitive key={p.name} object={p.group} dispose={null} />
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function ExhibitScene(props: Props) {
  return (
    <Canvas
      onPointerMissed={() => props.onSelect(null)}
      flat
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 10, far: 60000, position: [0, 0, 4000] }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: "pan-y", cursor: "grab" }}
    >
      <Suspense fallback={null}>
        <Model key={props.project.slug} {...props} />
      </Suspense>
    </Canvas>
  );
}
