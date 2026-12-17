import * as THREE from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { shapesOf, toViewOf } from "./shapes";
import type { Figure, Look, Photo, Pose, Vec3 } from "./types";

/*
 * The press. One WebGL context prints every sheet: it draws the model flat
 * (no perspective) in ink, a blank and one spot colour, shades it with dots,
 * and lays a photo over it that is made of the same dots. The result is copied
 * onto the sheet's own canvas, and only again when something on it changes.
 */

// Colours are used exactly as written, so nothing may convert them.
THREE.ColorManagement.enabled = false;

/** How far the colour is printed out of line with the ink, in CSS pixels. */
const SLIP = [3, -2.5] as const;
/** Screen angle and size of the dots. */
const DOTS = /* glsl */ `
  const mat2 SCREEN = mat2(0.819, 0.574, -0.574, 0.819);
  // 1 inside a dot that covers the share "amount" of its cell, at 1 all of it.
  float dot_(vec2 at, float cell, float amount, out vec2 middle) {
    vec2 p = SCREEN * at / cell;
    vec2 c = floor(p) + 0.5;
    middle = transpose(SCREEN) * c * cell;
    float r = sqrt(clamp(amount, 0.0, 1.0)) * 0.74;
    return amount <= 0.004 ? 0.0 : smoothstep(0.7 / cell, -0.7 / cell, length(p - c) - r);
  }`;

const solidMaterial = () =>
  new THREE.ShaderMaterial({
    uniforms: {
      fill: { value: new THREE.Color() },
      ink: { value: new THREE.Color() },
      shade: { value: 1 },
      dpr: { value: 1 },
      slip: { value: new THREE.Vector2() },
    },
    vertexShader: /* glsl */ `
      uniform vec2 slip;
      varying vec3 n;
      void main() {
        n = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position.xy += slip;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 fill;
      uniform vec3 ink;
      uniform float shade;
      uniform float dpr;
      varying vec3 n;
      ${DOTS}
      void main() {
        vec3 m = normalize(n) * (gl_FrontFacing ? 1.0 : -1.0);
        float light = dot(m, normalize(vec3(-0.55, 0.75, 0.5)));
        float dark = shade * 0.62 * smoothstep(0.62, -0.5, light);
        vec2 middle;
        gl_FragColor = vec4(mix(fill, ink, dot_(gl_FragCoord.xy, 5.0 * dpr, dark, middle)), 1.0);
      }`,
    side: THREE.DoubleSide,
  });

/** How high the paper is kept clear for the type, which the picture runs around:
    highest at the sentence, lower over the word, and not at all to its right. */
const CLEAR = /* glsl */ `
  uniform vec4 type; // sentence height and right edge, word height and right edge
  uniform float soft;
  float edgeAt(vec2 at) {
    float round_ = soft * 0.9;
    float h = mix(type.x, type.z, smoothstep(type.y, type.y + round_, at.x));
    h = mix(h, -soft, smoothstep(type.w, type.w + round_, at.x));
    return smoothstep(h, h + soft, at.y);
  }`;

/** Draws the back of a part a little larger than the part: its outline. */
const outlineMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { color: { value: new THREE.Color() }, width: { value: 2 } },
    vertexShader: /* glsl */ `
      uniform float width;
      void main() {
        vec4 at = modelViewMatrix * vec4(position, 1.0);
        vec2 n = (normalMatrix * normal).xy;
        float l = length(n);
        if (l > 0.0) at.xy += n / l * width;
        gl_Position = projectionMatrix * at;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      void main() { gl_FragColor = vec4(color, 1.0); }`,
  });

const overlay = (uniforms: Record<string, THREE.IUniform>, fragmentShader: string) =>
  new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader,
    }),
  );

type Part = {
  key: string;
  slug: string;
  name: string;
  box: THREE.Box3;
  center: THREE.Vector3;
  /** Moves with the pose; `turning` turns inside it. */
  group: THREE.Group;
  solid: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  mask: THREE.Mesh;
  outline: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  lines: LineSegments2;
  item: THREE.Object3D;
  turn?: { pivot: THREE.Vector3; axis: THREE.Vector3; angle: number };
};

/** A figure ready to print. */
export type Block = {
  root: THREE.Group;
  scene: THREE.Scene;
  parts: Part[];
  /** Poses as laid out for one size of sheet. */
  laid: Map<Pose, Laid>;
  laidFor: string;
};

