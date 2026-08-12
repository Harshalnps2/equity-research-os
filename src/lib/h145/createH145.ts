import * as THREE from "three";
import { H145_SPECS, SECTION_SEGMENTS } from "./constants";
import {
  applyBellyVertexColors,
  createLoftGeometry,
  ellipseSection,
  fenestronBladeAngles,
  roundedRectShape
} from "./geometry";
import { createH145Materials, type H145Materials } from "./materials";

export type H145Model = {
  group: THREE.Group;
  mainRotor: THREE.Group;
  fenestronRotor: THREE.Group;
  beacon: THREE.Mesh;
};

function mesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  name: string,
  position?: [number, number, number],
  rotation?: [number, number, number]
) {
  const object = new THREE.Mesh(geometry, material);
  object.name = name;
  object.castShadow = true;
  object.receiveShadow = true;
  if (position) object.position.set(...position);
  if (rotation) object.rotation.set(...rotation);
  return object;
}

function addWindow(
  parent: THREE.Group,
  materials: H145Materials,
  name: string,
  width: number,
  height: number,
  position: [number, number, number],
  rotation: [number, number, number] = [0, 0, 0]
) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  group.rotation.set(...rotation);
  const frame = mesh(new THREE.BoxGeometry(width + 0.05, height + 0.05, 0.035), materials.frame, `${name}-frame`);
  const glass = mesh(new THREE.BoxGeometry(width, height, 0.02), materials.glass, `${name}-glass`, [0, 0, 0.012]);
  glass.castShadow = false;
  group.add(frame, glass);
  parent.add(group);
}

function createFuselage(materials: H145Materials) {
  const segs = SECTION_SEGMENTS;
  const stations: Array<[number, number, number, number, number]> = [
    [-1.72, 0.22, 0.2, 1.62, 0.05],
    [-1.48, 0.7, 0.58, 1.38, 0.2],
    [-1.12, 0.9, 0.78, 1.28, 0.38],
    [-0.55, 0.95, 0.82, 1.24, 0.5],
    [0.35, 0.96, 0.84, 1.22, 0.55],
    [1.35, 0.96, 0.84, 1.22, 0.55],
    [2.05, 0.94, 0.82, 1.24, 0.5],
    [2.55, 0.9, 0.8, 1.26, 0.42],
    [2.95, 0.78, 0.72, 1.24, 0.32],
    [3.28, 0.48, 0.5, 1.18, 0.18],
    [3.48, 0.22, 0.26, 1.12, 0.08],
    [3.62, 0.05, 0.05, 1.08, 0]
  ];

  const geometry = createLoftGeometry(
    stations.map(([z, rx, ry, cy, flat]) => ({
      z,
      shape: ellipseSection(rx, ry, cy, segs, flat)
    }))
  );
  applyBellyVertexColors(geometry, {
    bellyMaxY: 0.98,
    stripeMinY: 0.94,
    stripeMaxY: 1.06,
    white: materials.whiteColor,
    navy: materials.navyColor,
    stripe: materials.stripeColor
  });
  return mesh(geometry, materials.paint, "fuselage");
}

function createInterior(materials: H145Materials) {
  const interior = new THREE.Group();
  interior.name = "interior";
  interior.add(mesh(new THREE.BoxGeometry(1.55, 0.04, 3.2), materials.interior, "cabin-floor", [0, 0.62, 0.7]));
  interior.add(mesh(new THREE.BoxGeometry(1.5, 0.28, 0.55), materials.graphite, "instrument-panel", [0, 1.12, 2.42], [-0.18, 0, 0]));

  const makeSeat = (name: string, x: number, z: number) => {
    const seat = new THREE.Group();
    seat.name = name;
    seat.add(mesh(new THREE.BoxGeometry(0.42, 0.1, 0.42), materials.seat, `${name}-base`, [x, 0.78, z]));
    seat.add(mesh(new THREE.BoxGeometry(0.42, 0.48, 0.1), materials.seat, `${name}-back`, [x, 1.02, z - 0.18]));
    return seat;
  };

  interior.add(makeSeat("pilot-seat", -0.38, 1.85));
  interior.add(makeSeat("copilot-seat", 0.38, 1.85));
  interior.add(mesh(new THREE.BoxGeometry(1.35, 0.12, 0.42), materials.seat, "aft-bench", [0, 0.78, -0.15]));
  interior.add(mesh(new THREE.BoxGeometry(1.35, 0.42, 0.1), materials.seat, "aft-bench-back", [0, 1.02, -0.38]));
  interior.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), materials.darkMetal, "cyclic-left", [-0.38, 0.95, 2.05]));
  interior.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), materials.darkMetal, "cyclic-right", [0.38, 0.95, 2.05]));
  return interior;
}

