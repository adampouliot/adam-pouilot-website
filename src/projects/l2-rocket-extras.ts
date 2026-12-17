import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MOTOR, MOTOR_PART } from "./l2-rocket";
import {
  ALL_SCREWS,
  ALL_SHAPES,
  BAY_MIRROR_Z,
  MIRRORED,
  type ScrewSpec,
  type ShapeSpec,
} from "./l2-rocket-hardware";

/* Parts the viewer builds for the L2 rocket on top of the Fusion export: the
   motor, the mirrored lower U-bolt, the payload shoulder and payload, and the
   machine screws. Everything is returned in the viewer frame. */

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
  g.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(Y_UP, new THREE.Vector3(...sc.dir).normalize()),
  );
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
    g.applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(Y_UP, b.clone().sub(a).normalize()),
    );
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
function cadFrame(g: THREE.BufferGeometry, toView: THREE.Matrix4) {
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  const merged = mergeVertices(g, 1e-3);
  merged.applyMatrix4(toView);
  return merged;
}

function mirrored(src: THREE.BufferGeometry) {
  // Mirror across the bay (viewer x = CAD z), then flip the winding so faces still point out.
  const g = src.clone();
  g.applyMatrix4(
    new THREE.Matrix4()
      .makeTranslation(BAY_MIRROR_Z, 0, 0)
      .multiply(new THREE.Matrix4().makeScale(-1, 1, 1)),
  );
  const idx = g.index!;
  for (let i = 0; i < idx.count; i += 3) {
    const b = idx.getX(i + 1);
    idx.setX(i + 1, idx.getX(i + 2));
    idx.setX(i + 2, b);
  }
  return g;
}

export function l2RocketExtras(
  cad: Map<string, THREE.BufferGeometry>,
  toView: THREE.Matrix4,
): [string, THREE.BufferGeometry][] {
  const out: [string, THREE.BufferGeometry][] = [[MOTOR_PART, motorGeometry()]];
  for (const m of MIRRORED) {
    const src = cad.get(m.from);
    if (src) out.push([m.name, mirrored(src)]);
  }
  for (const sh of ALL_SHAPES) out.push([sh.name, cadFrame(shapeGeometry(sh), toView)]);
  for (const sc of ALL_SCREWS) out.push([sc.name, cadFrame(screwGeometry(sc), toView)]);
  return out;
}
