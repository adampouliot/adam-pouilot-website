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
import { projects } from "@/projects";
import { objects, stops, type DrawnObject } from "@/projects/drawing";
import type { Story } from "@/components/Story";
import { openingAt, paintPart, readInk, turnPart, useParts } from "./parts";

/* The home page's drawing. The camera stays put: the world is scaled and moved
   in front of it, so the same numbers stay precise from 2 km across to 13 cm. */

/** Name tags the drawing moves every frame, by project. */
export type Labels = Record<string, HTMLElement | null>;

type View = {
  /** Position along the stops, from the page's story. */
  at: number;
  /** Height of the picture in metres. */
  height: number;
  /** The same for a wide screen, so that what is drawn doesn't depend on the screen's shape. */
  depth: number;
  spin: number;
};

const FOV = 26;
const DIST = 0.5 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const WIDE = 1024;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
const between = (a: number, b: number, t: number) => a + (b - a) * t;

/** The part of the screen the subject is fitted to, clear of the text and the word. */
const windowOf = (width: number) =>
  width >= WIDE ? { x: 0.51, y: 0.5, w: 0.48, h: 0.64 } : { x: 0.5, y: 0.45, w: 0.88, h: 0.32 };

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
  const project = projects[object.slug];
  const ink = useMemo(readInk, []);
  const parts = useParts(project, ink.fill);
  const ref = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const hover = useRef(false);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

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
    const { at, depth } = view.current;
    const stop = stops[Math.round(at)].id;
    const k = 1 - Math.exp(-Math.min(rawDt, 0.05) * 6);
    const shown = presence(object.shown, depth);
    group.visible = shown > 0.01;

    const label = labels.current[object.slug];
    if (label) {
      const i = stops.findIndex((s) => object.label?.stops.includes(s.id));
      const opacity = group.visible ? clamp01(1 - Math.abs(at - i) * 4) : 0;
      label.style.opacity = opacity.toFixed(2);
      label.style.visibility = opacity > 0.05 ? "visible" : "hidden";
      if (opacity > 0.05 && group.parent) {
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
      project.motion && !still && stop === "airbrake"
        ? openingAt(project.motion, clock.elapsedTime)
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
            if (!object.label?.stops.includes(stops[Math.round(view.current.at)].id)) return;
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
            if (!object.label?.stops.includes(stops[Math.round(view.current.at)].id)) return;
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
  story: RefObject<Story>;
  labels: RefObject<Labels>;
  onOpen: (slug: string) => void;
};

function World({ story, labels, onOpen }: Props) {
  const { camera, size, gl } = useThree();
  const view = useRef<View>({ at: 0, height: stops[0].fit[1], depth: stops[0].fit[1], spin: 0 });
  const tilt = useRef<THREE.Group>(null);
  const scale = useRef<THREE.Group>(null);
  const shift = useRef<THREE.Group>(null);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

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
      view.current.spin += (e.clientX - last) * 0.006;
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
    v.at = story.current.at;

    const i = Math.min(Math.floor(v.at), stops.length - 2);
    const t = v.at - i;
    const [a, b] = [stops[i], stops[i + 1]];
    // A turn made by hand eases out on the way to the next stop.
    v.spin *= Math.exp(-dt * 8 * Math.min(t, 1 - t) * 2);

    const win = windowOf(size.width);
    const aspect = size.width / Math.max(size.height, 1);
    const heightOf = (s: (typeof stops)[number]) =>
      Math.max(s.fit[1] / win.h, s.fit[0] / (win.w * aspect));
    const [ha, hb] = [heightOf(a), heightOf(b)];
    v.height = Math.exp(between(Math.log(ha), Math.log(hb), t));
    v.depth = Math.exp(between(Math.log(a.fit[1] / 0.8), Math.log(b.fit[1] / 0.8), t));
    // Zoom about a fixed point of the picture: travel in step with the change in
    // size, so the next thing stays in view instead of flying past.
    const alike = Math.abs(Math.log(hb / ha)) < 0.2;
    const u = alike ? t : (v.height - ha) / (hb - ha);
    // If that point is outside the picture, step back on the way so both ends fit.
    const apart = Math.hypot(...a.target.map((n, axis) => n - b.target[axis]));
    const outside = apart / Math.max(Math.abs(ha - hb), 0.2 * Math.max(ha, hb));
    v.height *= Math.exp(Math.max(0, Math.log(outside / 0.6)) * 4 * t * (1 - t));

    const sway = still ? 0 : Math.sin(clock.elapsedTime * 0.2) * 0.05;
    tilt.current?.rotation.set(
      between(a.pitch, b.pitch, t),
      between(a.yaw, b.yaw, t) + v.spin + sway,
      0,
    );
    scale.current?.scale.setScalar(1 / v.height);
    shift.current?.position.set(
      -between(a.target[0], b.target[0], u),
      -between(a.target[1], b.target[1], u),
      -between(a.target[2], b.target[2], u),
    );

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