function createGlazing(materials: H145Materials) {
  const glazing = new THREE.Group();
  glazing.name = "glazing";

  addWindow(glazing, materials, "windshield-left", 0.82, 0.62, [-0.38, 1.52, 3.12], [-0.42, -0.18, 0]);
  addWindow(glazing, materials, "windshield-right", 0.82, 0.62, [0.38, 1.52, 3.12], [-0.42, 0.18, 0]);
  glazing.add(mesh(new THREE.BoxGeometry(0.06, 0.7, 0.08), materials.frame, "windshield-post", [0, 1.5, 3.18], [-0.42, 0, 0]));

  addWindow(glazing, materials, "cockpit-window-left", 0.62, 0.48, [-0.97, 1.42, 2.55], [0, Math.PI / 2, 0]);
  addWindow(glazing, materials, "cockpit-window-right", 0.62, 0.48, [0.97, 1.42, 2.55], [0, -Math.PI / 2, 0]);
  addWindow(glazing, materials, "cabin-door-left", 1.05, 0.78, [-0.98, 1.28, 1.35], [0, Math.PI / 2, 0]);
  addWindow(glazing, materials, "cabin-door-right", 1.05, 0.78, [0.98, 1.28, 1.35], [0, -Math.PI / 2, 0]);
  addWindow(glazing, materials, "cabin-window-left", 0.62, 0.62, [-0.97, 1.32, 0.15], [0, Math.PI / 2, 0]);
  addWindow(glazing, materials, "cabin-window-right", 0.62, 0.62, [0.97, 1.32, 0.15], [0, -Math.PI / 2, 0]);
  addWindow(glazing, materials, "clamshell-left", 0.55, 0.7, [-0.38, 1.28, -1.5], [0, Math.PI, 0]);
  addWindow(glazing, materials, "clamshell-right", 0.55, 0.7, [0.38, 1.28, -1.5], [0, Math.PI, 0]);
  glazing.add(mesh(new THREE.BoxGeometry(0.08, 1.15, 0.04), materials.frame, "clamshell-split", [0, 1.22, -1.52]));
  return glazing;
}

function createEngines(materials: H145Materials) {
  const engines = new THREE.Group();
  engines.name = "engines";

  const cowlingShape = roundedRectShape(1.42, 0.62, 0.16);
  const cowling = new THREE.ExtrudeGeometry(cowlingShape, {
    depth: 2.15,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 3
  });
  cowling.translate(0, 0, -1.05);
  engines.add(mesh(cowling, materials.graphite, "engine-cowling", [0, 2.28, 0.15]));

  const intakeGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.22, 16);
  engines.add(mesh(intakeGeo, materials.darkMetal, "intake-left", [-0.32, 2.38, 1.22], [Math.PI / 2, 0, 0]));
  engines.add(mesh(intakeGeo, materials.darkMetal, "intake-right", [0.32, 2.38, 1.22], [Math.PI / 2, 0, 0]));
  engines.add(mesh(new THREE.CircleGeometry(0.15, 16), materials.interior, "intake-left-void", [-0.32, 2.38, 1.34]));
  engines.add(mesh(new THREE.CircleGeometry(0.15, 16), materials.interior, "intake-right-void", [0.32, 2.38, 1.34]));

  const exhaust = new THREE.CylinderGeometry(0.11, 0.13, 0.55, 14);
  engines.add(mesh(exhaust, materials.darkMetal, "exhaust-left", [-0.38, 2.32, -1.05], [1.05, 0, 0.18]));
  engines.add(mesh(exhaust, materials.darkMetal, "exhaust-right", [0.38, 2.32, -1.05], [1.05, 0, -0.18]));

  engines.add(mesh(new THREE.BoxGeometry(0.9, 0.08, 1.6), materials.graphite, "deck-fairing", [0, 2.02, 0.2]));
  engines.add(mesh(new THREE.BoxGeometry(0.22, 0.08, 0.55), materials.navy, "airbus-mark", [0, 2.62, 0.35]));
  engines.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.55, 12), materials.graphite, "mast-fairing", [0, 2.72, 0.18]));
  return engines;
}

