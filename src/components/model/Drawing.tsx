import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { models } from "@/projects";
import { objects, stops, type DrawnObject, type Stop } from "@/projects/drawing";
import { prefersStill, type Progress } from "@/components/Stage";
import { openingAt, paintPart, readInk, turnPart, useParts } from "./parts";

/* The home page's drawing. The camera stays put: the world is scaled and moved
   in front of it, so the same numbers stay precise from 2 km across to 13 cm. */

/** Name tags the drawing moves every frame, by project. */
export type Labels = Record<string, HTMLElement | null>;

/** A place for the camera. */
type Pose = {
  target: THREE.Vector3;
  /** Height of the picture in metres. */
  height: number;
  /** The same for a wide screen, so that what is drawn doesn't depend on the screen's shape. */
  depth: number;
  yaw: number;
  pitch: number;
};

type View = Pose & {
  /** The stop it is at or flying to, and how much of the flight is done. */
  goal: number;
  done: number;
};

const FOV = 26;
const DIST = 0.5 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const WIDE = 1024;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const between = (a: number, b: number, t: number) => a + (b - a) * t;

/** The part of the screen the subject is fitted to, clear of the text and the word. */
const windowOf = (width: number) =>
  width >= WIDE ? { x: 0.58, y: 0.39, w: 0.56, h: 0.6 } : { x: 0.5, y: 0.4, w: 0.88, h: 0.5 };

/** How much of an object is drawn when the picture is `height` metres tall. */
function presence([gone, full, fullTo, goneAfter]: DrawnObject["shown"], height: number) {
  const ramp = (from: number, to: number) =>
    to <= from ? 1 : smooth(clamp01(Math.log(height / from) / Math.log(to / from)));
  const near = gone === 0 ? 1 : ramp(gone, full);
  return near * (1 - (height <= fullTo ? 0 : ramp(fullTo, goneAfter)));
}