type Laid = {
  shifts: THREE.Vector3[];
  /** How much larger each part is, and the point it grows from. */
  grown: number[];
  feet: THREE.Vector3[];
  turn: THREE.Quaternion;
  center: THREE.Vector3;
  scale: number;
  open: number;
};

/** Where on the sheet the drawing goes, in CSS pixels. */
export type Frame = {
  x: number;
  y: number;
  w: number;
  h: number;
  /** What is at the bottom left to keep clear of: how far it comes to the right, and up to where. */
  clear?: [right: number, top: number];
};

/** The largest these points can be in a frame without any in what it has to keep clear of, and
    where their own zero goes on the sheet then. */
function fitAround(points: THREE.Vector2[], { x, y, w, h, clear = [0, 0] }: Frame) {
  const box = new THREE.Box2().setFromPoints(points);
  const size = box.getSize(new THREE.Vector2());
  const most = Math.min(w / size.x, h / size.y);
  const [across, down] = [32, 8];
  for (let scale = most; scale > most / 3; scale -= most / 100) {
    const [spareX, spareY] = [w - size.x * scale, h - size.y * scale];
    // From the middle outward, so that it isn't more to one side than it has to be.
    for (let i = 0; i <= across; i++)
      for (let j = 0; j <= down; j++) {
        const side = (n: number) => (n % 2 ? 1 : -1) * Math.ceil(n / 2);
        const left = x - w / 2 + spareX * (0.5 + side(i) / across) - box.min.x * scale;
        const top = y - h / 2 + spareY * (0.5 + side(j) / down) + box.max.y * scale;
        const hidden = (p: THREE.Vector2) =>
          left + p.x * scale < clear[0] && top - p.y * scale > clear[1];
        if (!points.some(hidden)) return { scale, left, top };
      }
  }
  return null;
}

export type Job = {
  width: number;
  height: number;
  /** Whether the picture is beside the text, not above it. */
  wide: boolean;
  look: Look;
  block?: Block | null;
  from?: Pose;
  to?: Pose;
  /** From one pose to the other. */
  t?: number;
  frame: Frame;
  /** Part or model picked out by the pointer. */
  picked?: string | null;
  photo?: { texture: THREE.Texture; focal?: [number, number]; dots?: boolean } | null;
  /** Where the photo goes, in CSS pixels. */
  place?: { x: number; y: number; w: number; h: number };
  /** Room for the type: height and right edge of the sentence, then of the word. */
  type: [number, number, number, number];
  /** How much of the photo, or of the colour in the drawing, has been printed. */
  printed?: number;
  /** The pose that says what is in focus and what is in the second colour. */
  now?: Pose;
  /** How far the second colour still has to go to its place, 1 to 0. */
  slip?: number;
};

const LAYER = { color: 0, ink: 1 };
const FADE = 0.28;
/** In CSS pixels, how much of a drawing that keeps clear of the text goes toward it. */
export const EDGE = 18;

/** The darkest and the lightest a photo gets, and what bends its middle to the same place as
    any other's, so that photos from different cameras end up alike. */
function levelsOf(image: ImageBitmap): Vec3 {
  const size = 96;
  const small = document.createElement("canvas");
  small.width = small.height = size;
  const on = small.getContext("2d")!;
  on.drawImage(image, 0, 0, size, size);
  const { data } = on.getImageData(0, 0, size, size);
  const light: number[] = [];
  for (let i = 0; i < data.length; i += 4)
    light.push((0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) / 255);
  light.sort((a, b) => a - b);
  const [low, middle, high] = [0.03, 0.5, 0.985].map((x) => light[Math.floor(x * light.length)]);
  const rest = Math.min(0.9, Math.max(0.1, (middle - low) / (high - low)));
  return [low, high, Math.min(1.5, Math.max(0.5, Math.log(0.55) / Math.log(rest)))];
}

let press: ReturnType<typeof setUp> | null | undefined;
/** The press, or null where there is no WebGL. */
export function getPress() {
  if (press === undefined) {
    try {
      press = setUp();
    } catch {
      press = null;
    }
  }
  return press;
}

const has = (names: string[] | undefined, p: Part) =>
  !!names && (names.includes(p.name) || names.includes(p.slug) || names.includes(p.key));

