import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { H145_SPECS } from "../src/lib/h145/constants";
import { createH145, measureH145 } from "../src/lib/h145/createH145";
import {
  createLoftGeometry,
  ellipseSection,
  fenestronBladeAngles,
  rightSideNormalSign
} from "../src/lib/h145/geometry";

test("lofted fuselage sections produce outward-facing side normals", () => {
  const sections = [
    { z: 0, shape: ellipseSection(1, 0.8, 1, 24, 0.3) },
    { z: 2, shape: ellipseSection(0.8, 0.7, 1.1, 24, 0.2) }
  ];
  const geometry = createLoftGeometry(sections, true);
  assert.equal(rightSideNormalSign(geometry), 1);
});

test("fenestron uses ten unequally spaced blades", () => {
  const angles = fenestronBladeAngles(H145_SPECS.fenestronBlades);
  assert.equal(angles.length, 10);
  const spacings = angles.map((angle, index) => {
    const next = index === angles.length - 1 ? angles[0] + Math.PI * 2 : angles[index + 1];
    return next - angle;
  });
  const unique = new Set(spacings.map((value) => value.toFixed(4)));
  assert.ok(unique.size > 1);
});

test("H145 model includes D-3 rotor, fenestron, skids, and clamshells", () => {
  const model = createH145();
  assert.equal(model.group.name, "H145");
  assert.equal(model.mainRotor.name, "mainRotor");
  assert.equal(model.fenestronRotor.name, "fenestronRotor");

  const blades = model.mainRotor.children.filter((child) => child.name.startsWith("blade-"));
  assert.equal(blades.length, H145_SPECS.mainRotorBlades);

  const fenestronBlades = model.fenestronRotor.children.filter((child) => child.name.startsWith("fenestron-blade-arm-"));
  assert.equal(fenestronBlades.length, H145_SPECS.fenestronBlades);

  assert.ok(model.group.getObjectByName("fenestron"));
  assert.ok(model.group.getObjectByName("skid-left"));
  assert.ok(model.group.getObjectByName("skid-right"));
  assert.ok(model.group.getObjectByName("clamshell-left"));
  assert.ok(model.group.getObjectByName("engine-cowling"));
  assert.ok(model.group.getObjectByName("horizontal-stabilizer"));
  assert.ok(model.beacon.name === "anti-collision-beacon");
});

test("H145 bounding box stays close to published D-3 dimensions", () => {
  const model = createH145();
  model.group.updateMatrixWorld(true);
  const size = measureH145(model);
  const tip = model.group.getObjectByName("blade-0-tip");
  assert.ok(tip);
  const tipBox = new THREE.Box3().setFromObject(tip);

  assert.ok(tipBox.max.x > 5.2);
  assert.ok(tipBox.max.x < 5.65);
  assert.ok(size.height > 3.2);
  assert.ok(size.height < 4.2);
  assert.ok(size.length > 12.5);
  assert.ok(size.length < 14.3);
  assert.ok(size.min.y > -0.2);
  assert.ok(size.min.y < 0.12);
});

test("ellipse sections keep a consistent point count for lofting", () => {
  const a = ellipseSection(1, 1, 0, 32, 0.4);
  const b = ellipseSection(0.5, 0.6, 1, 32, 0);
  assert.equal(a.length, 32);
  assert.equal(b.length, 32);
  assert.ok(a.every((point) => Number.isFinite(point[0]) && Number.isFinite(point[1])));
});
