import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { prefersStill, type Progress } from "@/components/Stage";
import { openingAt, paintPart, readInk, turnPart, useParts } from "./parts";
import { partLabel, type Project, type Scene } from "./types";

/* One project's model. Each scene has a place for every part; a new scene moves
   them there from wherever they are. Pointing at a part names it. */

type Props = {
  project: Project;
  /** The scene to show. */
  goal: number;
  progress: Progress;
  /** Nothing to see: a photo covers it. */
  asleep: boolean;
  /** Name tag that follows the pointer. */
  tag: RefObject<HTMLElement | null>;
  onReady: () => void;
};

const FOV = 26;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The part of the screen the model is fitted to, clear of the text and the word. */
const windowOf = (width: number) =>
  width >= 1024 ? { x: 0.55, y: 0.39, w: 0.8, h: 0.54 } : { x: 0.5, y: 0.4, w: 0.92, h: 0.5 };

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

function Model({ project, goal, progress, tag, onReady }: Props) {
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
    /** The scene it is in or moving to, how far along, and where it left from. */
    goal: -1,
    done: 1,
    from: { places: [] as THREE.Vector3[], center: new THREE.Vector3(), distance: 0 },
    drift: 0.5,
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

  /** Name a part beside the pointer, or nothing. */
  const name = (part: string | null, e?: ThreeEvent<MouseEvent>) => {
    state.current.hovered = part;
    const el = tag.current;
    if (!el) return;
    el.style.opacity = part ? "1" : "0";
    if (part && e) {
      el.textContent = partLabel(project, part);
      const x = Math.min(e.nativeEvent.clientX + 14, window.innerWidth - el.offsetWidth - 12);
      el.style.transform = `translate(${x}px, ${e.nativeEvent.clientY + 16}px)`;
    }
  };
  /** The part under the pointer, unless it is one of the faint ones. */
  const partAt = (e: ThreeEvent<MouseEvent>) => {
    const part = e.object.userData.part as string | undefined;
    return part && inFocus(scenes[goal].scene, part) ? part : undefined;
  };

  const rest = useMemo(() => new THREE.Quaternion(), []);
  const want = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = state.current;
    const first = s.goal < 0;
    const k = first || still ? 1 : 1 - Math.exp(-dt * 8);
    const { scene, places, center, distance } = scenes[goal];

    if (s.goal !== goal) {
      s.from = {
        places: parts.map((p) => p.shift.clone()),
        center: s.center.clone(),
        distance: s.distance,
      };
      s.goal = goal;
      s.done = first || still ? 1 : 0;
      name(null);
    }
    s.done = Math.min(1, s.done + dt / 0.9);
    const t = s.done < 0.5 ? 4 * s.done ** 3 : 1 - (2 - 2 * s.done) ** 3 / 2;

    // A spin coasts, then is undone on the way to the next scene.
    if (!s.dragging && s.speed.lengthSq() > 0.01) {
      rest.setFromAxisAngle(want.set(0, 1, 0), s.speed.x * 0.008);
      s.turned.premultiply(rest);
      rest.setFromAxisAngle(want.set(1, 0, 0), s.speed.y * 0.008);
      s.turned.premultiply(rest).normalize();
      s.speed.multiplyScalar(Math.exp(-dt * 4));
    }
    if (!s.dragging && s.done < 1) s.turned.slerp(rest.identity(), k);
    s.drift += (progress.current - s.drift) * k;
    rest.setFromAxisAngle(want.set(0, 1, 0), still ? 0 : (s.drift - 0.5) * 0.35);
    spin.current?.quaternion.copy(s.turned).multiply(rest);

    // At rest in the first scene it turns; after that it settles to the nearest whole turn.
    if (!still && goal === 0) s.idle += dt * 0.25;
    else s.idle += (Math.round(s.idle / (Math.PI * 2)) * Math.PI * 2 - s.idle) * k;
    if (project.idle === "roll") idle.current?.rotation.set(s.idle, 0, 0);
    else idle.current?.rotation.set(0, s.idle, 0);

    s.center.copy(s.from.center).lerp(center, t);
    s.distance = s.done < 1 ? s.from.distance * (distance / s.from.distance) ** t : distance;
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
      (0.5 - win.x) * size.width,
      (0.5 - win.y) * size.height,
      size.width,
      size.height,
    );

    const motion = project.motion;
    const runs = motion && !still && (!motion.scenes || motion.scenes.includes(goal));
    const opening = runs ? openingAt(motion, clock.elapsedTime) : 0;

    parts.forEach((p, n) => {
      // While a part is pointed at, it is the green one.
      const accent = s.hovered ? s.hovered === p.name : scene.green?.includes(p.name);
      p.accent += ((accent ? 1 : 0) - p.accent) * k;
      p.focus += ((inFocus(scene, p.name) ? 1 : 0) - p.focus) * k;
      if (s.done < 1) p.shift.copy(s.from.places[n]).lerp(places[n], t);
      else p.shift.copy(places[n]);
      p.group.position.copy(p.shift);
      turnPart(p, opening);
      paintPart(p, ink, 1, size.width, size.height);
    });
  });

  return (
    <group ref={spin}>
      <group quaternion={base}>
        <group ref={shift}>
          <group
            ref={idle}
            position={pivot}
            onPointerMove={(e) => {
              const part = partAt(e);
              if (!part || e.nativeEvent.pointerType === "touch" || state.current.dragging) return;
              e.stopPropagation();
              name(part, e);
            }}
            onPointerOut={() => name(null)}
            onClick={(e) => {
              // There is no pointing on a touch screen, so a tap names the part.
              const part = partAt(e);
              if (!part || state.current.moved > 6) return;
              e.stopPropagation();
              name(part, e);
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
      frameloop={props.asleep ? "never" : "always"}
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