function ObjectLines({
  object,
  view,
  labels,
  onReady,
  onOpen,
}: {
  object: DrawnObject;
  view: MutableRefObject<View>;
  labels: RefObject<Labels>;
  onReady: () => void;
  onOpen: (slug: string) => void;
}) {
  const model = models[object.slug];
  const ink = useMemo(readInk, []);
  const parts = useParts(model, ink.fill);
  const ref = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const hover = useRef(false);
  const still = useMemo(prefersStill, []);

  // Stand the object on its spot, and find the box it fills (for its label and for clicks).
  const placed = useMemo(() => {
    const turn = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(...(object.turn ?? [0, 0, 0])),
    );
    const own = new THREE.Box3();
    for (const p of parts) own.union(p.box);
    const box = own
      .clone()
      .applyMatrix4(
        new THREE.Matrix4().compose(
          new THREE.Vector3(),
          turn,
          new THREE.Vector3().setScalar(object.unit),
        ),
      );
    const position = new THREE.Vector3(...object.at);
    if (object.grounded) {
      const middle = box.getCenter(new THREE.Vector3());
      // Rockets stand on their own axis, which fins can put off the middle of their box.
      const axis = object.turn?.[2] ? 0 : 1;
      position.sub(new THREE.Vector3(middle.x * axis, box.min.y, middle.z * axis));
    }
    box.translate(position);
    return { turn, position, box, own };
  }, [object, parts]);

  useEffect(() => onReady(), [onReady]);

  const anchor = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, rawDt) => {
    const group = ref.current;
    if (!group) return;
    const { goal, done, depth } = view.current;
    const stop = stops[goal].id;
    const k = 1 - Math.exp(-Math.min(rawDt, 0.05) * 6);
    const shown = presence(object.shown, depth);
    group.visible = shown > 0.01;

    const label = labels.current[object.slug];
    if (label) {
      // Names come in once the camera has nearly landed, and go as soon as it leaves.
      const on = group.visible && done > 0.8 && !!object.label?.stops.includes(stop);
      label.style.visibility = on ? "visible" : "hidden";
      label.style.opacity = on ? "1" : "0";
      if (on && group.parent) {
        const { box } = placed;
        anchor.set((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2);
        group.parent.localToWorld(anchor).project(camera);
        const edge = label.offsetWidth / 2 + 8;
        const x = Math.max(edge, Math.min(size.width - edge, (anchor.x * 0.5 + 0.5) * size.width));
        const y = (-anchor.y * 0.5 + 0.5) * size.height;
        label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -130%)`;
      }
    }
    if (!group.visible) return;

    const green = object.green?.[stop];
    const ghost = object.ghostAt?.includes(stop);
    const opening =
      model.motion && !still && stop === "airbrake"
        ? openingAt(model.motion, clock.elapsedTime)
        : 0;
    const replacedBy = object.replaced && objects.find((o) => o.slug === object.replaced?.by);

    for (const p of parts) {
      const isGreen = green === "*" || !!green?.includes(p.name);
      p.accent += ((isGreen || hover.current ? 1 : 0) - p.accent) * k;
      p.focus += ((ghost && !isGreen ? 0 : 1) - p.focus) * k;
      let here = shown;
      if (replacedBy && p.name === object.replaced?.part)
        here *= 1 - presence(replacedBy.shown, depth);

      p.group.position.set(0, 0, 0);
      turnPart(p, opening);

      paintPart(p, ink, here, size.width, size.height);
    }
  });

  const own = placed.own;
  const clickable = !!object.label;
  return (
    <group ref={ref} position={placed.position} quaternion={placed.turn} scale={object.unit}>
      {parts.map((p) => (
        <primitive key={p.name} object={p.group} dispose={null} />
      ))}
      {clickable && (
        <mesh
          position={own.getCenter(new THREE.Vector3())}
          scale={own.getSize(new THREE.Vector3())}
          onPointerOver={(e) => {
            if (!object.label?.stops.includes(stops[view.current.goal].id)) return;
            e.stopPropagation();
            hover.current = true;
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            hover.current = false;
            document.body.style.cursor = "";
          }}
          onClick={(e) => {
            if (e.delta > 6) return;
            if (!object.label?.stops.includes(stops[view.current.goal].id)) return;
            e.stopPropagation();
            document.body.style.cursor = "";
            onOpen(object.slug);
          }}
        >
          <boxGeometry />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
      )}
    </group>
  );
}

type Props = {
  /** The stop to be at. */
  goal: number;
  progress: Progress;
  /** Nothing to see: something covers the drawing. */
  asleep: boolean;
  labels: RefObject<Labels>;
  onOpen: (slug: string) => void;
};

function World({ goal, progress, labels, onOpen }: Props) {
  const { camera, size, gl } = useThree();
  const view = useRef<View>({
    target: new THREE.Vector3(...stops[goal].target),
    height: stops[goal].fit[1],
    depth: stops[goal].fit[1],
    yaw: stops[goal].yaw,
    pitch: stops[goal].pitch,
    goal,
    done: 1,
  });
  /** Where the current flight left from. */
  const from = useRef<Pose>(view.current);
  /** Turned by hand, and by scrolling through the beat. */
  const spin = useRef(0);
  const turned = useRef(0.5);
  const tilt = useRef<THREE.Group>(null);
  const scale = useRef<THREE.Group>(null);
  const shift = useRef<THREE.Group>(null);
  const still = useMemo(prefersStill, []);

  // One object at a time, so the town is on screen before the small parts load.
  const [count, setCount] = useState(1);
  const ready = useMemo(() => objects.map((_, i) => () => setCount((c) => Math.max(c, i + 2))), []);

  // Drag sideways to turn the drawing.
  useEffect(() => {
    const el = gl.domElement;
    let last: number | null = null;
    const down = (e: PointerEvent) => {
      last = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (last === null) return;
      spin.current += (e.clientX - last) * 0.006;
      last = e.clientX;
    };
    const up = () => {
      last = null;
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

  // Runs before the objects' own frames, which read the view it sets.
  useFrame(({ clock }, rawDt) => {
    const v = view.current;
    const dt = Math.min(rawDt, 0.05);
    const win = windowOf(size.width);
    const aspect = size.width / Math.max(size.height, 1);
    const heightOf = (s: Stop) => Math.max(s.fit[1] / win.h, s.fit[0] / (win.w * aspect));

    // Fly straight to a new stop from wherever the camera is, however far the page jumped.
    if (v.goal !== goal) {
      from.current = { ...v, target: v.target.clone() };
      const turn = v.yaw - stops[goal].yaw;
      from.current.yaw = stops[goal].yaw + turn - Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
      v.goal = goal;
      v.done = still ? 1 : 0;
      spin.current = 0;
      turned.current = progress.current;
    }
    const a = from.current;
    const b = stops[goal];
    const [ha, hb] = [a.height, heightOf(b)];
    const zoom = Math.abs(Math.log(hb / ha));
    v.done = Math.min(1, v.done + dt / Math.min(1.5, 0.8 + 0.12 * zoom));
    const t = v.done < 0.5 ? 4 * v.done ** 3 : 1 - (2 - 2 * v.done) ** 3 / 2;

    v.height = Math.exp(between(Math.log(ha), Math.log(hb), t));
    v.depth = Math.exp(between(Math.log(a.depth), Math.log(b.fit[1] / 0.8), t));
    // Zoom about a fixed point of the picture: travel in step with the change in
    // size, so the next thing stays in view instead of flying past.
    const u = zoom < 0.2 ? t : (v.height - ha) / (hb - ha);
    const end = new THREE.Vector3(...b.target);
    v.target.copy(a.target).lerp(end, u);
    // If that point is outside the picture, step back on the way so both ends fit.
    const outside = a.target.distanceTo(end) / Math.max(Math.abs(ha - hb), 0.2 * Math.max(ha, hb));
    v.height *= Math.exp(Math.max(0, Math.log(outside / 0.6)) * 4 * t * (1 - t));

    turned.current += (progress.current - turned.current) * (1 - Math.exp(-dt * 8));
    const sway = still ? 0 : Math.sin(clock.elapsedTime * 0.2) * 0.05;
    const drift = (turned.current - 0.5) * (still ? 0 : (b.turn ?? 0.3));
    v.yaw = between(a.yaw, b.yaw + drift + sway + spin.current, t);
    v.pitch = between(a.pitch, b.pitch, t);
    tilt.current?.rotation.set(v.pitch, v.yaw, 0);
    scale.current?.scale.setScalar(1 / v.height);
    shift.current?.position.copy(v.target).negate();

    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(0, 0, DIST);
    cam.near = DIST * 0.15;
    cam.far = DIST * 12;
    cam.setViewOffset(
      size.width,
      size.height,
      (0.5 - win.x) * size.width,
      (0.5 - win.y) * size.height,
      size.width,
      size.height,
    );
    cam.updateMatrixWorld();
    tilt.current?.updateMatrixWorld(true);
  }, -1);

  // A negative priority keeps R3F rendering by itself after every frame callback.
  return (
    <group ref={tilt}>
      <group ref={scale}>
        <group ref={shift}>
          {objects.slice(0, count).map((o, i) => (
            <Suspense key={o.slug} fallback={null}>
              <ObjectLines
                object={o}
                view={view}
                labels={labels}
                onReady={ready[i]}
                onOpen={onOpen}
              />
            </Suspense>
          ))}
        </group>
      </group>
    </group>
  );
}

export default function Drawing(props: Props) {
  return (
    <Canvas
      frameloop={props.asleep ? "never" : "always"}
      flat
      dpr={[1, 2]}
      camera={{ fov: FOV, position: [0, 0, DIST] }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: "pan-y", cursor: "grab" }}
    >
      <World {...props} />
    </Canvas>
  );
}