function setUp() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.autoClear = false;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -20000, 20000);
  const screen = new THREE.Scene();
  const textures = new Map<string, Promise<THREE.Texture>>();

  const paper = overlay(
    {
      paper: { value: new THREE.Color() },
      type: { value: new THREE.Vector4() },
      soft: { value: 1 },
      missing: { value: 0 },
      dpr: { value: 1 },
    },
    /* glsl */ `
      uniform vec3 paper;
      uniform float missing, dpr;
      ${DOTS}
      ${CLEAR}
      void main() {
        vec2 c;
        float cell = 9.0 * dpr;
        dot_(gl_FragCoord.xy, cell, 1.0, c);
        float bottom = 1.0 - edgeAt(c);
        gl_FragColor = vec4(paper, dot_(gl_FragCoord.xy, cell, max(bottom, missing), c));
      }`,
  );
  const picture = overlay(
    {
      paper: { value: new THREE.Color() },
      photo: { value: null },
      photoSize: { value: new THREE.Vector2(1, 1) },
      focal: { value: new THREE.Vector2(0.5, 0.5) },
      place: { value: new THREE.Vector4() },
      reveal: { value: 0 },
      dpr: { value: 1 },
      dots: { value: false },
      ink: { value: new THREE.Color() },
      blank: { value: new THREE.Color() },
      levels: { value: new THREE.Vector3(0, 1, 1) },
    },
    /* glsl */ `
      uniform vec3 paper;
      uniform bool dots;
      uniform vec3 ink, blank, levels; // darkest, lightest, and how to bend what is between
      uniform sampler2D photo;
      uniform vec2 photoSize, focal;
      uniform vec4 place; // left, bottom, width, height
      uniform float reveal, dpr;
      ${DOTS}
      vec2 on(vec2 at) {
        float k = max(place.z / photoSize.x, place.w / photoSize.y);
        vec2 spare = photoSize * k - place.zw;
        return (at - place.xy + spare * vec2(focal.x, 1.0 - focal.y)) / (photoSize * k);
      }
      vec3 sheet(vec2 at, vec3 inside) {
        vec2 p = (at - place.xy) / place.zw;
        return p.x < 0.0 || p.y < 0.0 || p.x > 1.0 || p.y > 1.0 ? paper : inside;
      }
      void main() {
        vec2 c;
        float cell = 9.0 * dpr;
        dot_(gl_FragCoord.xy, cell, 1.0, c);
        // The dark places are printed first, as in a real screen.
        vec3 flat_ = sheet(c, textureLod(photo, on(c), 3.0).rgb);
        float dark = 1.0 - dot(flat_, vec3(0.3, 0.59, 0.11));
        float amount = clamp(reveal * 2.0 - 1.0 + dark * min(1.0, reveal * 2.0), 0.0, 1.0);
        amount = mix(amount, 1.0, smoothstep(0.9, 1.0, reveal));
        vec3 raw = texture2D(photo, on(gl_FragCoord.xy)).rgb;
        if (dots) {
          // Ink on blank, as the drawings are. Each dot follows the photo inside it as well, so
          // that a face stays a face.
          float light = dot(raw, vec3(0.3, 0.59, 0.11));
          light = pow(clamp((light - levels.x) / (levels.y - levels.x), 0.0, 1.0), levels.z);
          light = mix(light, smoothstep(0.0, 1.0, light), 0.45);
          // Finer in a small one, down to what can still be seen.
          float fine = clamp(place.z / dpr / 185.0, 2.3, 3.7) * dpr;
          vec2 p = SCREEN * gl_FragCoord.xy / fine;
          vec2 wave = cos(6.2832 * p);
          float at = 0.5 + 0.25 * (wave.x + wave.y);
          float soft = 0.9 / dpr * 0.35;
          raw = mix(ink, blank, smoothstep(-soft, soft, light - (1.0 - at) * 0.94 - 0.03));
        }
        gl_FragColor = vec4(
          sheet(gl_FragCoord.xy, raw),
          reveal >= 1.0 ? 1.0 : dot_(gl_FragCoord.xy, cell, amount, c)
        );
      }`,
  );
  screen.add(paper, picture);

  async function load(figure: Figure): Promise<Block> {
    const all = await Promise.all(figure.map((f) => shapesOf(f.model)));
    const scene = new THREE.Scene();
    const root = new THREE.Group();
    scene.add(root);
    const parts: Part[] = [];
    figure.forEach(({ model, at = [0, 0, 0], turn = [0, 0, 0], stand }, i) => {
      const item = new THREE.Group();
      item.rotation.set(...turn);
      item.position.set(...at);
      const whole = new THREE.Box3();
      for (const s of all[i]) whole.union(s.box);
      if (stand) {
        const box = whole
          .clone()
          .applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(item.rotation));
        item.position.y -= box.min.y;
      }
      root.add(item);
      for (const s of all[i]) {
        const group = new THREE.Group();
        const solid = new THREE.Mesh(s.solid, solidMaterial());
        const mask = new THREE.Mesh(
          s.solid,
          new THREE.MeshBasicMaterial({
            colorWrite: false,
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 1,
          }),
        );
        const outline = new THREE.Mesh(s.skin, outlineMaterial());
        const lines = new LineSegments2(s.edges, new LineMaterial({ linewidth: 1.4 }));
        mask.layers.set(LAYER.ink);
        outline.layers.set(LAYER.ink);
        lines.layers.set(LAYER.ink);
        mask.renderOrder = 0;
        outline.renderOrder = 1;
        lines.renderOrder = 2;
        for (const o of [solid, mask, outline, lines]) o.frustumCulled = false;
        group.add(solid, mask, outline, lines);
        item.add(group);
        const part: Part = {
          key: `${model.slug}/${s.name}`,
          slug: model.slug,
          name: s.name,
          box: s.box,
          center: s.box.getCenter(new THREE.Vector3()),
          group,
          solid,
          mask,
          outline,
          lines,
          item,
        };
        const m = model.motion?.find((x) => x.name === s.name);
        if (m) {
          const view = toViewOf(model);
          part.turn = {
            pivot: new THREE.Vector3(...m.pivot).applyMatrix4(view),
            axis: new THREE.Vector3(...m.axis).transformDirection(view),
            angle: THREE.MathUtils.degToRad(m.angle),
          };
        }
        parts.push(part);
      }
    });
    root.updateMatrixWorld(true);
    return { root, scene, parts, laid: new Map(), laidFor: "" };
  }

  /** Where everything goes in a pose, fitted to the frame. */
  function layOut(block: Block, pose: Pose, frame: Frame, tall: boolean): Laid {
    const inFocus = (p: Part) => !pose.focus || has(pose.focus, p);
    const middle = new THREE.Box3();
    for (const p of block.parts) if (inFocus(p)) middle.union(p.box);
    const from = middle.getCenter(new THREE.Vector3());
    const vec = (v: Vec3) => new THREE.Vector3(...v);
    const shifts = block.parts.map((p) => {
      const shift = new THREE.Vector3();
      const set = pose.offsets?.[p.name] ?? pose.offsets?.[p.key];
      if (set) shift.set(...set);
      else if (pose.explode && inFocus(p))
        shift.copy(p.center).sub(from).multiply(vec(pose.explode));
      if (has(pose.lift, p)) shift.add(vec(pose.liftBy ?? [0, 0, 0]));
      return shift;
    });
    const view = (tall && pose.tallView) || pose.view;
    const turn = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(...(view ?? [0.4, 0.5, 0]), "ZXY"),
    );
    const grown = block.parts.map(() => 1);
    const feet = block.parts.map((p) => p.center.clone().setY(p.box.min.y));
    for (const names of pose.grow ?? []) {
      const ground = new THREE.Box3();
      for (const p of block.parts) if (has(names, p)) ground.union(p.box);
      const { x, z } = ground.getCenter(new THREE.Vector3());
      block.parts.forEach((p, i) => {
        if (!has(names, p)) return;
        grown[i] = pose.growBy ?? 2;
        feet[i].set(x, p.box.min.y, z);
      });
    }
    const flat = new THREE.Box3();
    const points: THREE.Vector2[] = [];
    const v = new THREE.Vector3();
    block.parts.forEach((p, i) => {
      if (pose.frame ? !has(pose.frame, p) : !inFocus(p)) return;
      const { min, max } = p.box;
      for (let c = 0; c < 8; c++) {
        v.set(c & 1 ? max.x : min.x, c & 2 ? max.y : min.y, c & 4 ? max.z : min.z);
        v.sub(feet[i]).multiplyScalar(grown[i]).add(feet[i]);
        v.add(shifts[i]).applyEuler(p.item.rotation).add(p.item.position);
        flat.expandByPoint(v.applyQuaternion(turn));
        points.push(new THREE.Vector2(v.x, v.y));
      }
    });
    const size = flat.getSize(new THREE.Vector3());
    const center = flat.getCenter(new THREE.Vector3());
    let scale = Math.min(frame.w / size.x, frame.h / size.y) * (pose.size ?? 1);
    const around = frame.clear && fitAround(points, frame);
    if (around) {
      scale = around.scale;
      center.set((frame.x - around.left) / scale, (around.top - frame.y) / scale, center.z);
    }
    return {
      shifts,
      grown: pose.grown ? grown : grown.map(() => 1),
      feet,
      turn,
      center: center.applyQuaternion(turn.clone().invert()),
      scale,
      open: pose.open ?? 0,
    };
  }

  const colour = {
    paper: new THREE.Color(),
    ink: new THREE.Color(),
    blank: new THREE.Color(),
    spot: new THREE.Color(),
    faint: new THREE.Color(),
  };
  const q = new THREE.Quaternion();
  const center = new THREE.Vector3();

  /** Put a block in place for a job. */
  function pose(job: Job, block: Block) {
    const { from, to = from, t = 0, frame, width, height } = job;
    const size = [width, height, ...Object.values(frame)].join();
    if (block.laidFor !== size) {
      block.laid.clear();
      block.laidFor = size;
    }
    const laid = (p: Pose) => {
      let l = block.laid.get(p);
      if (!l) block.laid.set(p, (l = layOut(block, p, frame, !job.wide)));
      return l;
    };
    const [a, b] = [laid(from!), laid(to!)];
    const scale = Math.exp(Math.log(a.scale) * (1 - t) + Math.log(b.scale) * t);
    q.copy(a.turn).slerp(b.turn, t);
    // Zooming toward a point keeps it on a straight line across the sheet.
    const near = Math.abs(b.scale / a.scale - 1) < 0.01;
    center
      .copy(a.center)
      .lerp(b.center, near ? t : (1 / a.scale - 1 / scale) / (1 / a.scale - 1 / b.scale));
    const { root } = block;
    root.quaternion.copy(q);
    root.scale.set(scale, scale, scale);
    root.position
      .copy(center)
      .multiplyScalar(-scale)
      .applyQuaternion(q)
      .add(new THREE.Vector3(frame.x - width / 2, height / 2 - frame.y, 0));
    const open = a.open + (b.open - a.open) * t;
    block.parts.forEach((p, i) => {
      p.group.position.copy(a.shifts[i]).lerp(b.shifts[i], t);
      // Out of the ground it stands on.
      const grown = a.grown[i] + (b.grown[i] - a.grown[i]) * t;
      p.group.scale.setScalar(grown);
      p.group.position.addScaledVector(b.feet[i], 1 - grown);
      if (p.turn) {
        p.group.quaternion.setFromAxisAngle(p.turn.axis, p.turn.angle * open);
        p.group.position.add(
          p.turn.pivot.clone().sub(p.turn.pivot.clone().applyQuaternion(p.group.quaternion)),
        );
      }
    });
    root.updateMatrixWorld(true);
  }

  function print(sheet: HTMLCanvasElement, job: Job) {
    const { width, height, look, block, picked } = job;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const old = renderer.getSize(new THREE.Vector2());
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    if (old.x !== width || old.y !== height) renderer.setSize(width, height, false);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();

    colour.paper.set(look.paper);
    colour.ink.set(look.ink);
    colour.blank.set(look.blank);
    colour.spot.set(look.spot);
    colour.faint.copy(colour.paper).lerp(colour.ink, FADE);
    renderer.setClearColor(colour.paper, 1);
    renderer.clear();

    const printed = job.printed ?? 1;
    // A drawing that keeps clear of the text by itself needs no more than a clean edge there.
    const soft = job.frame.clear ? EDGE : Math.min(height * 0.22, 220) * 0.3;
    const p = (paper.material as THREE.ShaderMaterial).uniforms;
    p.paper.value.copy(colour.paper);
    p.soft.value = soft * dpr;
    p.dpr.value = dpr;
    picture.visible = false;
    if (block && job.from && !job.photo && printed > 0) {
      pose(job, block);
      // What is picked out changes with the text, all at once.
      const now = job.now ?? job.from;
      const slip = 1 + (job.slip ?? 0) * 4;
      const pen = (now.pen ?? 1) * (job.wide ? 1 : 0.8);
      for (const p of block.parts) {
        const focus = !now.focus || has(now.focus, p);
        const spot = picked ? picked === p.key || picked === p.slug : has(now.spot, p);
        const s = p.solid.material.uniforms;
        s.fill.value.copy(!focus ? colour.paper : spot ? colour.spot : colour.blank);
        s.ink.value.copy(colour.ink);
        s.shade.value = focus ? 1 : 0;
        s.dpr.value = dpr;
        s.slip.value.set((SLIP[0] * slip * 2) / width, (SLIP[1] * slip * 2) / height);
        p.outline.material.uniforms.color.value.copy(focus ? colour.ink : colour.faint);
        p.outline.material.uniforms.width.value = (focus ? 2.4 : 1.2) * pen;
        const line = p.lines.material as LineMaterial;
        line.color.copy(focus ? colour.ink : colour.faint);
        line.linewidth = (focus ? 1.4 : 1) * pen;
        line.resolution.set(width, height);
      }
      camera.layers.set(LAYER.color);
      renderer.render(block.scene, camera);
      if (printed < 1) {
        // The lines are there at once; the colour comes in dots.
        p.type.value.set(-1e5, 0, -1e5, 0);
        p.missing.value = 1 - printed;
        renderer.render(screen, camera);
      }
      renderer.clearDepth();
      camera.layers.set(LAYER.ink);
      renderer.render(block.scene, camera);
    }

    p.type.value.set(...job.type).multiplyScalar(dpr);
    p.missing.value = 0;
    picture.visible = !!job.photo && !!job.place;
    if (job.photo && job.place) {
      const u = (picture.material as THREE.ShaderMaterial).uniforms;
      const image = job.photo.texture.image as { width: number; height: number };
      u.paper.value.copy(colour.paper);
      u.photo.value = job.photo.texture;
      u.photoSize.value.set(image.width, image.height);
      u.focal.value.set(...(job.photo.focal ?? [0.5, 0.5]));
      const { x, y, w, h } = job.place;
      u.place.value.set(x, height - y - h, w, h).multiplyScalar(dpr);
      u.reveal.value = printed;
      u.dpr.value = dpr;
      u.dots.value = !!job.photo.dots;
      u.ink.value.copy(colour.ink);
      u.blank.value.copy(colour.blank);
      u.levels.value.set(...((job.photo.texture.userData.levels as Vec3) ?? [0, 1, 1]));
    }
    camera.layers.set(LAYER.color);
    renderer.render(screen, camera);

    const out = renderer.domElement;
    if (sheet.width !== out.width || sheet.height !== out.height) {
      sheet.width = out.width;
      sheet.height = out.height;
    }
    sheet.getContext("2d")?.drawImage(out, 0, 0);
  }

  /** A photo, ready to print. */
  function develop({ src, dots }: Photo) {
    let texture = textures.get(src);
    if (!texture) {
      // As a bitmap, so that it is decoded before it is needed and not while scrolling.
      const loader = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY" });
      texture = loader.loadAsync(src).then((image) => {
        const x = new THREE.Texture(image);
        x.flipY = false;
        x.needsUpdate = true;
        x.generateMipmaps = true;
        x.minFilter = THREE.LinearMipmapLinearFilter;
        x.anisotropy = 4;
        if (dots) x.userData.levels = levelsOf(image);
        renderer.initTexture(x);
        return x;
      });
      textures.set(src, texture);
    }
    return texture;
  }

  const ray = new THREE.Raycaster();
  /** The part printed at a point of the sheet as last posed, in CSS pixels. */
  function partAt(job: Job, x: number, y: number): Part | null {
    const { block, width, height } = job;
    if (!block || !job.from) return null;
    pose(job, block);
    ray.ray.origin.set(x - width / 2, height / 2 - y, 20000);
    ray.ray.direction.set(0, 0, -1);
    ray.far = 40000;
    const now = job.now ?? job.from;
    const solid = block.parts.filter((p) => !now.focus || has(now.focus, p)).map((p) => p.solid);
    const hit = ray.intersectObjects(solid, false)[0];
    return block.parts.find((p) => p.solid === hit?.object) ?? null;
  }

  return { load, print, develop, partAt };
}