function createMainRotor(materials: H145Materials) {
  const mainRotor = new THREE.Group();
  mainRotor.name = "mainRotor";
  mainRotor.position.set(0, H145_SPECS.mainRotorHeightM - 0.14, 0.18);

  const mast = mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.7, 16), materials.metal, "rotor-mast", [0, -0.28, 0]);
  const hub = mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.14, 12), materials.darkMetal, "rotor-hub");
  const cap = mesh(new THREE.SphereGeometry(0.16, 16, 10), materials.metal, "rotor-cap", [0, 0.12, 0]);
  mainRotor.add(mast, hub, cap);

  const radius = H145_SPECS.mainRotorDiameterM / 2;
  const root = 0.38;
  const tipLength = 0.32;
  const span = radius - root;

  for (let i = 0; i < H145_SPECS.mainRotorBlades; i++) {
    const blade = new THREE.Group();
    blade.name = `blade-${i}`;
    blade.rotation.y = (i / H145_SPECS.mainRotorBlades) * Math.PI * 2;

    const cuff = mesh(new THREE.BoxGeometry(0.42, 0.08, 0.18), materials.metal, `blade-${i}-cuff`, [root - 0.06, 0, 0]);
    const airfoil = mesh(
      new THREE.BoxGeometry(span - tipLength, 0.045, 0.3),
      materials.blade,
      `blade-${i}-airfoil`,
      [root + (span - tipLength) / 2, 0, 0]
    );
    airfoil.rotation.z = 0.06;
    const tip = mesh(
      new THREE.BoxGeometry(tipLength, 0.04, 0.28),
      materials.tip,
      `blade-${i}-tip`,
      [root + span - tipLength / 2, 0.02, 0]
    );
    blade.add(cuff, airfoil, tip);
    mainRotor.add(blade);
  }

  return mainRotor;
}

function createFenestron(materials: H145Materials) {
  const fenestron = new THREE.Group();
  fenestron.name = "fenestron";
  fenestron.position.set(0, 2.18, -7.25);

  const ductPts = [
    new THREE.Vector2(0.46, -0.2),
    new THREE.Vector2(0.5, -0.14),
    new THREE.Vector2(0.72, -0.16),
    new THREE.Vector2(0.8, -0.08),
    new THREE.Vector2(0.82, 0),
    new THREE.Vector2(0.8, 0.08),
    new THREE.Vector2(0.72, 0.16),
    new THREE.Vector2(0.5, 0.14),
    new THREE.Vector2(0.46, 0.2),
    new THREE.Vector2(0.44, 0.12),
    new THREE.Vector2(0.44, -0.12)
  ];
  const ductGeo = new THREE.LatheGeometry(ductPts, 48);
  ductGeo.rotateZ(Math.PI / 2);
  fenestron.add(mesh(ductGeo, materials.white, "fenestron-duct"));

  const fin = mesh(new THREE.BoxGeometry(0.08, 1.35, 0.58), materials.white, "vertical-fin", [0, 0.98, -0.04]);
  fenestron.add(fin);
  fenestron.add(mesh(new THREE.BoxGeometry(0.06, 0.62, 0.3), materials.navy, "ventral-fin", [0, -0.86, 0.02]));
  fenestron.add(mesh(new THREE.SphereGeometry(0.09, 10, 8), materials.darkMetal, "tail-bumper", [0, -1.2, 0.05]));

  const stator = new THREE.Group();
  stator.name = "fenestron-stator";
  for (let i = 0; i < 8; i++) {
    const vane = mesh(new THREE.BoxGeometry(0.02, 0.42, 0.08), materials.metal, `stator-${i}`, [0, 0.22, 0]);
    vane.position.set(0, 0, 0);
    vane.rotation.x = (i / 8) * Math.PI * 2;
    vane.translateY(0.22);
    stator.add(vane);
  }
  fenestron.add(stator);

  const fenestronRotor = new THREE.Group();
  fenestronRotor.name = "fenestronRotor";
  fenestronRotor.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 12), materials.darkMetal, "fenestron-hub", [0, 0, 0], [0, 0, Math.PI / 2]));

  const angles = fenestronBladeAngles(H145_SPECS.fenestronBlades);
  angles.forEach((angle, i) => {
    const blade = mesh(new THREE.BoxGeometry(0.04, 0.36, 0.09), materials.blade, `fenestron-blade-${i}`, [0, 0.27, 0]);
    const holder = new THREE.Group();
    holder.name = `fenestron-blade-arm-${i}`;
    holder.rotation.x = angle;
    holder.add(blade);
    fenestronRotor.add(holder);
  });
  fenestron.add(fenestronRotor);

  return { fenestron, fenestronRotor };
}

function createEmpennage(materials: H145Materials) {
  const empennage = new THREE.Group();
  empennage.name = "empennage";
  empennage.position.set(0, 1.9, -4.85);

  const stab = mesh(new THREE.BoxGeometry(2.15, 0.05, 0.42), materials.white, "horizontal-stabilizer");
  empennage.add(stab);

  const endplateGeo = new THREE.BoxGeometry(0.05, 0.72, 0.38);
  empennage.add(mesh(endplateGeo, materials.navy, "endplate-left", [-1.08, 0.08, 0], [0, 0.12, 0]));
  empennage.add(mesh(endplateGeo, materials.navy, "endplate-right", [1.08, 0.08, 0], [0, -0.12, 0]));
  return empennage;
}

