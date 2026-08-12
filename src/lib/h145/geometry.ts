import * as THREE from "three";

export function ellipseSection(
  rx: number,
  ry: number,
  cy: number,
  segments: number,
  flatBottom = 0
): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2 - Math.PI / 2;
    let x = Math.cos(theta) * rx;
    let y = Math.sin(theta) * ry;
    if (flatBottom > 0 && y < 0) {
      y *= 1 - flatBottom;
    }
    points.push([x, y + cy]);
  }
  return points;
}

export function createLoftGeometry(
  sections: Array<{ z: number; shape: Array<[number, number]> }>,
  capped = true
): THREE.BufferGeometry {
  if (sections.length < 2) {
    throw new Error("Loft requires at least two sections");
  }
  const radial = sections[0].shape.length;
  if (radial < 3) {
    throw new Error("Each loft section needs at least 3 points");
  }
  for (const section of sections) {
    if (section.shape.length !== radial) {
      throw new Error("All loft sections must have the same point count");
    }
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < sections.length; s++) {
    const v = s / (sections.length - 1);
    for (let i = 0; i < radial; i++) {
      const [x, y] = sections[s].shape[i];
      positions.push(x, y, sections[s].z);
      uvs.push(i / radial, v);
    }
  }

  for (let s = 0; s < sections.length - 1; s++) {
    for (let i = 0; i < radial; i++) {
      const i2 = (i + 1) % radial;
      const a = s * radial + i;
      const b = s * radial + i2;
      const c = (s + 1) * radial + i2;
      const d = (s + 1) * radial + i;
      indices.push(a, b, d, b, c, d);
    }
  }

  if (capped) {
    const last = sections[sections.length - 1];
    const noseCenter = positions.length / 3;
    let nx = 0;
    let ny = 0;
    for (const [x, y] of last.shape) {
      nx += x;
      ny += y;
    }
    positions.push(nx / radial, ny / radial, last.z);
    uvs.push(0.5, 1);
    const noseRing = (sections.length - 1) * radial;
    for (let i = 0; i < radial; i++) {
      const i2 = (i + 1) % radial;
      indices.push(noseCenter, noseRing + i, noseRing + i2);
    }

    const first = sections[0];
    const tailCenter = positions.length / 3;
    let tx = 0;
    let ty = 0;
    for (const [x, y] of first.shape) {
      tx += x;
      ty += y;
    }
    positions.push(tx / radial, ty / radial, first.z);
    uvs.push(0.5, 0);
    for (let i = 0; i < radial; i++) {
      const i2 = (i + 1) % radial;
      indices.push(tailCenter, i2, i);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function applyBellyVertexColors(
  geometry: THREE.BufferGeometry,
  options: { bellyMaxY: number; stripeMinY: number; stripeMaxY: number; white: THREE.Color; navy: THREE.Color; stripe: THREE.Color }
) {
  const position = geometry.getAttribute("position");
  const colors = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    let color = options.white;
    if (y < options.bellyMaxY) color = options.navy;
    if (y >= options.stripeMinY && y < options.stripeMaxY) color = options.stripe;
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
}

export function roundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

export function fenestronBladeAngles(count: number): number[] {
  const spacings = Array.from({ length: count }, (_, i) => 1 + 0.2 * Math.sin(i * 0.93) + 0.08 * Math.sin(i * 1.7));
  const sum = spacings.reduce((total, value) => total + value, 0);
  let angle = 0;
  return spacings.map((spacing) => {
    const current = angle;
    angle += (spacing / sum) * Math.PI * 2;
    return current;
  });
}

export function rightSideNormalSign(geometry: THREE.BufferGeometry): number {
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  let bestX = -Infinity;
  let nx = 0;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    if (x > bestX) {
      bestX = x;
      nx = normal.getX(i);
    }
  }
  return Math.sign(nx);
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      const maps = [
        "map",
        "normalMap",
        "roughnessMap",
        "metalnessMap",
        "emissiveMap",
        "envMap"
      ] as const;
      for (const key of maps) {
        const texture = (material as THREE.MeshStandardMaterial)[key];
        if (texture && texture instanceof THREE.Texture) texture.dispose();
      }
      material.dispose();
    }
  });
}
