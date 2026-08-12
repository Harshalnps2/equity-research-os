import * as THREE from "three";
import type { H145Materials } from "./materials";

function mesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  name: string,
  position?: [number, number, number],
  rotation?: [number, number, number]
) {
  const object = new THREE.Mesh(geometry, material);
  object.name = name;
  object.receiveShadow = true;
  object.castShadow = false;
  if (position) object.position.set(...position);
  if (rotation) object.rotation.set(...rotation);
  return object;
}

export function createHelipad(materials: H145Materials) {
  const pad = new THREE.Group();
  pad.name = "helipad";

  pad.add(mesh(new THREE.CircleGeometry(9.5, 64), materials.concrete, "pad-disc", [0, 0, 0], [-Math.PI / 2, 0, 0]));

  const ring = new THREE.RingGeometry(7.1, 7.35, 64);
  pad.add(mesh(ring, materials.marking, "pad-ring", [0, 0.01, 0], [-Math.PI / 2, 0, 0]));

  const hLeft = mesh(new THREE.BoxGeometry(0.28, 0.02, 2.2), materials.marking, "h-left", [-0.55, 0.015, 0]);
  const hRight = mesh(new THREE.BoxGeometry(0.28, 0.02, 2.2), materials.marking, "h-right", [0.55, 0.015, 0]);
  const hBar = mesh(new THREE.BoxGeometry(1.1, 0.02, 0.28), materials.marking, "h-bar", [0, 0.015, 0]);
  pad.add(hLeft, hRight, hBar);

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const light = mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10),
      i % 2 === 0 ? materials.emissiveWhite : materials.marking,
      `pad-light-${i}`,
      [Math.cos(angle) * 8.2, 0.03, Math.sin(angle) * 8.2]
    );
    pad.add(light);
  }

  const ground = mesh(new THREE.CircleGeometry(48, 48), new THREE.MeshStandardMaterial({ color: 0x6d7a68, roughness: 1 }), "ground", [0, -0.02, 0], [-Math.PI / 2, 0, 0]);
  pad.add(ground);
  return pad;
}

export function createSkyTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, "#8fb4d2");
  gradient.addColorStop(0.45, "#c5d6e4");
  gradient.addColorStop(0.62, "#d9c5a3");
  gradient.addColorStop(1, "#9aa78a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