function createTailBoom(materials: H145Materials) {
  const boom = new THREE.Group();
  boom.name = "tailBoom";
  const tube = mesh(new THREE.CylinderGeometry(0.14, 0.2, 5.55, 16), materials.white, "boom-tube", [0, 1.82, -4.45], [Math.PI / 2, 0, 0]);
  tube.scale.x = 0.82;
  boom.add(tube);
  boom.add(mesh(new THREE.BoxGeometry(0.08, 0.06, 1.1), materials.navy, "boom-strake", [0, 1.7, -3.6]));
  boom.add(mesh(new THREE.BoxGeometry(0.12, 0.22, 0.45), materials.graphite, "shark-fin-antenna", [0, 2.08, -2.7]));
  return boom;
}

function createLandingGear(materials: H145Materials) {
  const gear = new THREE.Group();
  gear.name = "landingGear";
  const halfWidth = H145_SPECS.landingGearWidthM / 2;

  const makeSkid = (side: number, name: string) => {
    const skid = new THREE.Group();
    skid.name = name;
    const tube = mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.6, 10), materials.darkMetal, `${name}-tube`, [side * halfWidth, 0.08, 0.55], [Math.PI / 2, 0, 0]);
    const nose = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.7, 10), materials.darkMetal, `${name}-upsweep`, [side * halfWidth, 0.22, 2.48], [0.9, 0, 0]);
    const step = mesh(new THREE.BoxGeometry(0.16, 0.03, 2.4), materials.metal, `${name}-step`, [side * halfWidth, 0.16, 0.7]);
    const frontStrut = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), materials.metal, `${name}-front-strut`, [side * halfWidth, 0.38, 1.55], [0.15, 0, 0]);
    const rearStrut = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), materials.metal, `${name}-rear-strut`, [side * halfWidth, 0.42, -0.55], [-0.35, 0, 0]);
    skid.add(tube, nose, step, frontStrut, rearStrut);
    return skid;
  };

  gear.add(makeSkid(-1, "skid-left"));
  gear.add(makeSkid(1, "skid-right"));
  gear.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, H145_SPECS.landingGearWidthM, 8), materials.metal, "crosstube-front", [0, 0.22, 1.55], [0, 0, Math.PI / 2]));
  gear.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, H145_SPECS.landingGearWidthM, 8), materials.metal, "crosstube-rear", [0, 0.22, -0.55], [0, 0, Math.PI / 2]));
  return gear;
}

function createDetails(materials: H145Materials) {
  const details = new THREE.Group();
  details.name = "details";

  details.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), materials.emissiveRed, "nav-light-left", [-0.98, 1.05, 2.2]));
  details.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), materials.emissiveGreen, "nav-light-right", [0.98, 1.05, 2.2]));
  details.add(mesh(new THREE.SphereGeometry(0.04, 10, 8), materials.emissiveWhite, "tail-light", [0, 1.72, -7.85]));
  details.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), materials.metal, "pitot-left", [-0.22, 1.22, 3.42], [1.15, 0, 0]));
  details.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), materials.metal, "pitot-right", [0.22, 1.22, 3.42], [1.15, 0, 0]));
  details.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 0.16), materials.emissiveWhite, "landing-light", [0, 0.82, 3.35]));
  details.add(mesh(new THREE.BoxGeometry(0.18, 0.08, 0.28), materials.graphite, "searchlight", [0, 0.58, 2.55]));
  details.add(mesh(new THREE.BoxGeometry(0.22, 0.1, 0.35), materials.darkMetal, "cargo-hook-fairing", [0, 0.52, 0.15]));
  details.add(mesh(new THREE.BoxGeometry(0.08, 0.16, 0.22), materials.graphite, "roof-antenna", [0.35, 2.12, 1.55]));

  const beacon = mesh(new THREE.SphereGeometry(0.05, 12, 10), materials.emissiveRed, "anti-collision-beacon", [0, 2.72, -0.55]);
  details.add(beacon);
  return { details, beacon };
}

export function createH145(): H145Model {
  const materials = createH145Materials();
  const group = new THREE.Group();
  group.name = "H145";

  const { fenestron, fenestronRotor } = createFenestron(materials);
  const { details, beacon } = createDetails(materials);
  const mainRotor = createMainRotor(materials);

  group.add(
    createFuselage(materials),
    createInterior(materials),
    createGlazing(materials),
    createEngines(materials),
    createTailBoom(materials),
    fenestron,
    createEmpennage(materials),
    createLandingGear(materials),
    details,
    mainRotor
  );

  return { group, mainRotor, fenestronRotor, beacon };
}

export function measureH145(model: H145Model) {
  const box = new THREE.Box3().setFromObject(model.group);
  const size = box.getSize(new THREE.Vector3());
  return {
    width: size.x,
    height: size.y,
    length: size.z,
    min: box.min.clone(),
    max: box.max.clone()
  };
}
